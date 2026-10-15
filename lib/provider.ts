import Anthropic from "@anthropic-ai/sdk";
import { estimateTokens, LOCAL_MODEL_PREFIX } from "./pricing";

export interface CompletionRequest {
  role: string; // which guide or step is asking; free-form until lesson roles exist
  system: string;
  prompt: string;
  maxTokens: number;
}

export interface CompletionResult {
  text: string;
  inputTokens: number;
  outputTokens: number;
  model: string;
  provider: string;
}

export interface ModelProvider {
  name: string;
  model: string;
  complete(req: CompletionRequest): Promise<CompletionResult>;
}

export class AnthropicProvider implements ModelProvider {
  name = "anthropic";
  private client: Anthropic;
  constructor(apiKey: string, public model: string) {
    this.client = new Anthropic({ apiKey });
  }
  async complete(req: CompletionRequest): Promise<CompletionResult> {
    const res = await this.client.messages.create({
      model: this.model,
      max_tokens: req.maxTokens,
      system: req.system,
      messages: [{ role: "user", content: req.prompt }],
    });
    const text = res.content
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("")
      .trim();
    return {
      text,
      inputTokens: res.usage.input_tokens,
      outputTokens: res.usage.output_tokens,
      model: this.model,
      provider: this.name,
    };
  }
}

export const DEFAULT_OLLAMA_HOST = "http://localhost:11434";
// ~2 GB download; fits a 4 GB laptop GPU with room for the context window, and follows
// JSON instructions well for its size. Larger tags (qwen2.5:7b, llama3.1:8b) need ~6-8 GB.
export const DEFAULT_OLLAMA_MODEL = "qwen2.5:3b";
// Ollama's own default context (2-4k tokens) silently truncates the reviewer's prompt.
export const DEFAULT_OLLAMA_NUM_CTX = 8192;

export interface OllamaOptions {
  // Constrain replies to a JSON object. Callers parse JSON replies; turn off for free-text use.
  json?: boolean;
  numCtx?: number;
  fetch?: typeof fetch;
}

// A model running on a local Ollama server (https://ollama.com), called through its
// /api/chat endpoint. Free to run, so `model` carries the "ollama/" prefix that
// lib/pricing.ts prices at $0; the bare tag is what gets sent to Ollama.
export class OllamaProvider implements ModelProvider {
  name = "ollama";
  model: string;
  private tag: string;
  private host: string;
  private json: boolean;
  private numCtx: number;
  private fetchFn: typeof fetch;
  constructor(tag: string, host?: string, opts: OllamaOptions = {}) {
    this.tag = tag.startsWith(LOCAL_MODEL_PREFIX) ? tag.slice(LOCAL_MODEL_PREFIX.length) : tag;
    this.model = LOCAL_MODEL_PREFIX + this.tag;
    this.host = normalizeOllamaHost(host || DEFAULT_OLLAMA_HOST);
    this.json = opts.json ?? true;
    this.numCtx = opts.numCtx ?? DEFAULT_OLLAMA_NUM_CTX;
    this.fetchFn = opts.fetch ?? ((input, init) => fetch(input, init));
  }

  async complete(req: CompletionRequest): Promise<CompletionResult> {
    let res: Response;
    try {
      res = await this.fetchFn(`${this.host}/api/chat`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          model: this.tag,
          stream: false,
          messages: [
            { role: "system", content: req.system },
            { role: "user", content: req.prompt },
          ],
          ...(this.json ? { format: "json" } : {}),
          options: { num_predict: req.maxTokens, num_ctx: this.numCtx },
        }),
      });
    } catch (e) {
      throw new Error(`Could not reach Ollama at ${this.host}. Is it running? (${(e as Error).message})`);
    }
    if (!res.ok) {
      const detail = (await res.text().catch(() => "")).slice(0, 300);
      throw new Error(`Ollama returned ${res.status} for model ${this.tag}${detail ? `: ${detail}` : ""}`);
    }
    const body = (await res.json()) as { message?: { content?: string }; prompt_eval_count?: number; eval_count?: number };
    const text = (body.message?.content ?? "").trim();
    return {
      text,
      // Ollama omits prompt_eval_count when the prompt was fully cached; fall back to an estimate.
      inputTokens: body.prompt_eval_count ?? estimateTokens(req.system + req.prompt),
      outputTokens: body.eval_count ?? estimateTokens(text),
      model: this.model,
      provider: this.name,
    };
  }
}

// OLLAMA_HOST follows Ollama's own convention and may omit the scheme ("127.0.0.1:11434").
function normalizeOllamaHost(host: string): string {
  const withScheme = /^https?:\/\//i.test(host) ? host : `http://${host}`;
  return withScheme.replace(/\/+$/, "");
}

// Deterministic replies for demos and tests, at no cost. Costs are computed with the
// configured model's real prices from estimated token counts, labeled as estimates.
export class MockProvider implements ModelProvider {
  name = "mock";
  calls: CompletionRequest[] = [];
  constructor(public model = "claude-sonnet-5-5", private opts: { failTimes?: number } = {}) {}

  async complete(req: CompletionRequest): Promise<CompletionResult> {
    this.calls.push(req);
    if (this.opts.failTimes && this.opts.failTimes > 0) {
      this.opts.failTimes--;
      throw new Error("Simulated provider outage");
    }
    const text = JSON.stringify({ role: req.role, reply: `Mock reply for ${req.role}: ${req.prompt.slice(0, 80)}` });
    return {
      text,
      inputTokens: estimateTokens(req.system + req.prompt),
      outputTokens: estimateTokens(text),
      model: this.model,
      provider: this.name,
    };
  }
}

// LEARN_PROVIDER picks who answers: mock (default without a key), ollama (free, local),
// or anthropic (billed per token). See .env.example.
export function providerFromEnv(): ModelProvider {
  const model = process.env.LEARN_MODEL || "claude-sonnet-5-5";
  const choice = process.env.LEARN_PROVIDER || (process.env.ANTHROPIC_API_KEY ? "anthropic" : "mock");
  if (choice === "anthropic") {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) throw new Error("LEARN_PROVIDER=anthropic but ANTHROPIC_API_KEY is not set");
    return new AnthropicProvider(key, model);
  }
  if (choice === "ollama") {
    const numCtx = Number(process.env.OLLAMA_NUM_CTX) || undefined;
    // A Claude model left over in .env.local from the anthropic/mock setup can't run locally.
    const tag = model.startsWith("claude-") ? DEFAULT_OLLAMA_MODEL : model;
    return new OllamaProvider(tag, process.env.OLLAMA_HOST, { numCtx });
  }
  return new MockProvider(model);
}

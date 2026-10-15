import { afterEach, describe, expect, it, vi } from "vitest";
import { MockProvider, OllamaProvider, providerFromEnv } from "./provider";
import { costUsd, priceFor } from "./pricing";

type Call = { url: string; body: any };

function stubFetch(response: { status?: number; json?: unknown; text?: string } | Error) {
  const calls: Call[] = [];
  const fn = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), body: JSON.parse(String(init?.body)) });
    if (response instanceof Error) throw response;
    const status = response.status ?? 200;
    return new Response(response.text ?? JSON.stringify(response.json), { status });
  });
  return { fetch: fn as unknown as typeof fetch, calls };
}

const req = { role: "writer" as const, system: "You are a tutor.", prompt: "Explain fractions.", maxTokens: 500 };

describe("OllamaProvider", () => {
  it("calls /api/chat and reports Ollama's token counts", async () => {
    const s = stubFetch({ json: { message: { role: "assistant", content: "  Halves and quarters.  " }, prompt_eval_count: 42, eval_count: 7 } });
    const p = new OllamaProvider("llama3.2", undefined, { fetch: s.fetch });
    const res = await p.complete(req);

    expect(s.calls).toHaveLength(1);
    expect(s.calls[0].url).toBe("http://localhost:11434/api/chat");
    expect(s.calls[0].body).toEqual({
      model: "llama3.2",
      stream: false,
      messages: [
        { role: "system", content: "You are a tutor." },
        { role: "user", content: "Explain fractions." },
      ],
      format: "json",
      options: { num_predict: 500, num_ctx: 8192 },
    });
    expect(res).toEqual({ text: "Halves and quarters.", inputTokens: 42, outputTokens: 7, model: "ollama/llama3.2", provider: "ollama" });
  });

  it("uses a custom host, with or without a scheme", async () => {
    const a = stubFetch({ json: { message: { content: "x" }, prompt_eval_count: 1, eval_count: 1 } });
    await new OllamaProvider("qwen3:4b", "http://gpu-box:11434/", { fetch: a.fetch }).complete(req);
    expect(a.calls[0].url).toBe("http://gpu-box:11434/api/chat");
    expect(a.calls[0].body.model).toBe("qwen3:4b");

    const b = stubFetch({ json: { message: { content: "x" }, prompt_eval_count: 1, eval_count: 1 } });
    await new OllamaProvider("ollama/qwen3:4b", "127.0.0.1:11434", { fetch: b.fetch }).complete(req);
    expect(b.calls[0].url).toBe("http://127.0.0.1:11434/api/chat");
    expect(b.calls[0].body.model).toBe("qwen3:4b");
  });

  it("estimates tokens when Ollama leaves the counts out", async () => {
    const s = stubFetch({ json: { message: { content: "abcdefg" } } });
    const res = await new OllamaProvider("llama3.2", undefined, { fetch: s.fetch }).complete(req);
    expect(res.inputTokens).toBeGreaterThan(0);
    expect(res.outputTokens).toBe(2);
  });

  it("can turn JSON mode off and change the context size", async () => {
    const s = stubFetch({ json: { message: { content: "prose" }, prompt_eval_count: 1, eval_count: 1 } });
    await new OllamaProvider("llama3.2", undefined, { fetch: s.fetch, json: false, numCtx: 4096 }).complete(req);
    expect(s.calls[0].body.format).toBeUndefined();
    expect(s.calls[0].body.options.num_ctx).toBe(4096);
  });

  it("explains HTTP errors and an unreachable server", async () => {
    const notFound = stubFetch({ status: 404, text: '{"error":"model \\"nope\\" not found"}' });
    await expect(new OllamaProvider("nope", undefined, { fetch: notFound.fetch }).complete(req)).rejects.toThrow(/404 for model nope.*not found/);

    const down = stubFetch(new TypeError("fetch failed"));
    await expect(new OllamaProvider("llama3.2", undefined, { fetch: down.fetch }).complete(req)).rejects.toThrow(/Could not reach Ollama at http:\/\/localhost:11434/);
  });
});

describe("providerFromEnv with ollama", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("selects Ollama with LEARN_MODEL and OLLAMA_HOST", async () => {
    vi.stubEnv("LEARN_PROVIDER", "ollama");
    vi.stubEnv("LEARN_MODEL", "phi4-mini");
    vi.stubEnv("OLLAMA_HOST", "http://box:9999");
    vi.stubEnv("OLLAMA_NUM_CTX", "16384");
    const p = providerFromEnv();
    expect(p).toBeInstanceOf(OllamaProvider);
    expect(p.name).toBe("ollama");
    expect(p.model).toBe("ollama/phi4-mini");

    const s = stubFetch({ json: { message: { content: "ok" }, prompt_eval_count: 3, eval_count: 1 } });
    vi.stubGlobal("fetch", s.fetch);
    try {
      await p.complete(req);
    } finally {
      vi.unstubAllGlobals();
    }
    expect(s.calls[0].url).toBe("http://box:9999/api/chat");
    expect(s.calls[0].body.options.num_ctx).toBe(16384);
  });

  it("defaults to a 3B model that fits a 4 GB GPU, even if a Claude model is configured", () => {
    vi.stubEnv("LEARN_PROVIDER", "ollama");
    vi.stubEnv("LEARN_MODEL", "");
    expect(providerFromEnv().model).toBe("ollama/qwen2.5:3b");
    vi.stubEnv("LEARN_MODEL", "claude-sonnet-5-5");
    expect(providerFromEnv().model).toBe("ollama/qwen2.5:3b");
  });
});

describe("local model pricing", () => {
  it("prices any ollama/ model at $0 and still rejects unknown hosted models", () => {
    expect(priceFor("ollama/llama3.2")).toEqual({ input: 0, output: 0 });
    expect(costUsd("ollama/anything:70b", 1_000_000, 1_000_000)).toBe(0);
    expect(() => priceFor("llama3.2")).toThrow(/No price configured/);
  });

});

describe("MockProvider", () => {
  it("answers in JSON at no cost when given a local model name", async () => {
    const p = new MockProvider("ollama/llama3.2");
    const res = await p.complete(req);
    expect(JSON.parse(res.text)).toMatchObject({ role: "writer" });
    expect(costUsd(res.model, res.inputTokens, res.outputTokens)).toBe(0);
    expect(p.calls).toHaveLength(1);
  });

  it("can simulate an outage", async () => {
    const p = new MockProvider(undefined, { failTimes: 1 });
    await expect(p.complete(req)).rejects.toThrow(/outage/);
    await expect(p.complete(req)).resolves.toMatchObject({ provider: "mock" });
  });
});

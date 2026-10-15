// USD per million tokens. Source: https://platform.claude.com/docs/en/about-claude/pricing (checked 2026-10-13).
// Update here when prices change; every cost shown in the app flows through this table.
const PRICES: Record<string, { input: number; output: number }> = {
  "claude-sonnet-5-5": { input: 2, output: 10 },
  "claude-opus-5-5": { input: 4, output: 20 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5 },
};

// Models served by a local Ollama install are named "ollama/<tag>" (see OllamaProvider).
// They run on the user's own machine, so they cost nothing and any tag is accepted.
export const LOCAL_MODEL_PREFIX = "ollama/";

export function priceFor(model: string) {
  if (model.startsWith(LOCAL_MODEL_PREFIX)) return { input: 0, output: 0 };
  const p = PRICES[model];
  if (!p) throw new Error(`No price configured for model ${model}. Add it to lib/pricing.ts.`);
  return p;
}

export function costUsd(model: string, inputTokens: number, outputTokens: number): number {
  const p = priceFor(model);
  return (inputTokens * p.input + outputTokens * p.output) / 1_000_000;
}

// Rough upper bound used before a call to enforce the spend cap.
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 3.5);
}

export function roundUsd(n: number): number {
  return Math.round(n * 10000) / 10000;
}

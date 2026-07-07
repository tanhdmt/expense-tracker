import type { ParsedTransaction } from "@/lib/types";

/**
 * Parse Gemini's free-form JSON output into a transactions array.
 * Tolerates markdown code fences and accepts either a bare array
 * (`[...]`) or the wrapped object (`{ "transactions": [...] }`).
 */
export function extractTransactions(rawText: string): ParsedTransaction[] {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  const json = JSON.parse(cleaned);

  if (Array.isArray(json)) return json as ParsedTransaction[];
  if (Array.isArray(json?.transactions)) {
    return json.transactions as ParsedTransaction[];
  }
  return [];
}

/** Same as {@link extractTransactions} but also returns the transcript. */
export function extractVoiceResponse(rawText: string): {
  transcript: string;
  transactions: ParsedTransaction[];
} {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  const json = JSON.parse(cleaned);

  if (Array.isArray(json)) {
    return { transcript: "", transactions: json as ParsedTransaction[] };
  }
  return {
    transcript: typeof json?.transcript === "string" ? json.transcript : "",
    transactions: Array.isArray(json?.transactions)
      ? (json.transactions as ParsedTransaction[])
      : [],
  };
}

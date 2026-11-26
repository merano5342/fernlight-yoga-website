/**
 * Accepts the private key however it was pasted into the env var:
 * with or without the surrounding quotes from the JSON file, with "\n" escapes or real line breaks.
 */
export function normalizePrivateKey(raw: string): string {
  const trimmed = raw.trim();
  const key = trimmed.startsWith('"') && trimmed.endsWith('"') ? trimmed.slice(1, -1) : raw;
  return key.replace(/\\n/g, "\n");
}

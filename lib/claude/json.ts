// Model responses are asked to be pure JSON, but they occasionally arrive wrapped
// in a ```json fence or with a stray sentence before the object. This pulls out
// the first balanced JSON value and parses it, throwing only if nothing usable is
// there so callers can surface a clean error.

export function extractJson<T>(raw: string): T {
  const trimmed = raw.trim();

  // Strip a leading/trailing Markdown code fence if present.
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1] : trimmed;

  try {
    return JSON.parse(body) as T;
  } catch {
    // Fall back to the first {...} or [...] span in the text.
    const start = body.search(/[[{]/);
    const lastObj = body.lastIndexOf('}');
    const lastArr = body.lastIndexOf(']');
    const end = Math.max(lastObj, lastArr);
    if (start !== -1 && end > start) {
      return JSON.parse(body.slice(start, end + 1)) as T;
    }
    throw new Error('Could not parse JSON from the model response.');
  }
}

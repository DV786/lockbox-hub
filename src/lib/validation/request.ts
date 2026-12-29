import type { z } from "zod";

// Room for the largest body, a vault item: 32 KB of payload, which is about 44 KB as base64.
export const MAX_BODY_BYTES = 64 * 1024;

// Stops reading at the limit, so a large body is never held or parsed whole.
async function readLimited(request: Request) {
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body?.getReader();
  for (let part = await reader?.read(); part && !part.done; part = await reader!.read()) {
    size += part.value.byteLength;
    if (size > MAX_BODY_BYTES) return null;
    chunks.push(part.value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
}

// The parsed body, or null when it is too large or not valid JSON of the expected shape.
export async function readJson<T extends z.ZodType>(request: Request, schema: T): Promise<z.output<T> | null> {
  // A form on another site cannot send this content type without a CORS preflight.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null;

  const result = schema.safeParse(await readLimited(request).catch(() => null));
  return result.success ? result.data : null;
}

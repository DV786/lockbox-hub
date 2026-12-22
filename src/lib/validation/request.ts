import type { z } from "zod";

// The parsed body, or null when it is not valid JSON of the expected shape.
export async function readJson<T extends z.ZodType>(request: Request, schema: T): Promise<z.output<T> | null> {
  // A form on another site cannot send this content type without a CORS preflight.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null;

  const result = schema.safeParse(await request.json().catch(() => null));
  return result.success ? result.data : null;
}

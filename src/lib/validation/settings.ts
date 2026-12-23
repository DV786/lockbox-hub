import { z } from "zod";

// Only what changed is sent, so switching the theme never touches the sessions.
export const settingsSchema = z
  .strictObject({ sessionTimeout: z.enum(["1h", "1d"]), theme: z.enum(["dark", "light"]) })
  .partial()
  .refine((value) => Object.keys(value).length > 0);

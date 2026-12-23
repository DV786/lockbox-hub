import { z } from "zod";

export const settingsSchema = z.strictObject({ sessionTimeout: z.enum(["1h", "1d"]) });

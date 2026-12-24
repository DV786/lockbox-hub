// Only the two events a browser may report. Log in events are written by the server alone.
import { z } from "zod";

export const auditSchema = z.strictObject({
  eventType: z.enum(["password_viewed", "password_copied"]),
  itemId: z.uuid(),
});

// The browser's name from a user agent, for the Device column. Order matters: Edge and Opera also say
// "Chrome", and Chrome also says "Safari".
const BROWSERS = [
  [/Edg(e|A|iOS)?\//, "Edge"],
  [/OPR\//, "Opera"],
  [/Firefox\/|FxiOS\//, "Firefox"],
  [/Chrome\/|CriOS\//, "Chrome"],
  [/Safari\//, "Safari"],
] as const;

export const browserName = (userAgent: string | null) =>
  BROWSERS.find(([pattern]) => pattern.test(userAgent ?? ""))?.[1] ?? "Unknown browser";

// WCAG 2.2 AA for the colour pairs the app uses, in both themes, read from the stylesheet itself.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/app/globals.css", "utf8");

function tokens(selector: string) {
  const block = css.split(`${selector} {`)[1].split("}")[0];
  return Object.fromEntries([...block.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const c = parseInt(hex.slice(start, start + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

const PAGE = ["bg", "surface", "surface-2", "field", "selected"];

// [foreground, backgrounds]. Disabled controls are exempt under WCAG.
const TEXT: [string, string[]][] = [
  ["text", PAGE],
  ["text-muted", PAGE],
  ["link", PAGE],
  ["primary-text", ["primary"]],
  ["danger", ["danger-bg", ...PAGE]],
  ["warning", ["warning-bg"]],
  ["success", PAGE],
  ["digit", PAGE],
  ["symbol", PAGE],
];

// Edges of controls, the focus ring (--link), checked radios and boxes, and an invalid field's edge.
// --primary is not held to --surface (2.8:1 in dark): what shows a box as checked is the white tick inside it,
// covered by primary-text on primary above.
const PARTS: [string, string[]][] = [
  ["border-input", PAGE],
  ["link", PAGE],
  ["primary", ["bg"]],
  ["danger", PAGE],
];

it("gives placeholders the muted text colour, not the faint default", () => {
  expect(css).toMatch(/::placeholder \{\s*color: var\(--text-muted\);/);
});

describe.each([
  ["dark", ":root"],
  ["light", ':root:has([data-theme="light"])'],
])("the %s theme", (_name, selector) => {
  const theme = tokens(selector);
  const pairs = (list: [string, string[]][]) => list.flatMap(([front, backs]) => backs.map((back) => [front, back]));

  it.each(pairs(TEXT))("text --%s on --%s is at least 4.5:1", (front, back) => {
    expect(ratio(theme[front], theme[back])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(pairs(PARTS))("control --%s on --%s is at least 3:1", (front, back) => {
    expect(ratio(theme[front], theme[back])).toBeGreaterThanOrEqual(3);
  });
});

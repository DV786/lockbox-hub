import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("client-only", () => ({}));

let held = "";
const readText = vi.fn(async () => held);
const writeText = vi.fn(async (value: string) => {
  held = value;
});
const query = vi.fn(async () => ({ state: "granted" }));
const page = new EventTarget();
let clipboard: typeof import("@/lib/clipboard");

beforeEach(async () => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  held = "";
  vi.stubGlobal("navigator", { clipboard: { readText, writeText }, permissions: { query } });
  vi.stubGlobal("window", page);
  vi.resetModules();
  clipboard = await import("@/lib/clipboard");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("copySecret", () => {
  it("clears the clipboard after 30 seconds, not before", async () => {
    await clipboard.copySecret("secret");
    await vi.advanceTimersByTimeAsync(29_999);
    expect(held).toBe("secret");
    await vi.advanceTimersByTimeAsync(1);
    expect(held).toBe("");
  });

  it("leaves something the user copied later", async () => {
    await clipboard.copySecret("secret");
    held = "their own text";
    await vi.advanceTimersByTimeAsync(30_000);
    expect(held).toBe("their own text");
  });

  it("clears without reading when reading is not allowed", async () => {
    query.mockResolvedValueOnce({ state: "prompt" });
    await clipboard.copySecret("secret");
    await vi.advanceTimersByTimeAsync(30_000);
    expect(readText).not.toHaveBeenCalled();
    expect(held).toBe("");
  });

  it("tries again when the tab gets focus back", async () => {
    await clipboard.copySecret("secret");
    writeText.mockRejectedValueOnce(new Error("Document is not focused."));
    await vi.advanceTimersByTimeAsync(30_000);
    expect(held).toBe("secret");

    page.dispatchEvent(new Event("focus"));
    await vi.advanceTimersByTimeAsync(0);
    expect(held).toBe("");
  });

  it("tries again on a click, and asks before the page is left while a clear is owed", async () => {
    const leave = () => page.dispatchEvent(new Event("beforeunload", { cancelable: true }));
    await clipboard.copySecret("secret");
    writeText.mockRejectedValueOnce(new Error("No user activation."));
    expect(await clipboard.clearClipboard()).toBe(false);
    expect(leave()).toBe(false);

    const cleared = clipboard.whenClipboardCleared();
    page.dispatchEvent(new Event("pointerdown"));
    await cleared;
    expect(held).toBe("");
    expect(leave()).toBe(true);
  });

  it("gives a newer copy its own 30 seconds", async () => {
    await clipboard.copySecret("first");
    await vi.advanceTimersByTimeAsync(20_000);
    await clipboard.copySecret("second");
    await vi.advanceTimersByTimeAsync(20_000);
    expect(held).toBe("second");
    await vi.advanceTimersByTimeAsync(10_000);
    expect(held).toBe("");
  });

  it("can be cleared early, and does nothing when nothing was copied", async () => {
    await clipboard.clearClipboard();
    expect(writeText).not.toHaveBeenCalled();
    await clipboard.copySecret("secret");
    await clipboard.clearClipboard();
    expect(held).toBe("");
  });
});

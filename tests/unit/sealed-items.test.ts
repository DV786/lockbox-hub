import { expect, test, vi } from "vitest";

vi.mock("client-only", () => ({}));

const { forgetSealedItems, keepSealedItems, sealedItem } = await import("@/lib/vault/sealed-items");

const item = { id: "a", encryptedPayload: "", iv: "" };

test("keeps the list until the vault changes", () => {
  keepSealedItems()([item]);
  expect(sealedItem("a")).toBe(item);
  forgetSealedItems();
  expect(sealedItem("a")).toBeUndefined();
});

test("drops a list that was asked for before a change", () => {
  const keep = keepSealedItems();
  forgetSealedItems();
  keep([item]);
  expect(sealedItem("a")).toBeUndefined();
});

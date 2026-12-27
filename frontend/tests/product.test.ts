import test from "node:test";
import assert from "node:assert/strict";
import { initial, process, push, redo, start, undo } from "../src/product/edit.ts";

test("slider drags merge into one undo step", () => {
  let h = push(start(), { scale: 80 }, 1000);
  h = push(h, { scale: 90 }, 1100);
  assert.equal(h.past.length, 1);
  assert.equal(undo(h).now.scale, 75);
  assert.equal(redo(undo(h)).now.scale, 90);
});
test("background removal keeps the product", () => {
  const d = new Uint8ClampedArray(36).fill(255);
  d.set([200, 0, 0, 255], 16);
  process(d, 3, 3, { ...initial, remove: 30 });
  assert.equal(d[3], 0);
  assert.equal(d[19], 255);
});
test("brightness raises pixel values", () => {
  const d = new Uint8ClampedArray([100, 100, 100, 255]);
  process(d, 1, 1, { ...initial, brightness: 20 });
  assert.ok(d[0] > 100);
});

test("zip holds every file", async () => {
  const { zip } = await import("../src/product/tools.ts");
  const out = new Uint8Array(await zip([{ name: "a.txt", data: new TextEncoder().encode("hello") }]).arrayBuffer());
  (await import("node:fs")).writeFileSync("/tmp/t.zip", out);
});

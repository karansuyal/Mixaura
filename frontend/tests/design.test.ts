import test from "node:test";
import assert from "node:assert/strict";
import { commit, hit, pack, redo, reorder, undo, unpack, type Doc, type El } from "../src/design/model.ts";

const el: El = { id: "a", kind: "rect", x: 50, y: 50, w: 80, h: 10, rot: 90, fill: "#000", opacity: 1 };
const doc: Doc = { v: 1, name: "t", w: 100, h: 100, bg: "#fff", els: [el] };

test("undo and redo", () => {
  const s = commit({ past: [], now: doc, future: [] }, { ...doc, name: "u" });
  assert.equal(undo(s).now.name, "t");
  assert.equal(redo(undo(s)).now.name, "u");
});
test("hit testing respects rotation and lock", () => {
  assert.equal(hit(doc, 50, 85)?.id, "a");
  assert.equal(hit(doc, 85, 50), undefined);
  assert.equal(hit({ ...doc, els: [{ ...el, locked: true }] }, 50, 50), undefined);
});
test("layer reorder", () => assert.equal(reorder([el, { ...el, id: "b" }], "a", 1)[1].id, "a"));
test("save and load round trip", async () => {
  assert.deepEqual(await unpack(pack(new Blob(["img"]), doc)), doc);
  await assert.rejects(unpack(new Blob(["img"])));
});

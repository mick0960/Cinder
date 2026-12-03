import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const source = readFileSync(new URL("./ringLayout.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
});
const moduleUrl = `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`;
const { ringLayout, ringLegend } = await import(moduleUrl);

test("only numeric entries take a ring color and the third default is green", () => {
  const items = [
    { value: 0.8 },
    { value: null },
    { value: 0.6, color: "#f00" },
    { value: Number.NaN },
    { value: 0.4, label: "7d" },
    { value: 0 },
  ];
  assert.deepEqual(ringLegend(items), ["#4cc2ff", null, "#f00", null, "#4ade80", "#fbbf24"]);
});

test("large charts keep every ring inside both card sizes without overlap", () => {
  for (const size of [30, 36]) {
    for (const count of [1, 3, 8, 12]) {
      const { diameter, center, stroke, radius } = ringLayout(size, count);
      assert.ok(diameter >= size && diameter <= size + 16);
      assert.ok(radius(0) + stroke / 2 < center);
      assert.ok(radius(count - 1) - stroke / 2 >= 4);
      for (let i = 1; i < count; i++) {
        assert.ok(radius(i - 1) - radius(i) > stroke);
      }
    }
  }
  const colors = ringLegend(Array.from({ length: 12 }, () => ({ value: 0.5 })));
  assert.equal(new Set(colors).size, 12);
});

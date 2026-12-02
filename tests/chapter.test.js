import test from "node:test";
import assert from "node:assert/strict";
import { evaluateArithmetic, format } from "../src/chapter/math.js";
import { examples } from "../src/chapter/examples.js";
import { topics } from "../src/chapter/content.js";

test("arithmetic precedence, parentheses, residues and trace", () => {
  assert.deepEqual(evaluateArithmetic("100 + 4 * 11").steps, [
    { operation: "4 * 11", result: 44 },
    { operation: "100 + 44", result: 144 },
  ]);
  for (const [source, value] of [
    ["(100 + 4) * 11", 1144],
    ["1 - 2 + 1", 0],
    ["314 % 100", 14],
    ["144 % 12", 0],
    ["-(10 - 2)", -8],
    ["2.998e8 / 2", 149900000],
  ]) {
    assert.equal(evaluateArithmetic(source).value, value);
  }
  for (const source of [
    "alert(1)",
    "1;2",
    "(1+2",
    "1 2",
    "1+",
    "",
    "1".repeat(181),
  ]) {
    assert.throws(() => evaluateArithmetic(source));
  }
});

test("original numeric, string, comparison and short-circuit results", () => {
  const expected = {
    numbers: [13, 9.81, 299800000],
    special: [Infinity, -Infinity, Infinity, NaN, NaN],
    strings: [
      "En el mar",
      "Acostado en el océano",
      "Flotando en el océano",
      "Esta es la primera línea\nY esta es la segunda",
      'Un carácter de nueva línea se escribe como "\\n".',
      "concatenar",
      "la mitad de 100 es 50",
    ],
    unary: ["number", "string", -8],
    compare: [true, false, true, true, true, false, false],
    logic: [false, true, true, false, false, true, true],
    ternary: [1, 2],
    coerce: [0, 4, "51", NaN, true, true, false, true, true, false],
    short: ["usuario", "Agnes", -1, "!?", 100, 0, 100],
  };
  for (const [id, results] of Object.entries(expected)) {
    assert.deepEqual(
      examples[id].map(([, run]) => run()),
      results,
      id,
    );
  }
  assert.equal(format("51"), '"51"');
});

test("the 15 topics cover the source page range in order", () => {
  assert.equal(topics.length, 15);
  assert.equal(new Set(topics.map(([id]) => id)).size, 15);
  const covered = new Set();
  for (const [
    ,
    ,
    pages,
    theory,
    essential,
    question,
    options,
    answer,
    hint,
  ] of topics) {
    const [start, end = start] = pages.split("–").map(Number);
    for (let page = start; page <= end; page++) covered.add(page);
    assert.ok(theory && essential && question && options[answer] && hint);
  }
  assert.deepEqual(
    [...covered],
    Array.from({ length: 12 }, (_, i) => i + 10),
  );
});

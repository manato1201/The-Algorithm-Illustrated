import { $, Plot, Table, curve, f, near, sum, type Card, type float } from "../kit.ts";

function pade(c: float[]): float[] {
  // [2/2]: c3 + b1 c2 + b2 c1 = 0、c4 + b1 c3 + b2 c2 = 0
  const det = c[2] * c[2] - c[1] * c[3];
  const b1 = (-c[3] * c[2] + c[1] * c[4]) / det, b2 = (-c[2] * c[4] + c[3] * c[3]) / det;
  const a0 = c[0], a1 = c[1] + b1 * c[0], a2 = c[2] + b1 * c[1] + b2 * c[0];
  const out = [a0, a1, a2, 1.0, b1, b2];
  const $p = (x: number) => (a0 + a1 * x + a2 * x * x) / (1 + b1 * x + b2 * x * x), $t = (x: number) => sum(c.map((v, k) => v * x ** k)), $rows: string[][] = [];
  for (let $k = 0; $k < 6; $k++) {
    const $x = [0, 0.5, 1, 1.5, 2, 2.5][$k], $a = $rows.push([String($x), f(Math.exp($x), 3), f($t($x), 3), f($p($x), 3)]);
    $($k === 0 ? `5 つの係数から、分母 1 ${f(b1)}x + ${f(b2, 3)}x² と、分子 1 + ${f(a1)}x + ${f(a2, 3)}x² を作った。` : `x = ${$x}。テイラー展開のずれは ${f(Math.abs($t($x) - Math.exp($x)), 3)}、パデ近似のずれは ${f(Math.abs($p($x) - Math.exp($x)), 3)}。`, Plot("e の x 乗", { line: { i: [curve(Math.exp, -3, 2.6, 50)], s: [curve($t, -3, 2.6, 50)], d: [curve($p, -3, 2.6, 50)] }, pt: { c: [[$x, Math.exp($x)]] }, box: [-3, 0, 2.6, 13] }), Table("くらべた値", $rows, { c: [[$rows.length - 1, 0]], s: [[$rows.length - 1, 2]], d: [[$rows.length - 1, 3]] }, undefined, ["x", "本当", "テイラー", "パデ"]));
  }
  return out;
}

export const card: Card = {
  id: "pade-approximation",
  name: "パデ近似(分数の式で近づける)",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "O(次数³)",
  summary: "関数を多項式ではなく「多項式 ÷ 多項式」で近づける。同じ手がかりの数でも、テイラー展開より広い範囲で合う。",
  about: [
    "テイラー展開は、中心から離れると急に外れ、分母が 0 になる所を越えられない。1892 年、パデは博士論文で、同じ係数の情報から分数の式を作る方法をまとめた。分母を持つので、無限に大きくなる所や、遠くで落ち着く形もまねできる。計算機の指数関数にも使われている。",
  ],
  steps: [
    "テイラー展開の係数を並べる",
    "分母の係数 b を、高い次数の項が消えるという条件で解く",
    "分子の係数 a を、b と元の係数から求める",
    "a の式 ÷ b の式 が答え",
  ],
  traits: [
    "例: e^x の [2/2] は (12 + 6x + x²) ÷ (12 − 6x + x²)",
  ],
  legend: { i: "本当の関数", s: "テイラー展開", d: "パデ近似", c: "調べている所" },
  input: () => [[1, 1, 0.5, 0.16666666666666666, 0.041666666666666664]],
  main: pade,
  check: (out: float[]) => near(out[0], 1) && near(out[1], 0.5) && near(out[2], 1 / 12) && near(out[4], -0.5) && near(out[5], 1 / 12),
};

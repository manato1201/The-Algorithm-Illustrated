import { $, Plot, curve, f, near, range, type Card, type float } from "../kit.ts";

function inverseQuadratic(start: float[]): float {
  let a = start[0], b = start[1], c = start[2];
  const $g = (x: number) => x ** 3 - x - 4;
  for (let t = 0; t < 12; t++) {
    const u = a * a * a - a - 4, v = b * b * b - b - 4, w = c * c * c - c - 4;
    if (Math.abs(w) < 1e-11) break;
    const next = (a * v * w) / ((u - v) * (u - w)) + (b * u * w) / ((v - u) * (v - w)) + (c * u * v) / ((w - u) * (w - v));
    $(`横向きの放物線は、y = 0 のとき x = ${f(next, 6)}。`, Plot("y = x³ − x − 4", { line: { i: [curve($g, 0.8, 2.6, 40)], p: [range(41).map((k) => { const y = -5 + (k * 16) / 40; return [(a * (y - v) * (y - w)) / ((u - v) * (u - w)) + (b * (y - u) * (y - w)) / ((v - u) * (v - w)) + (c * (y - u) * (y - v)) / ((w - u) * (w - v)), y] as [number, number]; }).filter(([x]) => x > 0.6 && x < 2.8)] }, pt: { c: [[a, u], [b, v], [c, w]], s: [[next, 0]] } }), { 値: $g(next).toExponential(1) });
    a = b;
    b = c;
    c = next;
  }
  $(`根は ${f(c, 7)}。`, Plot("y = x³ − x − 4", { line: { i: [curve($g, 0.8, 2.6, 40)] }, pt: { d: [[c, 0]] } }));
  return c;
}

export const card: Card = {
  id: "inverse-quadratic-interpolation",
  name: "逆 2 次補間",
  category: "数値計算",
  sub: "求根アルゴリズム",
  cost: "1 回が O(1)",
  summary: "x と y の役割を入れ替えて放物線を描き、y = 0 になる x を直接読む。",
  about: [
    "ミュラー法の放物線は、軸と交わらないこともあり、2 次方程式も解かなければならない。x と y を入れ替えた「横向きの放物線」なら、必ず y = 0 での x が 1 つだけ決まり、代入するだけで済む。ブレント法の中で使われている部品。",
  ],
  steps: [
    "いまの 3 点の、x を y の式とみる",
    "y = 0 を代入して、次の x を求める",
    "いちばん古い点を捨ててくり返す",
  ],
  traits: [
    "速さ: 正しい桁が 1 回で約 1.84 倍",
    "弱点: 2 つの y が同じだと使えない。二分法と組み合わせて守る",
  ],
  legend: { c: "いまの 3 点", p: "横向きの放物線", d: "求めた根" },
  input: () => [[1, 2, 2.5]],
  main: inverseQuadratic,
  check: (out: float) => near(out * out * out - out - 4, 0, 1e-8),
};

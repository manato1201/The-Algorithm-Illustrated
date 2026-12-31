import { $, Plot, f, fill, near, series, type Card, type int, type float } from "../kit.ts";

function sor(n: int, omega: float, rounds: int): float[] {
  // 両端の温度が 0 と 10 に決まった棒。中は両どなりの平均になる
  const x: float[] = fill(n, 0.0);
  x[n - 1] = 10.0;
  const $y = [...x], $a: number[] = [], $b: number[] = [];
  for (let t = 0; t < rounds; t++) {
    for (let i = 1; i < n - 1; i++) {
      const want = (x[i - 1] + x[i + 1]) / 2;
      x[i] += omega * (want - x[i]);
    }
    for (let $i = 1; $i < n - 1; $i++) $y[$i] = ($y[$i - 1] + $y[$i + 1]) / 2;
    $a.push(Math.max(...x.map((v, i) => Math.abs(v - (i * 10) / (n - 1)))));
    $b.push(Math.max(...$y.map((v, i) => Math.abs(v - (i * 10) / (n - 1)))));
    if (t < 6 || t % 3 === 2) $(`${t + 1} 回目。直す量を ${omega} 倍にした方は、ずれが ${f($a[t])}。しない方は ${f($b[t])}。`, Plot("棒の温度(黄: 1.6 倍、青: 1 倍、灰: 正しい値)", { line: { i: [[[0, 0], [n - 1, 10]]], p: [series($y)], c: [series(x)] } }), Plot("ずれの大きさ", { line: { p: [series($b, 1)], c: [series($a, 1)] } }));
  }
  return x;
}

export const card: Card = {
  id: "successive-over-relaxation",
  name: "SOR 法",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "1 回が O(n²)",
  summary: "ガウス・ザイデル法の直す量を少し大きめにして、早く答えに着く。",
  about: [
    "くり返しの方法では、毎回同じ向きに少しずつ直すことが多い。それなら、初めから少し行きすぎるくらい直せばよい。1950 年にヤングが、どのくらい行きすぎるのがいちばんよいかを理論で示し、回数が何分の 1 にも減った。",
  ],
  steps: [
    "ガウス・ザイデル法で、次の値を計算する",
    "いまの値からの変化を ω 倍して動かす",
    "ω は 1 と 2 の間。変化が小さくなるまでくり返す",
  ],
  traits: [
    "ω = 1: ただのガウス・ザイデル法",
    "ω ≧ 2: 発散する",
  ],
  legend: { c: "ω を使った場合", p: "ω " },
  input: () => [10, 1.6, 24],
  main: sor,
  check: (out: float[]) => out.every((v, i) => near(v, (i * 10) / 9, 0.05)),
};

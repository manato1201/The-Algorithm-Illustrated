import { $, Cells, Plot, f, near, sortAsc, sum, type Card, type int, type float } from "../kit.ts";

function theilSen(x: int[], y: int[]): float[] {
  const n = x.length, slope: float[] = [], cut: float[] = [];
  const $pt = x.map((v, i) => [v, y[i]] as [number, number]), $mx = sum(x) / n, $my = sum(y) / n, $a = sum(x.map((v, i) => (v - $mx) * (y[i] - $my))) / sum(x.map((v) => (v - $mx) ** 2));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      slope.push((y[j] - y[i]) / (x[j] - x[i]));
      $(`点 ${i} と点 ${j} を通る線の傾きは ${f(slope.at(-1)!)}。`, Plot("データと直線", { line: { c: [[$pt[i], $pt[j]]] }, pt: { i: $pt, c: [$pt[i], $pt[j]] } }), Cells("傾き", slope.map((v) => f(v, 1)), { c: slope.length - 1 }));
    }
  }
  sortAsc(slope);
  const a = slope[Math.floor(slope.length / 2)];
  $(`並べた真ん中の傾きは ${f(a)}。`, Cells("傾き", slope.map((v) => f(v, 1)), { d: Math.floor(slope.length / 2) }));
  for (let i = 0; i < n; i++) cut.push(y[i] - a * x[i]);
  sortAsc(cut);
  const b = cut[Math.floor(n / 2)];
  $(`切片の真ん中は ${f(b)}。外れた 1 点に引っ張られない。`, Plot("データと直線", { line: { d: [[[0, b], [7, 7 * a + b]]], p: [[[0, $my - $a * $mx], [7, $my + $a * (7 - $mx)]]] }, pt: { i: $pt, s: [$pt[3]] } }));
  return [a, b];
}

export const card: Card = {
  id: "theil-sen-estimator",
  name: "タイル・セン推定量",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "O(n² log n)",
  summary: "すべての 2 点の組で傾きを求め、その真ん中の値を直線の傾きにする。",
  about: [
    "最小二乗法は、1 つでも飛び離れた値があると線が大きく曲がってしまう。どの 2 点からも傾きは求まるので、全部の傾きを並べて真ん中を取れば、少しくらい変な点が混ざっても動じない。約 29% までの外れた値に耐える。",
  ],
  steps: [
    "すべての 2 点の組の傾きを求める",
    "傾きを並べ、真ん中の値を取る",
    "切片も、点ごとの「y − 傾き × x」の真ん中の値にする",
  ],
  traits: [
    "計算量: 組が n² 個。並べ替えを工夫すると O(n log n)",
    "使いどころ: 気象や水質の長い記録の、増え方の判定",
  ],
  legend: { c: "いまの 2 点", d: "求めた直線", p: "最小二乗法の直線(比べるため)", s: "外れた値" },
  input: () => [[1, 2, 3, 4, 5, 6], [2, 3, 4, 14, 6, 7]],
  main: theilSen,
  check: (out: float[]) => near(out[0], 1) && near(out[1], 1),
};

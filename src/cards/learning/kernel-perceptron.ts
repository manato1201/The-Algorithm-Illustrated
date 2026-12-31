import { $, Plane, f, nextRand, range, type Card, type int, type float } from "../kit.ts";

function score(x: float, y: float, keep: int[], px: float[], py: float[], label: int[]): float {
  let v = 0.0;
  for (const k of keep) v += label[k] * Math.exp(-((x - px[k]) * (x - px[k]) + (y - py[k]) * (y - py[k])) / 0.5);
  return v;
}
function kernelPerceptron(n: int, rounds: int, seed: int): int {
  const px: float[] = [], py: float[] = [], label: int[] = [], keep: int[] = [];
  let s = seed, wrong = 0;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    const a = (s / 2147483647) * 2 * Math.PI;
    s = nextRand(s);
    const r = i % 2 === 0 ? 0.6 * (s / 2147483647) : 1.2 + 0.5 * (s / 2147483647);
    px.push(r * Math.cos(a));
    py.push(r * Math.sin(a));
    label.push(i % 2 === 0 ? 1 : -1);
  }
  const $edge = () => { const o: number[][] = [], g = 30, at = (i: number) => -2 + (4 * i) / g; for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) { const v = score(at(i), at(j), keep, px, py, label) > 0; if (v !== score(at(i + 1), at(j), keep, px, py, label) > 0) o.push([at(i + 0.5), at(j - 0.5), at(i + 0.5), at(j + 0.5)]); if (v !== score(at(i), at(j + 1), keep, px, py, label) > 0) o.push([at(i - 0.5), at(j + 0.5), at(i + 0.5), at(j + 0.5)]); } return o; };
  for (let t = 0; t < rounds; t++) {
    wrong = 0;
    for (let i = 0; i < n; i++) {
      const v = score(px[i], py[i], keep, px, py, label);
      if (v * label[i] > 0) continue;
      wrong++;
      keep.push(i);
      $(`点 ${i} を間違えた(合計 ${f(v)})。この点を覚えて、境目を動かす。`, Plane("平面の点", { box: [-2, -2, 2, 2], seg: { i: $edge() }, pt: { d: range(n).filter((k) => label[k] > 0).map((k) => [px[k], py[k]]), s: range(n).filter((k) => label[k] < 0).map((k) => [px[k], py[k]]), c: [[px[i], py[i]]] }, circ: { p: keep.map((k) => [px[k], py[k], 0.1]) } }), { 覚えた点: keep.length });
    }
    if (wrong === 0) break;
  }
  $("全部の点を正しく分けた。境目は、まるく閉じている。", Plane("平面の点", { box: [-2, -2, 2, 2], seg: { i: $edge() }, pt: { d: range(n).filter((k) => label[k] > 0).map((k) => [px[k], py[k]]), s: range(n).filter((k) => label[k] < 0).map((k) => [px[k], py[k]]) }, circ: { p: keep.map((k) => [px[k], py[k], 0.1]) } }), { 覚えた点: keep.length });
  return wrong;
}

export const card: Card = {
  id: "kernel-perceptron",
  name: "カーネル法(カーネルパーセプトロン)",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "予測 1 回が O(間違えた数)",
  summary: "点どうしの「似ている度合い」だけを使い、遠くの次元へ移した計算をせずに、曲がった境目を学ぶ。",
  about: [
    "まっすぐな線では分けられない点も、次元を増やせば平らな面で分けられることがある。しかし次元を増やすと計算が爆発する。1964 年、アイゼルマンたちは、必要なのは点どうしの内積だけなので、それを直接出す関数(カーネル)に置きかえればよいと示した。サポートベクターマシンの土台の考え方。",
  ],
  steps: [
    "これまで間違えた点を、向き付きで覚えておく",
    "新しい点との似ている度合いを、覚えた点ごとに足す",
    "合計の符号で答える。間違えたら、その点も覚える",
  ],
  traits: [
    "カーネルの例: exp(−距離²/幅) なら、近い点だけが効く",
    "弱点: 覚える点が増えると、予測が遅くなる",
  ],
  legend: { d: "内側の点", s: "外側の点", c: "いま調べた点", p: "覚えた点", i: "学んだ境目" },
  big: true,
  input: () => [26, 5, 4],
  main: kernelPerceptron,
  check: (out: int) => out === 0,
};

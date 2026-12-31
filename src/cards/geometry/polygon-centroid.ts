import { $, Plane, f, near, type Card, type int, type float } from "../kit.ts";

function centroid(p: int[][]): float[] {
  const n = p.length;
  let area = 0.0, x = 0.0, y = 0.0;
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n];
    const w = (a[0] * b[1] - a[1] * b[0]) / 2;
    area += w;
    x += (w * (a[0] + b[0])) / 3;
    y += (w * (a[1] + b[1])) / 3;
    $(`辺 ${i} と原点の三角形。符号つき面積は ${f(w)}。`, Plane("多角形", { box: [0, 0, 10, 10], poly: { i: [p], c: [[[0, 0], a, b]] }, pt: { i: p } }), { 面積の合計: f(area) });
  }
  $(`面積 ${f(area)} で割って、重心は (${f(x / area, 2)}, ${f(y / area, 2)})。`, Plane("多角形", { box: [0, 0, 10, 10], poly: { i: [p] }, pt: { d: [[x / area, y / area]], p: [[p.reduce((s, v) => s + v[0], 0) / n, p.reduce((s, v) => s + v[1], 0) / n]] } }));
  return [x / area, y / area];
}

export const card: Card = {
  id: "polygon-centroid",
  name: "多角形の重心",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "O(n)",
  summary: "板として見た多角形が、1 点でつり合う場所を求める。",
  about: [
    "頂点の平均は、重心とは違う。頂点が多い側に寄ってしまうからだ。原点と 1 辺でできる三角形ごとに「重心 × 符号つき面積」を足し、全体の面積で割れば、へこんだ形でも正しく求まる。",
  ],
  steps: [
    "辺ごとに、原点とでできる三角形の符号つき面積を求める",
    "三角形の重心(頂点の平均)に面積を掛けて足す",
    "面積の合計で割る",
  ],
  traits: [
    "計算量: 頂点の数だけ",
    "面積の計算と一緒に求まる: 靴ひも公式の続き",
    "使いどころ: 物理の計算、文字や地名を置く場所",
  ],
  legend: { c: "足している三角形", d: "重心", p: "頂点の平均(比べるため)" },
  input: () => [[[1, 1], [9, 1], [9, 4], [4, 4], [4, 9], [1, 9]]],
  main: centroid,
  check: (out: float[]) => near(out[0], (8 * 3 * 5 + 3 * 5 * 2.5) / 39) && near(out[1], (8 * 3 * 2.5 + 3 * 5 * 6.5) / 39),
};

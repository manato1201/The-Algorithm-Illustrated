import { $, Bars, Plane, f, range, series, type Card, type int, type float } from "../kit.ts";

function normalMap(height: int[], lx: float, ly: float): float[] {
  const n = height.length, out: float[] = [];
  const $n: number[][] = [];
  for (let i = 0; i < n; i++) {
    const slope = (height[Math.min(n - 1, i + 1)] - height[Math.max(0, i - 1)]) / 2;
    const len = Math.hypot(slope * 0.6, 1.0);
    const nx = (-slope * 0.6) / len, ny = 1 / len;
    out.push(Math.max(0.0, nx * lx + ny * ly));
    $n.push([i, 0, i + nx * 1.2, ny * 1.2]);
    $(`${i} 番の画素。傾き ${f(slope, 1)} から向きを作る。光との内積は ${f(out[i])}。`, Plane("平らな面に貼った「向き」(灰色はもとの高さ)", { box: [-1, -0.5, 14, 5], line: { i: [series(height)] }, seg: { p: $n.slice(0, -1), c: [$n[i]], i: [[-1, 0, 14, 0]] } }), Bars("明るさ(%)", range(n).map((k) => Math.round((out[k] ?? 0) * 100)), { c: i, d: range(i) }));
  }
  return out;
}

export const card: Card = {
  id: "tangent-space-normal-mapping",
  name: "法線マップ",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "1 点が O(1)",
  summary: "面の向きだけを書いた絵を貼り、平らな面のまま、細かな凹凸があるような陰影を作る。",
  about: [
    "1978 年、ブリンは、しわの形を作らなくても「面の向き」だけを乱せば、目にはしわに見えると示した。1996 年ごろには、細かい模型の向きを絵に写し取る方法が生まれ、少ない三角形で細かい彫刻のように見せられるようになった。ゲームの絵を大きく変えた技術の 1 つ。",
  ],
  steps: [
    "高さの絵から、となりとの差で面の向きを作っておく",
    "画素ごとに、その向きを読む",
    "読んだ向きで、光との内積を計算する",
  ],
  traits: [
    "長所: 三角形を増やさずに、細かい凹凸が見える",
    "弱点: 横から見た輪郭は、平らなまま",
  ],
  legend: { i: "高さ", p: "面の向き", d: "明るさ", c: "いまの点" },
  input: () => [[0, 0, 1, 3, 4, 4, 3, 1, 0, 0, 2, 2, 0, 0], 0.6, 0.8],
  main: normalMap,
  check: (out: float[]) => out[3] < out[1] && out[7] > out[1],
};

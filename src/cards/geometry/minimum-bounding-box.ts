import { $, INF, Plane, f, near, type Card, type int, type float } from "../kit.ts";

function smallestBox(hull: int[][]): float {
  const n = hull.length;
  let best: float = 1e18;
  let $keep: number[][] = [];
  const $box: [number, number, number, number] = [-1, -3, 12, 11];
  for (let i = 0; i < n; i++) {
    const a = hull[i], b = hull[(i + 1) % n];
    const dx = b[0] - a[0], dy = b[1] - a[1], len2 = dx * dx + dy * dy;
    let x0 = INF, x1 = -INF, y0 = INF, y1 = -INF;
    for (const q of hull) {
      const u = q[0] * dx + q[1] * dy, v = q[1] * dx - q[0] * dy;
      x0 = Math.min(x0, u);
      x1 = Math.max(x1, u);
      y0 = Math.min(y0, v);
      y1 = Math.max(y1, v);
    }
    const area = ((x1 - x0) * (y1 - y0)) / len2;
    const $c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([u, v]) => [(u * dx - v * dy) / len2, (u * dy + v * dx) / len2]);
    if (area < best) $keep = $c;
    best = Math.min(best, area);
    $(`辺 ${i} の向きの長方形は、面積 ${f(area, 1)}。いちばん小さいのは ${f(best, 1)}。`, Plane("凸包と長方形", { box: $box, poly: { i: [hull], p: [$c] }, seg: { c: [[a[0], a[1], b[0], b[1]]] }, pt: { i: hull } }), { 最小: f(best, 1) });
  }
  $("いちばん小さい長方形。1 辺が凸包の辺に重なっている。", Plane("凸包と長方形", { box: $box, poly: { i: [hull], d: [$keep] }, pt: { i: hull } }));
  return best;
}

export const card: Card = {
  id: "minimum-bounding-box",
  name: "最小の外接長方形",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "O(n) (凸包の後)",
  summary: "点の集まりを囲む、面積が最も小さい(傾いてもよい)長方形を求める。",
  about: [
    "まっすぐな長方形で囲むと、傾いた形では無駄が多い。1975 年に「最小の長方形の 1 辺は、必ず凸包の辺に重なる」と証明されたので、辺の向きだけを試せばよい。部品の切り出しや、傾いた荷物の箱に使われる。",
  ],
  steps: [
    "凸包の辺を 1 つ選び、その向きを長方形の横とする",
    "全部の点を、その向きと垂直な向きに投影して、幅と高さを求める",
    "面積が最小の向きを覚える",
  ],
  traits: [
    "計算量: 回転キャリパー法を使うと全体で O(n)",
    "3 次元: ずっと難しく、近似で求めることが多い",
  ],
  legend: { c: "試している辺", p: "そのときの長方形", d: "最小の長方形" },
  input: () => [[[2, 0], [9, 3], [10, 6], [5, 8], [1, 4]]],
  main: smallestBox,
  check: (out: float, hull: int[][]) => near(out, Math.min(...hull.map((a, i) => { const b = hull[(i + 1) % 5], l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = hull.map((q) => (q[0] * (b[0] - a[0]) + q[1] * (b[1] - a[1])) / l), y = hull.map((q) => (q[1] * (b[0] - a[0]) - q[0] * (b[1] - a[1])) / l); return (Math.max(...x) - Math.min(...x)) * (Math.max(...y) - Math.min(...y)); }))),
};

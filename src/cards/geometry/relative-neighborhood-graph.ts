import { $, Plane, eq, pairs, range, sorted, type Card, type int } from "../kit.ts";

function dist2(a: int[], b: int[]): int {
  return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]);
}
function relativeNeighbors(p: int[][]): int[][] {
  const n = p.length, out: int[][] = [];
  for (let a = 0; a < n; a++) {
    for (let b = a + 1; b < n; b++) {
      const d = dist2(p[a], p[b]);
      let block = -1;
      for (let k = 0; k < n; k++) {
        if (k !== a && k !== b && dist2(p[a], p[k]) < d && dist2(p[b], p[k]) < d) block = k;
      }
      if (block < 0) out.push([a, b]);
      $(block < 0 ? `点 ${a} と ${b} の両方に、もっと近い点はない。結ぶ。` : `点 ${block} の方が、${a} にも ${b} にも近い。結ばない。`, Plane("点と 2 つの円(重なりに点があると結ばない)", { box: [-2, -2, 13, 12], circ: { i: [[p[a][0], p[a][1], Math.sqrt(d)], [p[b][0], p[b][1], Math.sqrt(d)]] }, seg: { d: out.map(([u, v]) => [...p[u], ...p[v]] as [number, number, number, number]), c: block < 0 ? [] : [[...p[a], ...p[b]] as [number, number, number, number]] }, pt: { i: p, c: [p[a], p[b]], s: block < 0 ? [] : [p[block]] } }), { 結んだ数: out.length });
    }
  }
  return out;
}

export const card: Card = {
  id: "relative-neighborhood-graph",
  name: "相対近傍グラフ",
  category: "計算幾何",
  sub: "三角形分割・分割図",
  cost: "O(n³)",
  summary: "「2 点のどちらにも、もっと近い第 3 の点」がなければ結ぶ。",
  about: [
    "ガブリエルグラフよりさらに線を減らし、人が点の並びを見たときに感じる「つながり」に近い形を作る。相手にとって自分より近い点が間にいるなら、そちらを通せばよい、という考え。1980 年にトゥーサンが示した。",
  ],
  steps: [
    "2 点 a, b を選ぶ",
    "a にも b にも、a と b の距離より近い点を探す",
    "そのような点がなければ結ぶ",
  ],
  traits: [
    "計算量: 素朴には O(n³)",
    "関係: 最小全域木 ⊂ 相対近傍グラフ ⊂ ガブリエルグラフ ⊂ ドロネー三角形分割",
    "使いどころ: 点の並びから形を読み取る",
  ],
  legend: { c: "調べている組", d: "結んだ辺", s: "間にいる点" },
  input: () => [[[1, 2], [4, 1], [8, 2], [2, 6], [5, 5], [9, 7], [5, 9]]],
  main: relativeNeighbors,
  check: (out: int[][], p: int[][]) => eq(sorted(out.map(([a, b]) => a * 10 + b)), sorted(pairs(7).filter(([a, b]) => { const d = (u: number, v: number) => Math.hypot(p[u][0] - p[v][0], p[u][1] - p[v][1]); return !range(7).some((k) => k !== a && k !== b && Math.max(d(a, k), d(b, k)) < d(a, b)); }).map(([a, b]) => a * 10 + b))),
};

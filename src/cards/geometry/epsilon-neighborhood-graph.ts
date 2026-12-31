import { $, Cells, Plane, eq, pairs, range, type Card, type int } from "../kit.ts";

function epsilonGraph(p: int[][], rs: int[]): int[] {
  const n = p.length, group = range(n), out: int[] = [];
  let count = n;
  let $e: number[][] = [];
  for (const r of rs) {
    const $new: number[][] = [];
    for (let a = 0; a < n; a++) {
      for (let b = a + 1; b < n; b++) {
        const d = (p[a][0] - p[b][0]) * (p[a][0] - p[b][0]) + (p[a][1] - p[b][1]) * (p[a][1] - p[b][1]);
        if (d > r * r) continue;
        if (!$e.some(([u, v]) => u === a && v === b)) $new.push([a, b]);
        if (group[a] === group[b]) continue;
        const from = group[b], to = group[a];
        for (let k = 0; k < n; k++) {
          if (group[k] === from) group[k] = to;
        }
        count--;
      }
    }
    out.push(count);
    const $s = (e: number[][]) => e.map(([u, v]) => [...p[u], ...p[v]] as [number, number, number, number]);
    $(`半径を ${r} にすると、新しく ${$new.length} 本つながり、かたまりは ${count} 個。`, Plane("点と線", { box: [-1, -1, 11, 11], circ: { i: p.map((q) => [q[0], q[1], r / 2]) }, seg: { d: $s($e), c: $s($new) }, pt: { i: p } }), Cells("かたまりの数", out, { c: out.length - 1 }));
    $e = [...$e, ...$new];
  }
  return out;
}

export const card: Card = {
  id: "epsilon-neighborhood-graph",
  name: "ε近傍グラフ",
  category: "計算幾何",
  sub: "三角形分割・分割図",
  cost: "O(n²)",
  summary: "決めた距離より近い点どうしを全部結び、点の集まりのかたまりを見つける。",
  about: [
    "点の集まりから形やつながりを取り出す、最も単純な方法。半径を少しずつ大きくすると、ばらばらの点がだんだんつながり、いつかたまりが 1 つになるかで、点の広がり方が分かる。この「半径を変えながら見る」考えは、位相的データ解析の入口になっている。",
  ],
  steps: [
    "半径 ε を決める",
    "距離が ε 以下の 2 点を結ぶ",
    "半径を大きくして、つながりの数の変化を見る",
  ],
  traits: [
    "計算量: O(n²)。マス目に分けておけば近所だけ調べれば済む",
    "弱点: 混み具合がばらばらだと、ちょうどよい ε がない",
  ],
  legend: { c: "この半径で新しく結んだ線", d: "前からある線" },
  input: () => [[[1, 2], [2, 4], [3, 1], [7, 2], [9, 3], [8, 5], [4, 8], [6, 9]], [2, 3, 4, 5, 6]],
  main: epsilonGraph,
  check: (out: int[], p: int[][], rs: int[]) => eq(out, rs.map((r) => { const g = range(8); for (let t = 0; t < 8; t++) for (const [a, b] of pairs(8)) if (Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]) <= r) { const m = Math.min(g[a], g[b]); g[a] = m; g[b] = m; } return new Set(g).size; })),
};

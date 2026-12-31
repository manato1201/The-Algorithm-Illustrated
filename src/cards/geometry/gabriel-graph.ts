import { $, Plane, eq, pairs, sorted, type Card, type int } from "../kit.ts";

function gabriel(p: int[][]): int[][] {
  const n = p.length, out: int[][] = [];
  for (let a = 0; a < n; a++) {
    for (let b = a + 1; b < n; b++) {
      const cx = (p[a][0] + p[b][0]) / 2, cy = (p[a][1] + p[b][1]) / 2;
      const r = ((p[a][0] - p[b][0]) * (p[a][0] - p[b][0]) + (p[a][1] - p[b][1]) * (p[a][1] - p[b][1])) / 4;
      let block = -1;
      for (let k = 0; k < n; k++) {
        if (k === a || k === b) continue;
        const d = (p[k][0] - cx) * (p[k][0] - cx) + (p[k][1] - cy) * (p[k][1] - cy);
        if (d <= r) block = k;
      }
      if (block < 0) out.push([a, b]);
      $(block < 0 ? `点 ${a} と ${b} の間の円には、ほかの点がない。結ぶ。` : `点 ${a} と ${b} の間の円に、点 ${block} が入っている。結ばない。`, Plane("点と円", { box: [0, 0, 11, 10], circ: { c: [[cx, cy, Math.sqrt(r)]] }, seg: { d: out.map(([u, v]) => [...p[u], ...p[v]] as [number, number, number, number]), c: block < 0 ? [] : [[...p[a], ...p[b]] as [number, number, number, number]] }, pt: { i: p, s: block < 0 ? [] : [p[block]] }, text: p.map((q, i) => [q[0] + 0.3, q[1] + 0.3, i]) }), { 結んだ数: out.length });
    }
  }
  return out;
}

export const card: Card = {
  id: "gabriel-graph",
  name: "ガブリエルグラフ",
  category: "計算幾何",
  sub: "三角形分割・分割図",
  cost: "O(n³)",
  summary: "2 点を直径とする円の中に、ほかの点がなければ結ぶ。",
  about: [
    "「近い点どうし」を結びたいが、距離の基準を 1 つ決めると、混んだ所は結びすぎ、まばらな所はつながらない。2 点の間に邪魔者がいるかどうかで決めれば、混み具合に合わせてほどよく結べる。1969 年に、地域の違いの分析のために作られた。",
  ],
  steps: [
    "2 点を選ぶ",
    "2 点を直径の両端とする円を考える",
    "円の中にほかの点がなければ結ぶ",
  ],
  traits: [
    "計算量: 素朴には O(n³)。ドロネー三角形分割の辺だけ調べれば O(n log n)",
    "関係: 最小全域木を必ず含み、ドロネー三角形分割に含まれる",
    "使いどころ: 無線の中継のつなぎ方、点の集まりの分析",
  ],
  legend: { c: "調べている組と円", d: "結んだ辺", s: "邪魔な点" },
  input: () => [[[1, 2], [4, 1], [8, 2], [2, 6], [5, 5], [9, 7], [5, 9]]],
  main: gabriel,
  check: (out: int[][], p: int[][]) => eq(sorted(out.map(([a, b]) => a * 10 + b)), sorted(pairs(7).filter(([a, b]) => p.every((q, k) => k === a || k === b || (p[a][0] - q[0]) * (p[b][0] - q[0]) + (p[a][1] - q[1]) * (p[b][1] - q[1]) > 0)).map(([a, b]) => a * 10 + b))),
};

import { $, Bars, Graph, eq, fill, range, type Card, type int } from "../kit.ts";

function degree(n: int, edges: int[][]): int[] {
  const deg = fill(n, 0);
  let $i = 0;
  for (const [u, v] of edges) {
    deg[u]++;
    deg[v]++;
    $(`${u}−${v} のつながり。両方に 1 を足す。`, Graph("つながり", n, edges, { c: [u, v] }, { c: $i }, { sub: deg, xy: [[0.15, 0.4], [0.05, 0], [0.4, 0], [0.55, 0.6], [0.9, 0.3], [0.95, 0.9], [0.5, 1]] }), Bars("つながりの数", deg, { d: deg.indexOf(Math.max(...deg)) }));
    $i++;
  }
  return deg;
}

export const card: Card = {
  id: "degree-centrality",
  name: "次数中心性",
  category: "情報検索・ランキング",
  sub: "グラフベースランキング",
  cost: "O(n + m)",
  summary: "つながりの数が多い点ほど大切だと考える、いちばん単純な順位づけ。",
  about: [
    "だれが集団の中心にいるかを、数で言いたい。1950 年代からの社会学では、まず「知り合いの数」を数えた。遠くまでのつながりは見ないが、計算が一瞬で、ほかの指標の比べる相手として今も最初に使われる。",
  ],
  steps: [
    "辺を 1 本ずつ見て、両端の点に 1 を足す",
    "n − 1 で割ると、大きさの違うネットワークとも比べられる",
    "多い順に並べる",
  ],
  traits: [
    "計算量: 辺をなめるだけ",
    "向きがあるとき: 入る数(人気)と出る数(活発さ)を分ける",
  ],
  legend: { c: "いま数えた辺", d: "いちばん多い点" },
  input: () => [7, [[0, 1], [0, 2], [0, 3], [1, 2], [3, 4], [3, 5], [3, 6], [4, 5]]],
  main: degree,
  check: (out: int[], _n: int, edges: int[][]) => eq(out, range(7).map((v) => edges.filter((e) => e.includes(v)).length)),
};

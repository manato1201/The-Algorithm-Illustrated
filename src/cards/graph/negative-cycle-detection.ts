import { $, Graph, fill, type Card, type int } from "../kit.ts";

function negativeCycle(n: int, edges: int[][]): int[] {
  const dist = fill(n, 0), from = fill(n, -1), cycle: int[] = [];
  let last = -1;
  for (let round = 1; round <= n; round++) {
    last = -1;
    const $hit: int[] = [];
    for (const [a, b, w] of edges) {
      if (dist[a] + w < dist[b]) {
        dist[b] = dist[a] + w;
        from[b] = a;
        last = b;
        $hit.push(b);
      }
    }
    $(`${round} 回目。${$hit.length ? `点 ${$hit.join("・")} がまだ縮む` : "もう縮まない"}。`, Graph("グラフ", n, edges, { c: $hit }, { c: edges.map((e, i) => (from[e[1]] === e[0] ? i : -1)) }, { dir: true, sub: dist }), { 回数: round });
    if (last < 0) return cycle;
  }
  for (let i = 0; i < n; i++) last = from[last];
  let v = last;
  while (true) {
    cycle.push(v);
    v = from[v];
    if (v === last) break;
  }
  cycle.reverse();
  $(`${n} 回目にも縮んだので、負の輪がある。さかのぼって ${cycle.join("→")} を取り出した。`, Graph("グラフ", n, edges, { s: cycle }, { s: edges.map((e, i) => (cycle.some((q, k) => q === e[0] && cycle[(k + 1) % cycle.length] === e[1]) ? i : -1)) }, { dir: true, sub: dist }));
  return cycle;
}

export const card: Card = {
  id: "negative-cycle-detection",
  name: "負閉路の検出",
  category: "グラフ",
  sub: "最短路",
  cost: "O(VE)",
  summary: "ベルマン・フォード法で n 回目にも距離が縮んだら、負の輪がある。それを取り出す。",
  about: [
    "回るほど得をする輪があると、最短路は決まらない。両替を 3 回続けると元より増える「裁定取引」は、重みを −log(レート) にしたときの負の輪にあたる。あるかどうかだけでなく、輪そのものを取り出せると役に立つ。",
  ],
  steps: [
    "全部の点の距離を 0 にして始める(どこにある輪でも見つかる)",
    "全部の辺を n 回なぞり、縮んだら「どこから来たか」を覚える",
    "n 回目にも縮んだ点から、来た道を n 回さかのぼると輪の中に入る",
    "そこから 1 周して輪を取り出す",
  ],
  traits: [
    "なぜ n 回か: 輪のない道の辺は、多くても n−1 本",
    "さかのぼる理由: 縮んだ点は、輪の先にあるだけかもしれない",
    "応用: 両替の裁定取引、差分制約が解けないことの証拠",
  ],
  legend: { c: "縮んだ点", s: "負の輪" },
  input: () => [6, [[0, 1, 4], [1, 2, -3], [2, 3, 1], [3, 1, 1], [3, 4, 2], [4, 5, 3], [0, 5, 9]]],
  main: negativeCycle,
  check: (out: int[], _n: int, edges: int[][]) => out.length > 0 && out.reduce((s, v, i) => s + edges.find((e) => e[0] === v && e[1] === out[(i + 1) % out.length])![2], 0) < 0,
};

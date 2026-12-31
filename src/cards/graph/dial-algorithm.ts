import { $, Cells, Graph, INF, dists, eq, f, fill, lists, type Card, type int } from "../kit.ts";

function dial(n: int, edges: int[][]): int[] {
  const next = lists(n);
  let top = 0;
  for (let i = 0; i < edges.length; i++) {
    next[edges[i][0]].push(i);
    next[edges[i][1]].push(i);
    top = Math.max(top, edges[i][2]);
  }
  const bucket = lists(top * n + 1), dist = fill(n, INF);
  bucket[0].push(0);
  dist[0] = 0;
  const $done: int[] = [];
  for (let d = 0; d < bucket.length; d++) {
    while (bucket[d].length > 0) {
      const v = bucket[d].pop()!;
      if (dist[v] !== d) continue;
      const $hit: int[] = [];
      for (const i of next[v]) {
        const to = edges[i][0] === v ? edges[i][1] : edges[i][0], far = d + edges[i][2];
        if (far < dist[to]) {
          dist[to] = far;
          bucket[far].push(to);
          $hit.push(to);
        }
      }
      if (!$done.includes(v)) $done.push(v);
      $(`バケツ ${d} から点 ${v} を取り出して確定。`, Graph("グラフ", n, edges, { d: $done, s: $hit, c: v }, { c: next[v] }, { sub: dist.map((x) => f(x)) }), Cells("距離ごとのバケツ", bucket.slice(0, 11).map((b) => b.join(",")), { c: d < 11 ? d : -1 }));
    }
  }
  return dist;
}

export const card: Card = {
  id: "dial-algorithm",
  name: "ダイヤルのバケツ法",
  category: "グラフ",
  sub: "最短路",
  cost: "O(E + V·C)(C は最大の重み)",
  summary: "距離ごとのバケツを並べて、優先度つきキューの代わりにするダイクストラ法。",
  about: [
    "重みが小さい整数なら、距離も小さい整数になる。ならば「距離 d の点の入れ物」を並べておき、小さい方から開けていけばよい。比較もヒープも要らない。1969 年に Robert Dial が発表した。",
  ],
  steps: [
    "距離ごとの空のバケツを用意し、始点をバケツ 0 に入れる",
    "小さい番号のバケツから順に、中の点を確定する",
    "つながる先の距離が縮んだら、その距離のバケツに入れる",
  ],
  traits: [
    "計算量: O(E + 最大の距離)。重みが小さいときに速い",
    "場所: 使い回せば、バケツは C+1 個で足りる",
    "関係: 重みが 0 と 1 だけなら 0-1 BFS になる",
  ],
  legend: { c: "取り出した点", s: "距離が縮んだ", d: "確定した" },
  input: () => [6, [[0, 1, 2], [0, 2, 4], [1, 2, 1], [1, 3, 5], [2, 3, 2], [2, 4, 4], [3, 5, 1], [4, 5, 3]]],
  main: dial,
  check: (out: int[], n: int, edges: int[][]) => eq(out, dists(n, edges)[0]),
};

import { $, Graph, INF, fill, range, sortBy, type Card, type int } from "../kit.ts";

function heaviest(n: int, edges: int[][], tree: int[], from: int, to: int): int {
  // 木の上の道で、いちばん重い辺の番号
  const via = fill(n, -1), stack: int[] = [from], seen = fill(n, 0);
  seen[from] = 1;
  while (stack.length > 0) {
    const v = stack.pop()!;
    for (const i of tree) {
      if (edges[i][0] !== v && edges[i][1] !== v) continue;
      const next = edges[i][0] === v ? edges[i][1] : edges[i][0];
      if (seen[next] === 1) continue;
      seen[next] = 1;
      via[next] = via[v] < 0 || edges[i][2] > edges[via[v]][2] ? i : via[v];
      stack.push(next);
    }
  }
  return via[to];
}
function secondBest(n: int, edges: int[][]): int {
  const order = range(edges.length);
  sortBy(order, (i) => edges[i][2]);
  const group = range(n), tree: int[] = [];
  let total = 0;
  for (const i of order) {
    const a = group[edges[i][0]], b = group[edges[i][1]];
    if (a === b) continue;
    for (let v = 0; v < n; v++) {
      if (group[v] === b) group[v] = a;
    }
    tree.push(i);
    total += edges[i][2];
  }
  $(`最小全域木の重みは ${total}。`, Graph("グラフ", n, edges, undefined, { d: tree }), { 最小: total });
  let best = INF;
  for (let i = 0; i < edges.length; i++) {
    if (tree.includes(i)) continue;
    const out = heaviest(n, edges, tree, edges[i][0], edges[i][1]);
    const cost = total + edges[i][2] - edges[out][2];
    $(`重み ${edges[i][2]} の辺を加え、輪の中で最も重い ${edges[out][2]} を外すと、${cost}。`, Graph("グラフ", n, edges, undefined, { d: tree, c: i, p: out }), { "2 番目の候補": Math.min(best, cost) });
    best = Math.min(best, cost);
  }
  $(`2 番目に小さい全域木の重みは ${best}。`, Graph("グラフ", n, edges, undefined, { d: tree }), { 最小: total, "2 番目": best });
  return best;
}

export const card: Card = {
  id: "second-best-spanning-tree",
  name: "2 番目に小さい全域木",
  category: "グラフ",
  sub: "最小全域木",
  cost: "O(V² + E log E)",
  summary: "最小全域木の辺を 1 本だけ入れ替えて、2 番目に小さい全域木を求める。",
  about: [
    "1 本の橋が使えなくなったときの次の案や、最小全域木が 1 通りかどうかを知りたいとき。2 番目の木は、最小の木から辺を 1 本だけ入れ替えた形になることが分かっているので、全部の木を調べなくてよい。",
  ],
  steps: [
    "クラスカル法で最小全域木を作る",
    "使わなかった辺を 1 本加えると、輪が 1 つできる",
    "輪の中(新しい辺を除く)で最も重い辺を外す",
    "増える重みが最も小さい入れ替えを選ぶ",
  ],
  traits: [
    "計算量: 2 点の間の最も重い辺を先に求めれば O(V² + E)",
    "1 通りか: 増える重みが 0 なら、最小全域木がほかにもある",
    "一般化: 分けて探すと k 番目まで求められる",
  ],
  legend: { d: "最小全域木の辺", c: "試しに加えた辺", p: "輪の中で最も重い辺", s: "選んだ入れ替え" },
  input: () => [5, [[0, 1, 1], [1, 2, 2], [0, 2, 3], [2, 3, 4], [3, 4, 3], [1, 4, 6], [2, 4, 5]]],
  main: secondBest,
  check: (out: int) => out === 11,
};

import { $, Graph, dists, fill, maxOf, type Card, type int } from "../kit.ts";

function measure(n: int, edges: int[][], start: int): int[] {
  const dist = fill(n, -1), queue: int[] = [start];
  dist[start] = 0;
  while (queue.length > 0) {
    const v = queue.shift()!;
    for (const [a, b] of edges) {
      const to = a === v ? b : b === v ? a : -1;
      if (to >= 0 && dist[to] < 0) {
        dist[to] = dist[v] + 1;
        queue.push(to);
        $(`点 ${start} から ${to} までは ${dist[to]}。`, Graph("木", n, edges, { c: start, p: to }, { d: edges.map((e, i) => (dist[e[0]] >= 0 && dist[e[1]] >= 0 ? i : -1)) }, { sub: dist.map((d) => (d < 0 ? "" : d)) }));
      }
    }
  }
  return dist;
}
function diameter(n: int, edges: int[][]): int {
  const first = measure(n, edges, 0);
  const a = first.indexOf(maxOf(first));
  $(`最も遠いのは点 ${a}。今度はここから測る。`, Graph("木", n, edges, { c: 0, s: a }, undefined, { sub: first }));
  const second = measure(n, edges, a), far = maxOf(second);
  $(`点 ${a} から最も遠いのは点 ${second.indexOf(far)}。直径は ${far}。`, Graph("木", n, edges, { s: [a, second.indexOf(far)] }, undefined, { sub: second }), { 直径: far });
  return far;
}

export const card: Card = {
  id: "tree-diameter",
  name: "木の直径",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(V)",
  summary: "どこからでもよいので最も遠い点を探し、そこからもう一度最も遠い点を探す。",
  about: [
    "木の中でいちばん離れた 2 点の距離。全部の点から測ると V² かかるが、木には「どの点から見ても、最も遠い点は直径の端」という性質がある。だから 2 回測るだけで済む。",
  ],
  steps: [
    "適当な点から、最も遠い点 a を探す",
    "a から、最も遠い点 b を探す",
    "a と b の間が直径",
  ],
  traits: [
    "計算量: 探索 2 回の O(V)",
    "条件: 重みが負でない木だけ。輪のあるグラフでは使えない",
    "関係: 直径の真ん中が、木の中心(最も遠い点までが最短になる点)",
  ],
  legend: { c: "測り始め", s: "最も遠い点", d: "直径の道" },
  input: () => [8, [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [2, 6], [6, 7]]],
  main: diameter,
  check: (out: int, n: int, edges: int[][]) => out === Math.max(...dists(n, edges).flat()),
};

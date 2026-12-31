import { $, Cells, Graph, eq, fill, lists, type Card, type int } from "../kit.ts";

function countShortest(n: int, edges: int[][]): int[] {
  const next = lists(n);
  for (const [a, b] of edges) {
    next[a].push(b);
    next[b].push(a);
  }
  const dist = fill(n, -1), ways = fill(n, 0), queue: int[] = [0];
  dist[0] = 0;
  ways[0] = 1;
  const $done: int[] = [];
  while (queue.length > 0) {
    const v = queue.shift()!;
    const $hit: int[] = [];
    for (const to of next[v]) {
      if (dist[to] < 0) {
        dist[to] = dist[v] + 1;
        queue.push(to);
      }
      if (dist[to] === dist[v] + 1) {
        ways[to] += ways[v];
        $hit.push(to);
      }
    }
    $done.push(v);
    $(`点 ${v}(${ways[v]} 通り)から、1 つ先の点へ通り数を足した。`, Graph("グラフ", n, edges, { d: $done, s: $hit, c: v }, { c: edges.map((e, i) => (e.includes(v) && $hit.some((q) => e.includes(q)) ? i : -1)) }, { sub: ways.map((w, i) => (dist[i] < 0 ? "" : `${w}通り`)) }), Cells("距離", dist.map((d) => (d < 0 ? null : d)), { c: v }), Cells("通り数", ways, { s: $hit, c: v }));
  }
  return ways;
}

export const card: Card = {
  id: "shortest-path-counting",
  name: "最短路の数え上げ",
  category: "グラフ",
  sub: "最短路",
  cost: "O(V + E)",
  summary: "最短の道のりが何通りあるかを、距離と一緒に数える。",
  about: [
    "距離だけでなく「何通りあるか」を知りたいことがある。点ごとに「最短で来る方法の数」を持ち、同じ距離で届く道が来たら足し、もっと短い道が見つかったら置きかえる。媒介中心性の計算でも、この数え方を使う。",
  ],
  steps: [
    "始点を距離 0・1 通りとする",
    "幅優先探索で、初めて届いた点には、いまの点の通り数を写す",
    "同じ距離でもう一度届いたら、通り数を足す",
  ],
  traits: [
    "計算量: ふつうの幅優先探索と同じ",
    "重みつき: ダイクストラ法でも同じ規則で数えられる(重み 0 があると注意)",
    "注意: 通り数はすぐに大きくなるので、余りを取ることが多い",
  ],
  legend: { c: "いまの点", s: "通り数が変わった", d: "済んだ点" },
  input: () => [8, [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 5], [3, 6], [5, 7], [6, 7]]],
  main: countShortest,
  check: (out: int[]) => eq(out, [1, 1, 1, 2, 1, 3, 2, 5]),
};

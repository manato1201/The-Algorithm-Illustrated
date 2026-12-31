import { $, Cells, Graph, INF, eq, f, fill, type Card, type int } from "../kit.ts";

function dagShortest(n: int, edges: int[][]): int[] {
  const before = fill(n, 0), dist = fill(n, INF);
  for (const e of edges) before[e[1]]++;
  dist[0] = 0;
  const ready: int[] = [0];
  const $done: int[] = [];
  while (ready.length > 0) {
    const v = ready.pop()!;
    const $hit: int[] = [];
    for (const [a, b, w] of edges) {
      if (a !== v) continue;
      if (dist[v] + w < dist[b]) {
        dist[b] = dist[v] + w;
        $hit.push(b);
      }
      before[b]--;
      if (before[b] === 0) ready.push(b);
    }
    $done.push(v);
    $(`点 ${v} には、もう入ってくる辺がない。距離 ${dist[v]} で確定し、先へ伝える。`, Graph("グラフ", n, edges, { d: $done, s: $hit, c: v }, { c: edges.map((e, i) => (e[0] === v ? i : -1)) }, { dir: true, sub: dist.map((x) => f(x)) }), Cells("残りの入る辺の数", before, { p: ready }));
  }
  return dist;
}

export const card: Card = {
  id: "dag-shortest-path",
  name: "DAG の最短路",
  category: "グラフ",
  sub: "最短路",
  cost: "O(V + E)",
  summary: "輪のない有向グラフなら、トポロジカル順に 1 回なぞるだけで最短路が求まる。",
  about: [
    "輪がなければ、「前の点がすべて決まってから次へ」と進む順番が必ずある。その順に見れば、どの辺も 1 回使うだけでよく、負の重みがあってもかまわない。動的計画法の多くは、この計算を別の言葉で書いたもの。",
  ],
  steps: [
    "入ってくる辺の数を数え、0 の点から順に取り出す(トポロジカル順)",
    "取り出した点から出る辺で、先の距離を更新する",
    "最後の点まで 1 回なぞれば終わり",
  ],
  traits: [
    "計算量: O(V + E)。ダイクストラ法より速い",
    "負の重み: 使ってよい。最長路も、符号を変えるだけで求まる",
    "条件: 輪があると使えない",
  ],
  legend: { c: "いまの点", s: "距離が変わった", d: "確定した" },
  input: () => [6, [[0, 1, 3], [0, 2, 6], [1, 2, -2], [1, 3, 5], [2, 3, 2], [2, 4, 4], [3, 5, 1], [4, 5, -3]]],
  main: dagShortest,
  check: (out: int[]) => eq(out, [0, 3, 1, 3, 5, 2]),
};

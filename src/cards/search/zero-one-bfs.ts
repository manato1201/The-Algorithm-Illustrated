import { $, Cells, Graph, INF, dists, eq, f, fill, lists, range, type Card, type int } from "../kit.ts";

function zeroOneBfs(n: int, edges: int[][]): int[] {
  const next = lists(n);
  for (let i = 0; i < edges.length; i++) {
    next[edges[i][0]].push(i);
    next[edges[i][1]].push(i);
  }
  const dist = fill(n, INF), done = fill(n, 0);
  dist[0] = 0;
  // 前に入れるための山と、後ろに入れるための列
  let front: int[] = [0], back: int[] = [];
  let level = 0;
  while (front.length + back.length > 0) {
    if (front.length === 0) {
      front = back;
      back = [];
      level++;
    }
    const v = front.pop()!;
    if (done[v] === 1) continue;
    done[v] = 1;
    const $hit: int[] = [];
    for (const i of next[v]) {
      const to = edges[i][0] === v ? edges[i][1] : edges[i][0], w = edges[i][2];
      if (dist[v] + w < dist[to]) {
        dist[to] = dist[v] + w;
        $hit.push(to);
        if (w === 0) front.push(to);
        else back.push(to);
      }
    }
    $(`距離 ${level} の点 ${v} を取り出した。${$hit.length ? `点 ${$hit.join("・")} の距離が縮んだ` : "縮む点はない"}。`, Graph("グラフ(数字は重み)", n, edges, { d: range(n).filter((k) => done[k] === 1), s: $hit, c: v }, { c: next[v] }, { sub: dist.map((d) => f(d)) }), Cells("前(距離はそのまま)", [...front].reverse()), Cells("後ろ(距離 +1)", back));
  }
  return dist;
}

export const card: Card = {
  id: "zero-one-bfs",
  name: "0-1 BFS",
  category: "探索",
  sub: "グラフ・経路探索",
  cost: "O(V + E)",
  summary: "辺の重みが 0 か 1 だけのとき、両端から入れるキューで最短路を求める。",
  about: [
    "重みつきの最短路にはダイクストラ法と優先度つきキューが要る。重みが 0 と 1 だけなら、キューの中の距離は必ず「いまの距離」か「それ+1」しかない。0 の辺は前へ、1 の辺は後ろへ入れるだけで順番が保たれる。",
  ],
  steps: [
    "始点の距離を 0 にして、キューに入れる",
    "前から取り出し、つながる先の距離が短くなるかを見る",
    "重み 0 の辺なら前へ、重み 1 の辺なら後ろへ入れる",
  ],
  traits: [
    "計算量: O(V + E)。ヒープの log が消える",
    "例: 壁を 1 枚壊すごとに 1 かかる迷路、向きを変えると 1 かかる移動",
    "一般化: 重みが 0〜k なら、ダイヤルのバケツ法になる",
  ],
  legend: { c: "取り出した点", s: "距離が縮んだ", d: "確定した" },
  input: () => [6, [[0, 1, 0], [0, 2, 1], [1, 2, 0], [1, 3, 1], [2, 4, 1], [3, 4, 0], [3, 5, 1], [4, 5, 0]]],
  main: zeroOneBfs,
  check: (out: int[], n: int, edges: int[][]) => eq(out, dists(n, edges)[0]),
};

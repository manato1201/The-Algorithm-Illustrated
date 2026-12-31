import { $, Cells, Graph, dists, eq, fill, lists, range, type Card, type int, type Pt } from "../kit.ts";

function parallelBfs(n: int, edges: int[][]): int[] {
  const near = lists(n), dist = fill(n, -1);
  for (const [u, v] of edges) {
    near[u].push(v);
    near[v].push(u);
  }
  let front = [0], look = 0;
  dist[0] = 0;
  const $xy: Pt[] = [[0.03, 0.5], [0.2, 0.25], [0.2, 0.75], [0.42, 0.05], [0.42, 0.25], [0.42, 0.5], [0.42, 0.72], [0.42, 0.95], [0.66, 0.05], [0.66, 0.32], [0.66, 0.62], [0.66, 0.95], [0.92, 0.2], [0.92, 0.8]], $see = (say: string, next: number[]) => $(say, Graph("つながり", n, edges.map(([u, v]) => [u, v] as [number, number]), { c: front, p: next, d: range(n).filter((v) => dist[v] >= 0 && !front.includes(v) && !next.includes(v)) }, {}, { xy: $xy }), Cells("距離", dist.map((v) => (v < 0 ? "" : v)), { p: next }), { 調べた辺: look });
  $see("0 番から始める。", []);
  while (front.length > 0) {
    const next: int[] = [];
    let edgesOut = 0, rest = 0;
    for (const u of front) edgesOut += near[u].length;
    for (let v = 0; v < n; v++) {
      if (dist[v] < 0) rest += near[v].length;
    }
    const deep = dist[front[0]] + 1;
    if (edgesOut <= rest) {
      for (const u of front) {
        for (const v of near[u]) {
          look++;
          if (dist[v] < 0) {
            dist[v] = deep;
            next.push(v);
          }
        }
      }
    } else {
      for (let v = 0; v < n; v++) {
        if (dist[v] >= 0) continue;
        for (const u of near[v]) {
          look++;
          if (dist[u] === deep - 1) {
            dist[v] = deep;
            next.push(v);
            break;
          }
        }
      }
    }
    $see(next.length === 0 ? "新しい点はない。全部に届いた。" : edgesOut <= rest ? `最前線の ${front.length} 個を手分けして広げる。${next.length} 個に届いた。` : `最前線の辺 ${edgesOut} 本の方が多い。まだの点の側から親を探す。${next.length} 個に届いた。`, next);
    front = next;
  }
  return dist;
}

export const card: Card = {
  id: "parallel-breadth-first-search",
  name: "並列の幅優先探索",
  category: "並行処理・並列アルゴリズム",
  sub: "並列計算パターン",
  cost: "段の数だけの同期",
  summary: "同じ距離の点の集まり(最前線)を手分けして広げ、1 段ごとにそろえる。最前線が大きいときは、逆向きに探す。",
  about: [
    "人のつながりのような巨大な図では、ほんの数段で全体に届く。だから 1 段の中を手分けすれば、とても速くなる。2012 年、ビーマーたちは、最前線が大きくなったら「まだの点から、親になれる点を探す」逆向きに切り替えると、調べる辺が何分の 1 にも減ることを示した。",
  ],
  steps: [
    "最前線の点を手分けして、となりを調べる",
    "まだの点に印を付け、次の最前線に入れる",
    "最前線の辺が多くなったら、まだの点の側から親を探す",
    "最前線が空になったら終わり",
  ],
  traits: [
    "逆向きがよい理由: 親が 1 つ見つかれば、残りの辺を見なくてよい",
  ],
  legend: { c: "いまの最前線", p: "次の最前線", d: "届いた点" },
  input: () => [14, [[0, 1], [0, 2], [1, 3], [1, 4], [1, 5], [2, 5], [2, 6], [2, 7], [3, 4], [3, 8], [4, 9], [5, 9], [5, 10], [6, 10], [6, 7], [7, 11], [8, 12], [9, 12], [10, 13], [9, 10], [11, 13]]],
  main: parallelBfs,
  check: (out: int[], _n: int, edges: int[][]) => eq(out, dists(14, edges.map(([u, v]) => [u, v, 1]))[0]),
};

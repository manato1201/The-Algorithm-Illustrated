import { $, Graph, INF, fill, range, type Card, type int, type Marks } from "../kit.ts";

function findPath(n: int, edges: int[][], left: int[], s: int, t: int, delta: int): int[] {
  // 辺 i の逆向きは i + 辺の数
  const m = edges.length, via = fill(n, -1), queue: int[] = [s], seen = fill(n, 0);
  seen[s] = 1;
  while (queue.length > 0) {
    const v = queue.shift()!;
    for (let i = 0; i < 2 * m; i++) {
      const a = i < m ? edges[i][0] : edges[i - m][1], b = i < m ? edges[i][1] : edges[i - m][0];
      if (a === v && seen[b] === 0 && left[i] >= delta) {
        seen[b] = 1;
        via[b] = i;
        queue.push(b);
      }
    }
  }
  const path: int[] = [];
  if (seen[t] === 0) return path;
  let at = t;
  while (at !== s) {
    path.push(via[at]);
    at = via[at] < m ? edges[via[at]][0] : edges[via[at] - m][1];
  }
  return path;
}
function maxFlowScaling(n: int, edges: int[][], s: int, t: int): int {
  const m = edges.length, left = fill(2 * m, 0);
  let top = 0, total = 0, delta = 1;
  for (let i = 0; i < m; i++) {
    left[i] = edges[i][2];
    top = Math.max(top, edges[i][2]);
  }
  while (2 * delta <= top) delta *= 2;
  const $see = (marks?: Marks) => Graph("流した量 / 容量", n, edges.map(([a, b, c], i) => [a, b, `${left[i + m]}/${c}`]), { p: [s, t] }, marks, { dir: true });
  while (delta >= 1) {
    $(`残りが ${delta} 以上の辺だけを使う段。`, $see({ d: range(m).filter((i) => left[i] >= delta) }), { Δ: delta });
    while (true) {
      const path = findPath(n, edges, left, s, t, delta);
      if (path.length === 0) break;
      let room = INF;
      for (const i of path) room = Math.min(room, left[i]);
      for (const i of path) {
        left[i] -= room;
        left[i < m ? i + m : i - m] += room;
      }
      total += room;
      $(`太さ ${room} の道が見つかったので流した。`, $see({ c: path.map((i) => i % m) }), { 流れの合計: total });
    }
    delta = Math.floor(delta / 2);
  }
  return total;
}

export const card: Card = {
  id: "capacity-scaling-max-flow",
  name: "容量スケーリング",
  category: "グラフ",
  sub: "最大流・マッチング",
  cost: "O(E² log C)",
  summary: "太い道から先に使い、だんだん細い道へ移っていく最大流。",
  about: [
    "フォード・ファルカーソン法は、細い道ばかり選ぶと、容量の大きさに比例した回数がかかる。「残りが Δ 以上の辺だけ」を使って流し、なくなったら Δ を半分にすれば、回数は容量の桁の数で収まる。",
  ],
  steps: [
    "最大の容量以下の、最も大きい 2 のべき乗を Δ とする",
    "残りが Δ 以上の辺だけを通る道を探し、流す",
    "道がなくなったら Δ を半分にする",
    "Δ が 1 の段まで終われば、最大流になっている",
  ],
  traits: [
    "計算量: 1 段に多くても 2E 回ほど。段は log C",
    "考え方: 粗い近似から細かくしていく「スケーリング」の代表",
    "向く場面: 容量の差が大きいグラフ",
  ],
  legend: { c: "使う道", d: "行き止まりでない残り" },
  input: () => [6, [[0, 1, 10], [0, 2, 9], [1, 3, 4], [1, 4, 8], [2, 4, 9], [4, 3, 6], [3, 5, 10], [4, 5, 7]], 0, 5],
  main: maxFlowScaling,
  check: (out: int) => out === 17,
};

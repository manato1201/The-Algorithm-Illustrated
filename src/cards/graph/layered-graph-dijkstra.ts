import { $, Graph, INF, Table, dists, grid, range, type Card, type int } from "../kit.ts";

function freePass(n: int, edges: int[][], k: int): int {
  const dist = grid(k + 1, n, INF), done = grid(k + 1, n, 0);
  dist[0][0] = 0;
  const $marks = (q: number) => dist.flatMap((v, i) => v.map((_, j) => [i, j])).filter(([i, j]) => done[i][j] === q);
  while (true) {
    let row = -1, v = -1;
    for (let i = 0; i <= k; i++) {
      for (let j = 0; j < n; j++) {
        if (done[i][j] === 0 && dist[i][j] < INF && (v < 0 || dist[i][j] < dist[row][v])) {
          row = i;
          v = j;
        }
      }
    }
    if (v < 0) break;
    done[row][v] = 1;
    for (const [a, b, w] of edges) {
      if (a !== v && b !== v) continue;
      const to = a === v ? b : a;
      dist[row][to] = Math.min(dist[row][to], dist[row][v] + w);
      // 券を使うと、重み 0 で次の層へ移る
      if (row < k) dist[row + 1][to] = Math.min(dist[row + 1][to], dist[row][v]);
    }
    $(`券を ${row} 枚使って点 ${v} にいる状態(距離 ${dist[row][v]})を確定した。`, Graph("グラフ", n, edges, { c: v }, { c: edges.map((e, i) => (e[0] === v || e[1] === v ? i : -1)) }), Table("状態ごとの距離", dist, { d: $marks(1), c: [[row, v]] }, dist.map((_, i) => `券${i}枚`), range(n).map((i) => `点${i}`)));
  }
  let best = INF;
  for (let i = 0; i <= k; i++) best = Math.min(best, dist[i][n - 1]);
  $(`終点の列の最小 ${best} が答え。`, Table("状態ごとの距離", dist, { s: range(k + 1).filter((i) => dist[i][n - 1] === best).map((i) => [i, n - 1]) }, dist.map((_, i) => `券${i}枚`), range(n).map((i) => `点${i}`)));
  return best;
}

export const card: Card = {
  id: "layered-graph-dijkstra",
  name: "層に分けた最短路",
  category: "グラフ",
  sub: "最短路",
  cost: "O(k·E log V)",
  summary: "「無料券を k 枚まで使える」のような条件を、グラフを層に複製して解く。",
  about: [
    "割引券、乗り換えの回数、燃料の残り。こうした条件があると、同じ点でも状態によって先が変わる。「点と状態の組」を新しい点と見れば、条件は消えて、ふつうの最短路になる。",
  ],
  steps: [
    "点を(場所, 使った枚数)の組にふやす",
    "ふつうの移動は同じ層の中、券を使う移動は重み 0 で次の層へ",
    "ふつうのダイクストラ法を行う",
    "終点の、どの層でもいちばん短いものが答え",
  ],
  traits: [
    "計算量: 点も辺も (k+1) 倍になる",
    "使いどころ: 残りの体力、持っている鍵の集合、曜日や時刻",
    "考え方: 条件を「状態」に入れれば、いつもの方法が使える",
  ],
  legend: { c: "取り出した状態", d: "確定した状態", s: "答え" },
  input: () => [5, [[0, 1, 4], [0, 2, 9], [1, 2, 3], [1, 3, 8], [2, 3, 2], [2, 4, 10], [3, 4, 6]], 1],
  main: freePass,
  check: (out: int, n: int, edges: int[][]) => out === Math.min(...edges.map((_, i) => dists(n, edges.map((e, j) => (i === j ? [e[0], e[1], 0] : e)))[0][n - 1])),
};

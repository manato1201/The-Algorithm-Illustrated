import { $, Graph, INF, dists, eq, f, fill, range, type Card, type int } from "../kit.ts";

function deltaStepping(n: int, edges: int[][], delta: int): int[] {
  const dist = fill(n, INF), settled = fill(n, 0);
  dist[0] = 0;
  let b = 0;
  while (true) {
    // まだ済んでいない点の、いちばん小さいバケツ
    b = INF;
    for (let v = 0; v < n; v++) {
      if (settled[v] === 0 && dist[v] < INF) b = Math.min(b, Math.floor(dist[v] / delta));
    }
    if (b === INF) break;
    let again = true;
    while (again) {
      again = false;
      const group: int[] = [];
      for (let v = 0; v < n; v++) {
        if (settled[v] === 0 && dist[v] < (b + 1) * delta) group.push(v);
      }
      const $hit: int[] = [];
      for (const [u, v, w] of edges) {
        if (w <= delta && group.includes(u) && dist[u] + w < dist[v]) {
          dist[v] = dist[u] + w;
          $hit.push(v);
          if (dist[v] < (b + 1) * delta) again = true;
        }
      }
      $(`バケツ ${b}(距離 ${b * delta} 以上 ${(b + 1) * delta} 未満)の点を、軽い辺で同時に広げた。`, Graph("グラフ", n, edges, { d: range(n).filter((v) => settled[v] === 1), c: group, s: $hit }, { c: edges.map((e, i) => (e[2] <= delta && group.includes(e[0]) ? i : -1)) }, { dir: true, sub: dist.map((x) => f(x)) }), { バケツ: b });
    }
    const last: int[] = [];
    for (let v = 0; v < n; v++) {
      if (settled[v] === 0 && dist[v] < (b + 1) * delta) last.push(v);
    }
    for (const [u, v, w] of edges) {
      if (w > delta && last.includes(u)) dist[v] = Math.min(dist[v], dist[u] + w);
    }
    for (const v of last) settled[v] = 1;
    $(`バケツ ${b} はもう変わらない。重い辺で 1 回だけ広げた。`, Graph("グラフ", n, edges, { d: range(n).filter((v) => settled[v] === 1) }, { s: edges.map((e, i) => (e[2] > delta && last.includes(e[0]) ? i : -1)) }, { dir: true, sub: dist.map((x) => f(x)) }));
  }
  return dist;
}

export const card: Card = {
  id: "delta-stepping",
  name: "デルタステッピング",
  category: "グラフ",
  sub: "最短路",
  cost: "並列向き(逐次で O(V + E) ほど)",
  summary: "距離を幅 Δ の区間に分け、同じ区間の点をまとめて広げる並列の最短路。",
  about: [
    "ダイクストラ法は、点を 1 つずつ確定するので並列にしにくい。距離が近い点は一緒に処理しても、少しのやり直しで済む。幅 Δ の区間ごとに、軽い辺は繰り返し、重い辺は最後に 1 回だけ使う。GPU や大規模グラフの最短路の標準。",
  ],
  steps: [
    "距離を Δ で割った番号のバケツに、点を入れる",
    "いちばん小さいバケツの点を全部まとめて取り出す",
    "重み Δ 以下の辺で広げる。同じバケツに戻ってきたら、もう一度行う",
    "バケツが空になったら、重い辺で 1 回だけ広げる",
  ],
  traits: [
    "Δ の選び方: 小さいとダイクストラ法に、大きいとベルマン・フォード法に近づく",
    "並列にできる所: 1 つのバケツの点は、同時に広げてよい",
    "発表: 2003 年、Meyer と Sanders",
  ],
  legend: { c: "まとめて広げた点", s: "距離が縮んだ", d: "済んだバケツの点" },
  input: () => [7, [[0, 1, 1], [0, 2, 2], [1, 3, 6], [2, 1, 1], [2, 4, 3], [3, 5, 2], [4, 3, 1], [4, 6, 7], [5, 6, 2]], 3],
  main: deltaStepping,
  check: (out: int[], n: int, edges: int[][]) => eq(out, dists(n, edges, true)[0]),
};

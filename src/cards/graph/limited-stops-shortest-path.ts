import { $, Graph, INF, Table, fill, range, type Card, type int, type Pt } from "../kit.ts";

function limitedStops(n: int, edges: int[][], s: int, goal: int, k: int): int {
  let cost = fill(n, INF);
  cost[s] = 0;
  const $xy: Pt[] = [[0.05, 0.5], [0.25, 0.15], [0.5, 0.05], [0.72, 0.4], [0.35, 0.9], [0.5, 0.45], [0.95, 0.6]], $h: (string | number)[][] = [cost.map((v) => (v >= INF ? "" : v))], $see = (say: string, c: number[], e: number[]) => $(say, Graph("路線と値段", n, edges.map(([u, v, w]) => [u, v, w] as [number, number, number]), { c, d: range(n).filter((v) => cost[v] < INF && !c.includes(v)) }, { p: e }, { dir: true, xy: $xy }), Table("使った本数ごとの、いちばん安い値段", $h, { c: c.map((v) => [$h.length - 1, v]) }, range($h.length).map((i) => `${i} 本まで`), range(n).map((v) => `${v} 番`)));
  $see("0 番から出発する。", [s], []);
  for (let t = 0; t <= k; t++) {
    const next = [...cost];
    const $c: number[] = [], $e: number[] = [];
    for (let i = 0; i < edges.length; i++) {
      const u = edges[i][0], v = edges[i][1], w = edges[i][2];
      if (cost[u] < INF && cost[u] + w < next[v]) {
        next[v] = cost[u] + w;
        const $a = $c.push(v), $b = $e.push(i);
      }
    }
    cost = next;
    const $a = $h.push(cost.map((v) => (v >= INF ? "" : v)));
    $see(`${t + 1} 本まで使ってよいとき。点 ${[...new Set($c)].join("・")} が安くなった。`, [...new Set($c)], $e);
  }
  $see(`乗り換え ${k} 回までなら ${cost[goal]}。限りがなければ 0→1→2→3→6 の 8 だが、乗り換えが 3 回要る。`, [goal], [0, 1, 2, 3]);
  return cost[goal];
}

export const card: Card = {
  id: "limited-stops-shortest-path",
  name: "乗り換えの回数に限りがある最短路",
  category: "グラフ",
  sub: "最短路",
  cost: "O(回数 × 辺)",
  summary: "k 回までの乗り換えで行ける最も安い道を、「1 本多く使えたら」を回数の分だけくり返して求める。",
  about: [
    "ダイクストラ法は、いちばん安い道だけを覚えるので、「高いけれど乗り換えの少ない道」を捨ててしまう。ベルマン・フォード法の 1 周は、ちょうど「辺を 1 本多く使ってよい」という意味になる。だから周の数を決めて止めれば、回数の限りがそのまま入る。",
  ],
  steps: [
    "前の周の値段を写しておく",
    "辺ごとに、前の周の値段 + 辺 で安くなるなら直す",
    "k + 1 周で止める",
    "ゴールの値段が答え",
  ],
  traits: [
    "写す理由: 同じ周の中で 2 本続けて使ってしまうのを防ぐ",
  ],
  legend: { c: "この周で直した点", p: "使った辺", d: "安い値段の分かった点" },
  input: () => [7, [[0, 1, 2], [1, 2, 2], [2, 3, 2], [3, 6, 2], [0, 4, 5], [4, 6, 9], [1, 5, 4], [5, 6, 5], [4, 3, 3]], 0, 6, 2],
  main: limitedStops,
  check: (out: int) => out === 10,
};

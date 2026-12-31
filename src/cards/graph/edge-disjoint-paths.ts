import { $, Cells, Graph, fill, range, type Card, type int } from "../kit.ts";

function disjointPaths(n: int, edges: int[][]): int {
  const to: int[][] = [];
  for (const [a, b] of edges) to.push([a, b]);
  let paths = 0;
  const $xy = [[0.05, 0.5], [0.3, 0.15], [0.35, 0.5], [0.3, 0.85], [0.68, 0.25], [0.68, 0.75], [0.95, 0.5]], $used = () => to.map((e, i) => (e[0] !== edges[i][0] ? i : -1)).filter((i) => i >= 0);
  while (true) {
    const from = fill(n, -1), queue = [0];
    from[0] = 99;
    while (queue.length > 0) {
      const v = queue.shift()!;
      for (let e = 0; e < to.length; e++) {
        if (to[e][0] !== v || from[to[e][1]] >= 0) continue;
        from[to[e][1]] = e;
        queue.push(to[e][1]);
      }
      $(`${v} から、残っている矢印で行ける所を調べる。`, Graph("残っている矢印", n, to, { c: v, p: range(n).filter((w) => from[w] >= 0 && w !== v) }, { p: $used() }, { dir: true, xy: $xy }), Cells("次に調べる点", queue), { 見つかった道: paths });
    }
    if (from[n - 1] < 0) break;
    let v = n - 1;
    const $e: number[] = [], $v = [v];
    while (v !== 0) {
      const e = from[v];
      v = to[e][0];
      to[e] = [to[e][1], to[e][0]];
      $e.push(e);
      $v.push(v);
    }
    paths++;
    $(`${paths} 本目の道は ${$v.reverse().join(" → ")}。使った矢印を逆向きにする。`, Graph("残っている矢印", n, to, { d: [0, n - 1] }, { c: $e, p: $used().filter((e) => !$e.includes(e)) }, { dir: true, xy: $xy }), Cells("次に調べる点", []), { 見つかった道: paths });
  }
  return paths;
}

export const card: Card = {
  id: "edge-disjoint-paths",
  name: "辺を共有しない道の本数",
  category: "グラフ",
  sub: "最大流・マッチング",
  cost: "O(道の本数 × 辺)",
  summary: "同じ道路を 2 度使わずに、何通りの行き方が同時に取れるかを、容量 1 の流れとして求める。",
  about: [
    "1 本の道路が止まっても行けるようにするには、別々の道が何本要るか。1927 年、メンガーは「共有しない道の最大の本数」と「切り離すのに必要な辺の最小の数」が等しいことを示した。のちに、最大流と最小カットの定理の、容量が 1 の場合だと分かった。",
  ],
  steps: [
    "残っている矢印だけを使って、行き先までの道を探す",
    "見つけたら、使った矢印を逆向きに変える",
    "道がなくなるまでくり返す。回数が答え",
  ],
  traits: [
    "逆向きの意味: 前に決めた道を、後から取り消せる",
    "点も共有したくないとき: 点を入り口と出口に分ける",
  ],
  legend: { c: "いま見つけた道", p: "もう使った矢印", d: "入り口と出口" },
  input: () => [7, [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [2, 5], [3, 5], [4, 6], [5, 6], [1, 2], [4, 5]]],
  main: disjointPaths,
  check: (out: int) => out === 2,
};

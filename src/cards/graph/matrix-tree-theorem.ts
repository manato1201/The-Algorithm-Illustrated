import { $, Graph, INF, Table, dists, f, grid, near, range, subsets, type Card, type int, type float } from "../kit.ts";

function countSpanningTrees(n: int, edges: int[][]): float {
  const lap: float[][] = grid(n, n, 0.0);
  for (const [a, b] of edges) {
    lap[a][a] += 1;
    lap[b][b] += 1;
    lap[a][b] -= 1;
    lap[b][a] -= 1;
  }
  $("次数を対角に、つながりを −1 に並べた。最後の点の行と列は使わない。", Graph("グラフ", n, edges), Table("ラプラシアン行列", lap, { p: range(n).flatMap((i) => [[i, n - 1], [n - 1, i]]), d: range(n - 1).map((i) => [i, i]) }));
  const m = n - 1;
  let det = 1.0;
  for (let k = 0; k < m; k++) {
    det *= lap[k][k];
    for (let r = k + 1; r < m; r++) {
      const q = lap[r][k] / lap[k][k];
      for (let c = k; c < m; c++) lap[r][c] -= q * lap[k][c];
    }
    $(`${k} 行を軸に、下の行を掃き出した。対角の積は ${f(det)}。`, Table("ラプラシアン行列", lap.slice(0, m).map((v) => v.slice(0, m).map((x) => f(x))), { p: range(m).map((c) => [k, c]), s: range(m).filter((r) => r > k).map((r) => [r, k]), d: range(k).map((i) => [i, i]) }), { 対角の積: det });
  }
  $(`全域木は ${f(det)} 通り。`, Table("ラプラシアン行列", lap.slice(0, m).map((v) => v.slice(0, m).map((x) => f(x))), { d: range(m).map((i) => [i, i]) }), { 全域木の数: det });
  return det;
}

export const card: Card = {
  id: "matrix-tree-theorem",
  name: "行列木定理",
  category: "グラフ",
  sub: "最小全域木",
  cost: "O(V³)",
  summary: "グラフの全域木が何通りあるかを、行列式 1 つで数える。",
  about: [
    "全域木を 1 つずつ数えると、点が増えたとたんに手に負えない。1847 年にキルヒホッフが電気回路の研究で見つけた定理では、「次数を対角に、つながりを −1 に」並べた行列から 1 行 1 列を除いた行列式が、ちょうど全域木の数になる。",
  ],
  steps: [
    "対角に各点の辺の数、つながる所に −1 を置く(ラプラシアン行列)",
    "どれか 1 つの点の行と列を取り除く",
    "掃き出し法で三角の形にして、対角を掛け合わせる",
  ],
  traits: [
    "計算量: 行列式の O(V³) だけ",
    "確かめ: n 点がすべてつながるグラフでは n の n−2 乗になる",
    "応用: ランダムな全域木の確率、回路の抵抗の計算",
  ],
  legend: { p: "軸にする行", s: "引き算した行", d: "対角" },
  input: () => [5, [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [3, 4], [2, 4]]],
  main: countSpanningTrees,
  check: (out: float, n: int, edges: int[][]) => near(out, subsets(range(edges.length)).filter((s) => s.length === n - 1 && dists(n, s.map((i) => edges[i]))[0].every((d) => d < INF)).length),
};

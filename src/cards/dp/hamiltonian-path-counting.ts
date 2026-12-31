import { $, Graph, Table, grid, perms, range, sum, type Card, type int } from "../kit.ts";

function countHamiltonian(n: int, edges: int[][], start: int): int {
  const full = (1 << n) - 1, ways = grid(1 << n, n, 0);
  ways[1 << start][start] = 1;
  const $see = () => range(1 << n).filter((m) => m & 1), $lab = $see().map((m) => m.toString(2).padStart(n, "0"));
  for (let mask = 1; mask <= full; mask++) {
    for (let v = 0; v < n; v++) {
      if (ways[mask][v] === 0) continue;
      const $hit: int[][] = [];
      for (const [a, b] of edges) {
        const to = a === v ? b : b === v ? a : -1;
        if (to < 0 || ((mask >> to) & 1) === 1) continue;
        ways[mask | (1 << to)][to] += ways[mask][v];
        $hit.push([$see().indexOf(mask | (1 << to)), to]);
      }
      if (mask !== full) $(`点 {${range(n).filter((i) => (mask >> i) & 1)}} を通って、いま点 ${v}。${ways[mask][v]} 通りを次へ足す。`, Graph("グラフ", n, edges, { d: range(n).filter((i) => (mask >> i) & 1), c: v }), Table("通り数(行: 通った集まり、列: いまの点)", $see().map((m) => ways[m]), { c: [[$see().indexOf(mask), v]], s: $hit }, $lab, range(n)));
    }
  }
  $(`全部通った行を足すと ${sum(ways[full])} 本。`, Table("通り数(行: 通った集まり、列: いまの点)", $see().map((m) => ways[m]), { d: range(n).map((v) => [$see().length - 1, v]) }, $lab, range(n)));
  return sum(ways[full]);
}

export const card: Card = {
  id: "hamiltonian-path-counting",
  name: "ハミルトン路の数え上げ",
  category: "動的計画法",
  sub: "ナップサック・組合せ最適化",
  cost: "O(n² × 2ⁿ)",
  summary: "全部の点を 1 回ずつ通る道が何本あるかを、ビット DP で数える。",
  about: [
    "「通った点の集まり」と「いまいる点」の 2 つが分かれば、これからの道の数は決まる。どの順番で来たかは関係ない。巡回セールスマンの問題と同じ状態で、最小を取る代わりに足し算をする。",
  ],
  steps: [
    "状態は(通った点の集まり, いまいる点)",
    "始点だけを通った状態を 1 通りとする",
    "まだ通っていない隣へ進み、通り数を足す",
    "全部通った状態の通り数を合計する",
  ],
  traits: [
    "計算量: n² × 2ⁿ。20 点ほどまで",
    "関係: 「最小」を取れば巡回セールスマン、「あるかどうか」なら真偽値",
    "難しさ: あるかどうかを決めるだけでも NP 完全",
  ],
  legend: { c: "いまの状態", s: "足した先", d: "全部通った" },
  input: () => [4, [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3]], 0],
  main: countHamiltonian,
  check: (out: int, n: int, edges: int[][], start: int) => out === perms(range(n)).filter((p) => p[0] === start && p.every((v, i) => i === 0 || edges.some((e) => e.includes(v) && e.includes(p[i - 1])))).length,
};

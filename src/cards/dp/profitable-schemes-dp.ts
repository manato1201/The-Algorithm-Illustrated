import { $, Table, grid, range, subsets, type Card, type int } from "../kit.ts";

function schemes(people: int, goal: int, jobs: int[][]): int {
  const ways = grid(people + 1, goal + 1, 0);
  ways[0][0] = 1;
  $("何も選ばないのが 1 通り。", Table("選び方の数(行: 人数、列: 利益)", ways, { d: [[0, 0]] }, range(people + 1), range(goal + 1).map((i) => (i === goal ? `${i}以上` : i))));
  for (const [need, gain] of jobs) {
    const $up: int[][] = [];
    for (let p = people; p >= need; p--) {
      for (let g = goal; g >= 0; g--) {
        const to = Math.min(goal, g + gain);
        ways[p][to] += ways[p - need][g];
        if (ways[p - need][g]) $up.push([p, to]);
      }
    }
    $(`${need} 人で利益 ${gain} の仕事を選ぶ場合を足した。`, Table("選び方の数(行: 人数、列: 利益)", ways, { s: $up }, range(people + 1), range(goal + 1).map((i) => (i === goal ? `${i}以上` : i))));
  }
  let total = 0;
  for (let p = 0; p <= people; p++) total += ways[p][goal];
  $(`利益 ${goal} 以上の列を足すと ${total} 通り。`, Table("選び方の数(行: 人数、列: 利益)", ways, { d: range(people + 1).map((p) => [p, goal]) }, range(people + 1), range(goal + 1).map((i) => (i === goal ? `${i}以上` : i))));
  return total;
}

export const card: Card = {
  id: "profitable-schemes-dp",
  name: "人数と利益の組み合わせ",
  category: "動的計画法",
  sub: "ナップサック・組合せ最適化",
  cost: "O(仕事 × 人数 × 利益)",
  summary: "使える人数の中で、利益が目標以上になる仕事の選び方の数を数える。",
  about: [
    "「目標以上」という条件は、そのまま軸にすると利益が際限なく大きくなる。目標を超えた分は「目標ちょうど」と同じ扱いにしてまとめれば、軸の長さを目標までに抑えられる。上限で切りそろえる工夫。",
  ],
  steps: [
    "表[人数][利益] を、その選び方の数とする",
    "仕事ごとに、大きい方から「選んだ場合」を足す",
    "利益が目標を超えたら、目標のマスに足し込む",
  ],
  traits: [
    "計算量: 仕事の数 × 人数 × 目標の利益",
    "考え方: 区別しなくてよい状態を 1 つにまとめる",
    "余り: 数が大きくなるので、ふつうは余りを取る",
  ],
  legend: { s: "足したマス", d: "答えのマス" },
  input: () => [5, 3, [[2, 1], [2, 2], [3, 3], [1, 1]]],
  main: schemes,
  check: (out: int, people: int, goal: int, jobs: int[][]) => out === subsets(jobs).filter((s) => s.reduce((t, x) => t + x[0], 0) <= people && s.reduce((t, x) => t + x[1], 0) >= goal).length,
};

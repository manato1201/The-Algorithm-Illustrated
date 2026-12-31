import { $, Table, grid, range, type Card, type int } from "../kit.ts";

function stirling(n: int, k: int): int {
  const s = grid(n + 1, k + 1, 0);
  s[0][0] = 1;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= Math.min(i, k); j++) {
      s[i][j] = s[i - 1][j - 1] + j * s[i - 1][j];
      $(`${i} 人を ${j} 組に分ける。新しい組 ${s[i - 1][j - 1]} 通り + ${j} 組のどれかに入る ${j} × ${s[i - 1][j]} 通り = ${s[i][j]}。`, Table("分け方の数(行 = 人数、列 = 組の数)", s, { [i === n && j === k ? "d" : "c"]: [[i, j]], p: [[i - 1, j - 1], [i - 1, j]] }, range(n + 1).map((v) => `${v} 人`), range(k + 1).map((v) => `${v} 組`)));
    }
  }
  return s[n][k];
}

export const card: Card = {
  id: "stirling-numbers-second-kind",
  name: "組分けの数(第 2 種スターリング数)",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n × k)",
  summary: "n 人を、名前のない k 個の組に分ける方法が何通りあるかを、「最後の 1 人が新しい組を作るか、どこかに入るか」で数える。",
  about: [
    "1730 年、スターリングは、べき乗を階段状のかけ算に書き直すときの係数としてこの数を見つけた。後になって、それが「組分けの数」そのものだと分かった。組に名前がないので、同じ分け方を何度も数えないように考えるのが難しいが、最後の 1 人に注目すると一気に整理できる。",
  ],
  steps: [
    "n 人目が 1 人で新しい組を作る: 表[n−1][k−1] 通り",
    "n 人目が、いまある k 組のどれかに入る: k × 表[n−1][k] 通り",
    "両方を足す",
  ],
  traits: [
    "横の合計: 組の数を決めない分け方の数(ベル数)",
    "名前のある組なら: k! を掛ける",
  ],
  legend: { c: "いま計算した所", p: "使った 2 か所", d: "答え" },
  input: () => [6, 3],
  main: stirling,
  check: (out: int) => out === 90,
};

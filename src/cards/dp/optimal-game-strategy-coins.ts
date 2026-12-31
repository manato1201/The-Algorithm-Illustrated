import { $, Cells, Table, grid, range, sum, type Card, type int, type CellMarks } from "../kit.ts";

function bestTake(coins: int[]): int {
  const n = coins.length, gap = grid(n, n, 0);
  const $on = grid(n, n, 0), $see = (say: string, i: number, j: number, m: CellMarks) => $(say, Cells("コイン", coins, { c: range(j - i + 1).map((k) => i + k) }), Table("差の表(縦 = 左はし、横 = 右はし)", gap.map((r, y) => r.map((v, x) => ($on[y][x] ? v : ""))), m, range(n).map(String), range(n).map(String)));
  let all = 0;
  for (let i = 0; i < n; i++) {
    gap[i][i] = coins[i];
    all += coins[i];
    const $a = $on[i].splice(i, 1, 1);
  }
  $see("1 枚だけなら、それを取る。", 0, 0, { c: range(n).map((k) => [k, k]) });
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i + len <= n; i++) {
      const j = i + len - 1, l = coins[i] - gap[i + 1][j], r = coins[j] - gap[i][j - 1];
      gap[i][j] = Math.max(l, r);
      const $a = $on[i].splice(j, 1, 1);
      $see(`${i}〜${j}。左の ${coins[i]} を取ると差は ${l}、右の ${coins[j]} なら ${r}。${l >= r ? "左" : "右"}を取る。`, i, j, { c: [[i, j]], p: [[i + 1, j], [i, j - 1]] });
    }
  }
  const out = Math.floor((all + gap[0][n - 1]) / 2);
  $see(`差は ${gap[0][n - 1]}。先手の取り分は (${all} + ${gap[0][n - 1]}) ÷ 2 = ${out}。`, 0, n - 1, { d: [[0, n - 1]] });
  return out;
}

export const card: Card = {
  id: "optimal-game-strategy-coins",
  name: "両はしから取るゲーム",
  category: "動的計画法",
  sub: "区間分割DP",
  cost: "O(n²)",
  summary: "並んだコインを 2 人が両はしから交代で取るとき、相手も最善を尽くすとして、先手が取れる最大の合計を区間ごとに求める。",
  about: [
    "大きい方を取るだけでは負けることがある。取った後に、相手がもっと大きい物を取れるようになるからだ。「残った並びで、手番の人がどれだけ多く取れるか」を短い並びから順に表に入れていけば、相手の手を読み切れる。ゲームの読みと、区間の計算が重なる問題。",
  ],
  steps: [
    "差[i][j] = i〜j が残ったときの、手番の人と相手の差の最大",
    "左を取る: 値[i] − 差[i+1][j]",
    "右を取る: 値[j] − 差[i][j−1]",
    "先手の取り分 = (合計 + 差) ÷ 2",
  ],
  traits: [
    "枚数が偶数なら: 先手は、奇数番目だけか偶数番目だけを取り続けられるので負けない",
  ],
  legend: { c: "いまの区間", p: "比べた 2 つの区間", d: "答え" },
  input: () => [[5, 3, 7, 10, 2, 8]],
  main: bestTake,
  check: (out: int, coins: int[]) => out === (() => { const go = (i: number, j: number): number => (i > j ? 0 : Math.max(coins[i] - go(i + 1, j), coins[j] - go(i, j - 1))); return (sum(coins) + go(0, 5)) / 2; })(),
};

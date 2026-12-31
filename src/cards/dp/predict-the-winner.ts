import { $, Bars, Table, grid, range, type Card, type int } from "../kit.ts";

function gameMargin(a: int[]): int {
  const n = a.length, gap = grid(n, n, 0);
  for (let i = 0; i < n; i++) gap[i][i] = a[i];
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1, left = a[i] - gap[i + 1][j], right = a[j] - gap[i][j - 1];
      gap[i][j] = Math.max(left, right);
      $(`${i}〜${j}: 左を取ると ${left}、右を取ると ${right}。${left >= right ? "左" : "右"}を取る。`, Bars("数", a, { c: left >= right ? i : j, p: range(n).filter((k) => k >= i && k <= j) }), Table("手番の人の点差", gap.map((r, y) => r.map((x, z) => (z < y || z - y >= len || (z - y === len - 1 && y > i) ? null : x))), { s: [[i, j]], p: [left >= right ? [i + 1, j] : [i, j - 1]] }, range(n), range(n)));
    }
  }
  return gap[0][n - 1];
}

export const card: Card = {
  id: "predict-the-winner",
  name: "端から取る 2 人のゲーム",
  category: "動的計画法",
  sub: "区間分割DP",
  cost: "O(n²)",
  summary: "両端のどちらかから交互に数を取るとき、先手が後手に何点差を付けられるかを求める。",
  about: [
    "相手も最善を尽くすので、大きい方を取るだけでは勝てない。「自分の点 − 相手の点」という差で考えると、手番が替わるたびに符号が入れ替わるだけになり、2 人の点を別々に持たなくて済む。",
  ],
  steps: [
    "区間が 1 つなら、差はその数",
    "左を取ると「左の数 − 残りの区間の差」、右も同じ",
    "大きい方を選ぶ",
  ],
  traits: [
    "計算量: 区間の数だけの O(n²)",
    "差で持つ理由: 相手の番の差は、自分から見ると符号が逆",
    "関係: 2 人で点を取り合うゲーム(ミニマックス)の、区間の形",
  ],
  legend: { s: "求めたマス", c: "取る端", p: "使った区間" },
  input: () => [[3, 9, 1, 2, 7]],
  main: gameMargin,
  check: (out: int, a: int[]) => out === (() => { const f = (x: number[]): number => (x.length === 0 ? 0 : Math.max(x[0] - f(x.slice(1)), x[x.length - 1] - f(x.slice(0, -1)))); return f(a); })(),
};

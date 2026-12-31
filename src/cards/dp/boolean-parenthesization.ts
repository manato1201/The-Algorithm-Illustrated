import { $, Cells, Table, grid, range, str, type Card, type int } from "../kit.ts";

function countTrue(v: str, op: str): int {
  const n = v.length, yes = grid(n, n, 0), no = grid(n, n, 0);
  for (let i = 0; i < n; i++) {
    yes[i][i] = v[i] === 'T' ? 1 : 0;
    no[i][i] = 1 - yes[i][i];
  }
  const $see = (len: number, y: number) => Table("真の数 / 偽の数", yes.map((r, i) => r.map((_, j) => (j < i || j - i >= len || (j - i === len - 1 && i > y) ? null : `${yes[i][j]} / ${no[i][j]}`))), { s: [[y, y + len - 1]] }, [...v], [...v]), $expr = [...v].flatMap((c, i) => (i < op.length ? [c, op[i]] : [c]));
  $("1 文字だけの式は、そのまま真か偽。", Cells("式", $expr), $see(1, n - 1));
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;
      for (let k = i; k < j; k++) {
        const a = yes[i][k], b = no[i][k], c = yes[k + 1][j], d = no[k + 1][j];
        const all = (a + b) * (c + d);
        let t = a * c;
        if (op[k] === '|') t = all - b * d;
        if (op[k] === '^') t = a * d + b * c;
        yes[i][j] += t;
        no[i][j] += all - t;
      }
      $(`${$expr.slice(2 * i, 2 * j + 1).join(" ")} は、真が ${yes[i][j]} 通り、偽が ${no[i][j]} 通り。`, Cells("式", $expr, { c: range($expr.length).filter((x) => x >= 2 * i && x <= 2 * j) }), $see(len, i));
    }
  }
  return yes[0][n - 1];
}

export const card: Card = {
  id: "boolean-parenthesization",
  name: "真になる括弧の付け方",
  category: "動的計画法",
  sub: "区間分割DP",
  cost: "O(n³)",
  summary: "真偽の式に括弧を付けて、結果が真になる付け方の数を数える。",
  about: [
    "「最後に計算する演算子」を選ぶと、左右が独立した小さい式になる。真になる数だけでなく偽になる数も持っておかないと、「または」や「排他的または」の数が計算できない。必要な情報を両方持つのがこつ。",
  ],
  steps: [
    "区間ごとに、真になる数と偽になる数を持つ",
    "最後に計算する演算子を全部試す",
    "演算子の決まりに合わせて、左右の数を掛けて足す",
  ],
  traits: [
    "計算量: 演算子の数の 3 乗",
    "持つ情報: 片方だけでは足りない。両方持てばどの演算子でも計算できる",
    "同じ形: 数の式に括弧を付けて、最大の値を求める問題",
  ],
  legend: { s: "求めたマス", c: "いまの区間" },
  input: () => ["TFTT", "&^|"],
  main: countTrue,
  check: (out: int, v: str, op: str) => out === (() => { const f = (i: number, j: number): boolean[] => (i === j ? [v[i] === "T"] : range(j).filter((k) => k >= i).flatMap((k) => f(i, k).flatMap((x) => f(k + 1, j).map((y) => (op[k] === "&" ? x && y : op[k] === "|" ? x || y : x !== y))))); return f(0, v.length - 1).filter((x) => x).length; })(),
};

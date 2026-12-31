import { $, Cells, Table, grid, str, type Card, type int } from "../kit.ts";

function minInsertions(s: str): int {
  const n = s.length, need = grid(n, n, 0);
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i + len <= n; i++) {
      const j = i + len - 1;
      if (s[i] === s[j]) need[i][j] = len > 2 ? need[i + 1][j - 1] : 0;
      else need[i][j] = Math.min(need[i + 1][j], need[i][j - 1]) + 1;
      $(s[i] === s[j] ? `両端の ${s[i]} は対になる。内側の答え ${need[i][j]} を使う。` : `${s[i]} と ${s[j]} は違う。片方の相手を足して ${need[i][j]}。`, Cells("文字列", [...s], { c: [i, j] }), Table("足す数の最小", need.map((v, r) => v.map((x, c) => (c < r || c - r >= len || (c - r === len - 1 && r > i) ? null : x))), { s: [[i, j]], p: s[i] === s[j] ? (len > 2 ? [[i + 1, j - 1]] : []) : [[i + 1, j], [i, j - 1]] }, [...s], [...s]));
    }
  }
  return need[0][n - 1];
}

export const card: Card = {
  id: "minimum-insertions-palindrome",
  name: "回文にする最少の挿入",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n²)",
  summary: "文字を足して回文にするとき、足す数の最小を求める。",
  about: [
    "両端の文字が同じなら、その 2 文字はもう対になっているので、内側だけを考えればよい。違うなら、どちらか片方の相手を反対側に足す。短い区間から順に埋めていく、区間の動的計画法の入り口。",
  ],
  steps: [
    "長さ 1 の区間は 0 とする",
    "両端が同じなら、内側の答えをそのまま使う",
    "違うなら「左を除いた区間」「右を除いた区間」の小さい方に 1 を足す",
  ],
  traits: [
    "計算量: 区間の数だけの O(n²)",
    "関係: 文字数 − 最長の回文部分列 と等しい",
    "削除でも: 消して回文にする最少の数も、同じ値になる",
  ],
  legend: { c: "比べる区間", p: "使った答え", s: "求めた値" },
  input: () => ["google"],
  main: minInsertions,
  check: (out: int) => out === 2,
};

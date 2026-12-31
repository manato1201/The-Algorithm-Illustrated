import { $, Bars, Table, fill, range, type Card, type int } from "../kit.ts";

function maximalRectangle(a: int[][]): int {
  const n = a.length, m = a[0].length, high = fill(m, 0);
  let best = 0;
  let $r: number[][] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < m; c++) high[c] = a[r][c] === 1 ? high[c] + 1 : 0;
    $(`${r} 行目まで。上へ続く 1 の数を、棒の高さにする。`, Table("マス", a, { c: range(m).map((c) => [r, c]), d: $r.filter(([y]) => y !== r) }), Bars("棒の高さ", high, { p: range(m) }), { 最大の広さ: best });
    const stack: int[] = [];
    for (let c = 0; c <= m; c++) {
      const h = c === m ? 0 : high[c];
      while (stack.length > 0 && high[stack[stack.length - 1]] >= h) {
        const top = stack.pop()!;
        const left = stack.length > 0 ? stack[stack.length - 1] + 1 : 0;
        if (high[top] * (c - left) > best) {
          best = high[top] * (c - left);
          const $h = high[top], $l = left, $w = c - left;
          $r = range($h).flatMap((y) => range($w).map((x) => [r - y, $l + x]));
        }
      }
      stack.push(c);
    }
    $(`この行を下の辺にする長方形まで調べて、最大の広さは ${best}。`, Table("マス", a, { d: $r }), Bars("棒の高さ", high, { p: range(m) }), { 最大の広さ: best });
  }
  return best;
}

export const card: Card = {
  id: "maximal-rectangle-binary-matrix",
  name: "1 だけの最大の長方形",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(行 × 列)",
  summary: "行ごとに「上へ何個 1 が続くか」の棒グラフを作り、棒グラフの中の最大の長方形を求める方法を、行の数だけくり返す。",
  about: [
    "左上と右下を全部試すと、マスの数の 2 乗以上の手間がかかる。だが、長方形の下の辺がどの行にあるかで場合分けすると、それぞれが「棒グラフの中の最大の長方形」という、もう解き方の分かった問題になる。難しい問題を、知っている問題に直す良い例。",
  ],
  steps: [
    "行ごとに、上へ続く 1 の数を高さとして更新する(0 なら 0 に戻す)",
    "高さの列で、最大の長方形を単調な積み重ねで求める",
    "全部の行での最大が答え",
  ],
  traits: [
    "仲間: 正方形だけでよいなら、もっと短い DP で済む",
  ],
  legend: { c: "いまの行", p: "高さ", d: "いちばん大きい長方形" },
  input: () => [[[1, 0, 1, 1, 0, 1], [1, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 0, 0, 1, 0, 1]]],
  main: maximalRectangle,
  check: (out: int) => out === 12,
};

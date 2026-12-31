import { $, Bars, range, sum, type Card, type int } from "../kit.ts";

function sumOfQuotients(n: int): int {
  let i = 1, out = 0;
  const $q = range(1, n + 1).map((k) => Math.floor(n / k));
  while (i <= n) {
    const q = Math.floor(n / i), end = Math.floor(n / q);
    out += q * (end - i + 1);
    $(i === end ? `${n} ÷ ${i} = ${q}。この商は 1 つだけ。` : `${i}〜${end} は、どれも商が ${q}。${end - i + 1} 個をまとめて足す。`, Bars("n ÷ i の商", $q, { c: range(i - 1, end), d: range(i - 1) }), { 合計: out });
    i = end + 1;
  }
  return out;
}

export const card: Card = {
  id: "floor-quotient-blocks",
  name: "商でまとめる(平方分割の数え上げ)",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(√n)",
  summary: "n ÷ i の商が同じになる i をまとめて数え、n までの和を √n ほどの回数で求める。",
  about: [
    "約数の個数を 1 から n まで足すと、Σ ⌊n ÷ i⌋ になる。n が 1 兆だと 1 つずつは無理だが、商の種類は 2√n 個しかない。同じ商が続く範囲の右端は「n ÷ 商」で一瞬で分かる。1849 年のディリクレの計算にさかのぼる、整数の和の基本の手。",
  ],
  steps: [
    "いまの i で、商 q = n ÷ i を求める",
    "同じ商が続く右端は、n ÷ q",
    "商 × 個数をまとめて足し、右端の次へ飛ぶ",
  ],
  traits: [
    "計算量: 商の種類だけなので O(√n)",
    "応用: 約数の和、最大公約数の数え上げ",
  ],
  legend: { c: "まとめた範囲", d: "足し終わった範囲" },
  input: () => [30],
  main: sumOfQuotients,
  check: (out: int, n: int) => out === sum(range(1, n + 1).map((i) => Math.floor(n / i))),
};

import { $, Cells, range, type Card, type int } from "../kit.ts";

function horner(a: int[], x: int): int {
  let v = 0;
  const $v: number[] = [];
  $(`${a.map((c, i) => (a.length - 1 - i ? `(${c})x^${a.length - 1 - i}` : `(${c})`)).join(" + ")} の、x = ${x} での値。`, Cells("係数", a), Cells("途中の値", $v));
  for (const c of a) {
    v = v * x + c;
    $v.push(v);
    $(`前の値に ${x} を掛けて ${c} を足し、${v}。`, Cells("係数", a, { c: $v.length - 1, d: range($v.length - 1) }), Cells("途中の値", $v, { c: $v.length - 1 }));
  }
  return v;
}

export const card: Card = {
  id: "horner-method",
  name: "ホーナー法",
  category: "数論・暗号",
  sub: "高速演算",
  cost: "O(n)",
  summary: "多項式の値を、掛け算 n 回だけで計算する。",
  about: [
    "そのまま計算すると x の 2 乗、3 乗、…を別々に作ることになる。x でくくり続ければ、「掛けて足す」を係数の数だけ繰り返すだけで済む。19 世紀のホーナーの名が付くが、ずっと前から中国などで知られていた。",
  ],
  steps: [
    "いちばん上の係数から始める",
    "いまの値に x を掛け、次の係数を足す",
    "最後の係数まで足せば答え",
  ],
  traits: [
    "計算量: 掛け算と足し算が n 回ずつ。これより少なくはできない",
    "おまけ: 途中の値は、x − a で割った商の係数になる",
    "使いどころ: 数字の文字列を数に直すのも同じ計算",
  ],
  legend: { c: "いま足した係数", d: "使った係数" },
  input: () => [[2, -6, 2, -1], 3],
  main: horner,
  check: (out: int) => out === 2 * 27 - 6 * 9 + 2 * 3 - 1,
};

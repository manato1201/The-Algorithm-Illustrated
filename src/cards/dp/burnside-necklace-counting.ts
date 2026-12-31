import { $, Bars, Graph, circleXY, range, type Card, type int } from "../kit.ts";

function necklaces(n: int, colors: int): int {
  let all = 0;
  const $rows: number[] = [];
  for (let k = 0; k < n; k++) {
    let a = n, b = k;
    while (b > 0) {
      const t = a % b;
      a = b;
      b = t;
    }
    let same = 1;
    for (let i = 0; i < a; i++) same *= colors;
    all += same;
    const $a = $rows.push(same), $ring = range(n).filter((i) => i % a === 0);
    $(`${k} 個ずらす。玉は ${a} 組の輪に分かれ、同じ輪は同じ色。変わらない塗り方は ${colors}^${a} = ${same} 通り。`, Graph("首飾り(印は、同じ色になる 1 組)", n, range(n).map((i) => [i, (i + 1) % n] as [number, number]), { c: $ring, p: a > 1 ? range(n).filter((i) => i % a === 1) : [] }, {}, { xy: circleXY(n) }), Bars("回し方ごとの、変わらない塗り方", range(n).map((i) => $rows[i] ?? 0), { d: range($rows.length) }), { 合計: all });
  }
  const out = Math.floor(all / n);
  $(`合計 ${all} を ${n} で割って、${out} 通り。`, Graph("首飾り(印は、同じ色になる 1 組)", n, range(n).map((i) => [i, (i + 1) % n] as [number, number]), {}, {}, { xy: circleXY(n) }), Bars("回し方ごとの、変わらない塗り方", $rows, { d: range(n) }), { 合計: all });
  return out;
}

export const card: Card = {
  id: "burnside-necklace-counting",
  name: "バーンサイドの数え方(回して同じ物は 1 つ)",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n log n)",
  summary: "色を塗った首飾りを、回して重なる物は同じと数えるとき、「それぞれの回し方で変わらない塗り方」の平均が答えになる。",
  about: [
    "回して同じになる物を、全部書き出して消していくのは大変だ。19 世紀のコーシーやフロベニウスが見つけ、バーンサイドの本で広まった定理は、動かし方ごとに「変わらない物の数」を数えて平均するだけでよいと教えてくれる。分子の形の数え上げなどにも使われる。",
  ],
  steps: [
    "玉を k 個ずらす回し方を考える",
    "ずらしても変わらない塗り方は、gcd(n, k) 個の輪ごとに同じ色なので、色^gcd 通り",
    "k = 0 から n − 1 まで足す",
    "n で割った平均が答え",
  ],
  traits: [
    "裏返しても同じとするなら: 裏返す n 通りも足して 2n で割る",
  ],
  legend: { c: "いまの回し方の輪", p: "ほかの輪", d: "足した数" },
  input: () => [6, 3],
  main: necklaces,
  check: (out: int) => out === 130,
};

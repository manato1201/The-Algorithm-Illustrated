import { $, Cells, range, type Card, type int } from "../kit.ts";

function factorize(n: int): int[] {
  const out: int[] = [];
  let rest = n, d = 2;
  while (d * d <= rest) {
    const hit = rest % d === 0;
    if (hit) {
      out.push(d);
      rest = Math.floor(rest / d);
    }
    $(hit ? `${d} で割り切れた。残りは ${rest}。` : `${d} では割り切れない。`, Cells("見つけた素因数", out, { s: hit ? out.length - 1 : -1 }), { 割る数: d, 残り: rest });
    if (!hit) d++;
  }
  if (rest > 1) out.push(rest);
  $(`${d} の 2 乗が残りの ${rest} を超えた。残りは素数。`, Cells("見つけた素因数", out, { d: range(out.length) }), { 残り: 1 });
  return out;
}

export const card: Card = {
  id: "trial-division",
  name: "試し割り",
  category: "数論・暗号",
  sub: "素数判定・素因数分解",
  cost: "O(√n)",
  summary: "小さい数から順に割ってみて、素因数に分ける最も素朴な方法。",
  about: [
    "大きな数の因数が √n より大きいものばかり、ということはありえない。だから √n まで割って何も割り切れなければ、残りは素数だと言い切れる。小さい因数を取り除く下ごしらえとして、速い方法と組み合わせていまも使われる。",
  ],
  steps: [
    "2 から順に割ってみる",
    "割り切れるあいだ、同じ数で割り続ける",
    "割る数の 2 乗が残りを超えたら、残りは素数",
  ],
  traits: [
    "計算量: √n 回ほど。12 桁なら一瞬、20 桁では重い",
    "小さい順に割る理由: 合成数で割り切れることはない(その因数で先に割れている)",
    "速くする: 2 と 3 の倍数を飛ばす(車輪法)",
  ],
  legend: { c: "割った数", s: "見つけた因数" },
  input: () => [9828],
  main: factorize,
  check: (out: int[], n: int) => out.reduce((x, y) => x * y, 1) === n && out.every((p) => range(p).slice(2).every((d) => p % d !== 0)),
};

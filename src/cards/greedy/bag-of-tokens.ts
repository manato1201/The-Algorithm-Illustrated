import { $, Bars, Cells, range, sortAsc, type Card, type int } from "../kit.ts";

function bagOfTokens(cards: int[], first: int): int {
  const v = [...cards];
  sortAsc(v);
  let power = first, score = 0, best = 0, lo = 0, hi = v.length - 1;
  const $see = (say: string, c: number) => $(say, Cells("札(小さい順)", v, { c, d: range(lo).filter((k) => k !== c), s: range(v.length).filter((k) => k > hi && k !== c) }), Bars("体力 ÷ 100 と、点", [power / 100, score], { p: 0, d: 1 }), { 最大の点: best });
  $see(`体力は ${first}。安い札で点を取り、足りなければ高い札で戻す。`, -1);
  while (lo <= hi) {
    if (power >= v[lo]) {
      power -= v[lo];
      score++;
      lo++;
      if (score > best) best = score;
      $see(`体力を ${v[lo - 1]} 払って、1 点を得る。残りの体力は ${power}。`, lo - 1);
    } else if (score > 0 && lo < hi) {
      power += v[hi];
      score--;
      hi--;
      $see(`いちばん安い ${v[lo]} も払えない。1 点払って、${v[hi + 1]} の体力を戻す。`, hi + 1);
    } else break;
  }
  return best;
}

export const card: Card = {
  id: "bag-of-tokens",
  name: "表と裏で得点と体力を替える",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n log n)",
  summary: "体力を払って点を得るか、点を払って体力を得るか。安い札で点を取り、高い札で体力を戻すと、点が最大になる。",
  about: [
    "どの札も、2 通りの使い方ができる。点を取るのに使う札は安いほどよく、体力を戻すのに使う札は高いほどよい。だから並べて、両はしから使えばよい。「1 つの物に 2 つの役があるときは、両はしに分ける」という考え方が身につく問題。",
  ],
  steps: [
    "札を小さい順に並べる",
    "左の札の分の体力があれば、払って 1 点得る",
    "足りなければ、1 点払って、右の札の分の体力を得る",
    "途中の点の最大が答え",
  ],
  traits: [
    "注意: 最後に点を払って終わると損なので、最大を覚えておく",
  ],
  legend: { c: "いま使った札", d: "点に替えた札", s: "体力に替えた札" },
  input: () => [[100, 200, 300, 400, 150, 350], 350],
  main: bagOfTokens,
  check: (out: int) => out === 3,
};

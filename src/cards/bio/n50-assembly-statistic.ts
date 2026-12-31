import { $, Bars, Lanes, range, sortBy, type Card, type int } from "../kit.ts";

function n50(size: int[]): int {
  const a = [...size];
  sortBy(a, (v) => -v);
  let total = 0;
  for (const v of a) total += v;
  $(`長い順に並べた。合計は ${total}。`, Bars("断片の長さ", a), { 半分: total / 2 });
  let now = 0;
  for (let i = 0; i < a.length; i++) {
    now += a[i];
    let $s = 0;
    const $lane = Lanes("足した長さ", [["断片", a.slice(0, i + 1).map((v, k) => { $s += v; return [$s - v, $s, String(v), k === i ? "c" : "p"] as [number, number, string, "c" | "p"]; })]], total / 2);
    $(`${a[i]} を足して ${now}。${now * 2 >= total ? "半分に達した。" : "まだ半分に届かない。"}`, Bars("断片の長さ", a, { c: i, p: range(i) }), $lane, { 半分: total / 2, ここまで: now });
    if (now * 2 >= total) {
      $(`N50 は ${a[i]}。全体の半分以上が、この長さ以上の断片に入っている。`, Bars("断片の長さ", a, { d: i, p: range(i) }), $lane, { 半分: total / 2, ここまで: now });
      return a[i];
    }
  }
  return 0;
}

export const card: Card = {
  id: "n50-assembly-statistic",
  name: "N50 統計量",
  category: "バイオインフォマティクス",
  sub: "ゲノムアセンブリ",
  cost: "O(n log n)",
  summary: "長い順に足していき、全体の半分に達したときの長さで、組み立ての出来を測る。",
  about: [
    "組み立てた断片が何千本もあるとき、平均の長さは、短いかけらの数に大きく左右される。「全体の半分は、これ以上の長さの断片に入っている」という値なら、実際に役立つ長さが分かる。ヒトゲノムの論文でも使われ、今も標準のものさしになっている。",
  ],
  steps: [
    "断片を長い順に並べる",
    "上から長さを足していく",
    "合計の半分に達したときの断片の長さが N50",
  ],
  traits: [
    "注意: 間違ってつないだ長い断片でも、値は良くなってしまう",
    "仲間: 90% に達するときの N90、使った本数の L50",
  ],
  legend: { c: "いま足した断片", p: "足し終わった断片", d: "N50" },
  input: () => [[40, 20, 50, 30, 10, 60, 40, 30, 20]],
  main: n50,
  check: (out: int) => out === 40,
};

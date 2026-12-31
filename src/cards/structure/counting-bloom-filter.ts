import { $, Bars, Cells, eq, fill, type Card, type int, type bool } from "../kit.ts";

function places(v: int, size: int): int[] {
  return [v % size, (v * 7 + 3) % size, (v * 5 + 1) % size];
}
function countingBloom(items: int[], gone: int, asks: int[], size: int): bool[] {
  const count = fill(size, 0), out: bool[] = [];
  for (const v of items) {
    const spots = places(v, size);
    for (const i of spots) count[i]++;
    $(`${v} を入れる。${spots.join("・")} 番に 1 を足す。`, Bars("数の表", count, { s: spots }));
  }
  const at = places(gone, size);
  for (const i of at) count[i]--;
  $(`${gone} を消す。同じ ${at.join("・")} 番から 1 を引く。`, Bars("数の表", count, { p: at }));
  for (const v of asks) {
    let all = true;
    const $q = places(v, size);
    for (const i of places(v, size)) all = all && count[i] > 0;
    out.push(all);
    $(`${v} は ${$q.join("・")} 番。${all ? "全部 1 以上なので、たぶん入っている。" : "0 があるので、入っていない。"}`, Bars("数の表", count, { c: $q }), Cells("答え", out.map((x) => (x ? "たぶんある" : "ない"))));
  }
  return out;
}

export const card: Card = {
  id: "counting-bloom-filter",
  name: "カウンティングブルームフィルタ",
  category: "データ構造",
  sub: "確率的・キャッシュ構造",
  cost: "O(k)",
  summary: "印の代わりに数を持たせて、消すこともできるようにしたブルームフィルタ。",
  about: [
    "ブルームフィルタは場所を取らずに「たぶん入っている」と答えるが、印を消すと別の値の印まで消えるので、削除ができない。1 ビットの印を小さな数に変え、入れるときに 1 足し、消すときに 1 引けばよい。1998 年に、通信の中継機のために考えられた。",
  ],
  steps: [
    "値を k 個のハッシュ関数に入れ、k か所に 1 を足す",
    "消すときは、同じ k か所から 1 を引く",
    "k か所が全部 1 以上なら「たぶん入っている」",
  ],
  traits: [
    "場所: 4 ビットの数で足りるので、もとの 4 倍ほど",
    "間違え方: 「入っていない」は必ず正しい",
    "注意: 入れていないものを消すと、壊れる",
  ],
  legend: { s: "足した場所", p: "引いた場所", c: "調べた場所" },
  input: () => [[12, 25, 31], 25, [12, 25, 40], 11],
  main: countingBloom,
  check: (out: bool[]) => eq(out, [true, false, false]),
};

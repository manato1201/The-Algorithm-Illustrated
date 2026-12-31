import { $, Cells, Graph, circleXY, range, type Card, type int } from "../kit.ts";

function smallestFactor(n: int): int {
  for (const p of [2, 3, 5]) {
    if (n % p === 0) return p;
  }
  const gap: int[] = [4, 2, 4, 2, 4, 6, 2, 6];
  let d = 7, i = 0;
  const $spoke = range(30).filter((k) => k % 2 && k % 3 && k % 5), $p = circleXY(30);
  while (d * d <= n) {
    $(`${d} を試す。${n % d === 0 ? "割り切れた" : `次は +${gap[i]} の ${d + gap[i]}`}。`, Graph("30 で割った余りの車輪", 30, [], { p: $spoke, c: d % 30 }, undefined, { xy: $p }), Cells("間隔", gap, { c: i }), { 試す数: d });
    if (n % d === 0) return d;
    d += gap[i];
    i = (i + 1) % 8;
  }
  return n;
}

export const card: Card = {
  id: "wheel-factorization",
  name: "車輪法",
  category: "数論・暗号",
  sub: "素数判定・素因数分解",
  cost: "O(√n)(試す数を約 4 分の 1 に)",
  summary: "2・3・5 の倍数を最初から飛ばして、試す数だけを車輪のように回す試し割り。",
  about: [
    "30 個の続いた数のうち、2・3・5 のどれでも割れないのは 8 個だけ。その間隔 4, 2, 4, 2, 4, 6, 2, 6 はずっと繰り返すので、足し算だけで次に試す数へ飛べる。",
  ],
  steps: [
    "2・3・5 で割ってみる",
    "7 から始め、間隔の表に従って次に試す数へ進む",
    "2 乗が n を超えるまでに割り切れなければ素数",
  ],
  traits: [
    "減る割合: 2 だけで 1/2、2・3 で 1/3、2・3・5 で 4/15",
    "車輪を大きくすると: 7 を加えても 8/35。減り方はだんだん鈍る",
    "名前: 円に 30 個の数を並べると、試す場所がいつも同じ向きに来る",
  ],
  legend: { c: "試した数", p: "車輪で試す場所", d: "飛ばせる場所" },
  input: () => [1147],
  main: smallestFactor,
  check: (out: int) => out === 31,
};

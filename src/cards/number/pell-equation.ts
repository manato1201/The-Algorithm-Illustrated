import { $, Table, eq, type Card, type int } from "../kit.ts";

function pell(D: int): int[] {
  const root = Math.floor(Math.sqrt(D));
  let m = 0, d = 1, a = root;
  let x0 = 1, x1 = root, y0 = 0, y1 = 1;
  const $t: (number | string)[][] = [];
  while (true) {
    const v = x1 * x1 - D * y1 * y1;
    $t.push([a, x1, y1, v]);
    $(`係数 ${a} から、分数 ${x1}/${y1}。x² − ${D}y² = ${v}。`, Table("連分数の途中", $t, v === 1 ? { s: [[$t.length - 1, 1], [$t.length - 1, 2], [$t.length - 1, 3]] } : { c: [[$t.length - 1, 0], [$t.length - 1, 3]] }, undefined, ["係数", "x", "y", "x²−Dy²"]));
    if (v === 1) return [x1, y1];
    m = d * a - m;
    d = Math.floor((D - m * m) / d);
    a = Math.floor((root + m) / d);
    const x = a * x1 + x0, y = a * y1 + y0;
    x0 = x1;
    x1 = x;
    y0 = y1;
    y1 = y;
  }
  return [0, 0];
}

export const card: Card = {
  id: "pell-equation",
  name: "ペル方程式",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(連分数の周期)",
  summary: "x² − Dy² = 1 の整数の解を、√D の連分数から求める。",
  about: [
    "式は簡単なのに、D = 61 の最小の解は x が 17 億を超える。しらみつぶしでは見つからない。√D を連分数に開くと、途中の分数の中に必ず解が現れる。7 世紀のインドで、すでに解き方が知られていた。",
  ],
  steps: [
    "√D を連分数に開き、係数を 1 つずつ求める",
    "係数から分数 x/y を順に作る",
    "x² − Dy² が 1 になったら終わり",
  ],
  traits: [
    "続きの解: 最小の解から、掛け算でいくらでも作れる",
    "条件: D が平方数でないこと",
    "おまけ: 途中の x/y は √D のとてもよい近似になる",
  ],
  legend: { c: "いまの係数", s: "解" },
  big: true,
  input: () => [13],
  main: pell,
  check: (out: int[], D: int) => out[0] ** 2 - D * out[1] ** 2 === 1 && eq(out, [649, 180]),
};

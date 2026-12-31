import { $, Plot, Table, curve, f, grid, nextRand, range, sum, type Card, type int, type float } from "../kit.ts";

function tileCoding(sheets: int, tiles: int, steps: int, seed: int): float {
  const w = grid(sheets, tiles + 1, 0.0);
  let s = seed, err = 0.0;
  const $val = (x: number) => sum(range(sheets).map((k) => w[k][Math.floor(x * tiles + k / sheets)])), $real = (x: number) => (x < 0.35 ? 0.2 : x < 0.7 ? 0.9 : 0.5);
  for (let t = 0; t < steps; t++) {
    s = nextRand(s);
    const x = s / 2147483648;
    const goal = x < 0.35 ? 0.2 : x < 0.7 ? 0.9 : 0.5;
    let guess = 0.0;
    for (let k = 0; k < sheets; k++) guess += w[k][Math.floor(x * tiles + k / sheets)];
    for (let k = 0; k < sheets; k++) w[k][Math.floor(x * tiles + k / sheets)] += (0.5 * (goal - guess)) / sheets;
    if (t < 5 || t % 16 === 15) $(`場所 ${f(x)} では、${sheets} 枚から 1 マスずつを使う。ずれ ${f(goal - guess)} を分けて戻す。`, Table("重み(1 行が 1 枚)", w.map((r) => r.map((v) => f(v))), { c: range(sheets).map((k) => [k, Math.floor(x * tiles + k / sheets)]) }, range(sheets).map((k) => `${k + 1} 枚目`)), Plot("値", { line: { i: [curve($real, 0, 0.999, 200)], d: [curve($val, 0, 0.999, 200)] }, pt: { p: [[x, goal]] } }), { 学んだ回数: t + 1 });
  }
  for (let i = 0; i < 50; i++) {
    const x = i / 50, goal = x < 0.35 ? 0.2 : x < 0.7 ? 0.9 : 0.5;
    let guess = 0.0;
    for (let k = 0; k < sheets; k++) guess += w[k][Math.floor(x * tiles + k / sheets)];
    err += Math.abs(goal - guess) / 50;
  }
  return err;
}

export const card: Card = {
  id: "tile-coding-features",
  name: "タイルコーディング",
  category: "強化学習",
  sub: "価値ベース手法",
  cost: "1 回が O(タイルの枚数)",
  summary: "少しずつずらした粗いマス目を何枚も重ね、それぞれで 1 マスだけを使って、細かい値を少ない計算で表す。",
  about: [
    "1 枚の細かいマス目では、となりのマスのことが学べない。粗いマス目では、細かい違いが分からない。1975 年、アルバスが小脳の仕組みをまねて作ったこの方法は、ずらした粗い表を重ねる。使うマスはいつも「枚数」だけなので、計算の速さは細かさに左右されない。",
  ],
  steps: [
    "マス目を何枚か、少しずつずらして置く",
    "場所が入るマスを、1 枚につき 1 つ選ぶ",
    "選んだマスの重みの合計が予想。ずれを枚数で割って戻す",
  ],
  traits: [
    "計算量: 足し算が枚数の分だけ",
    "効果: となりの場所とは、いくつかのマスを共有する",
  ],
  legend: { c: "使ったマス", d: "予想した値", i: "本当の値", p: "学んだ場所" },
  big: true,
  input: () => [4, 6, 160, 7],
  main: tileCoding,
  check: (out: float) => out < 0.3,
};

import { $, Bars, Table, f, fill, near, nextRand, range, sum, type Card, type int, type float } from "../kit.ts";

function gumbel(score: float[], times: int, seed: int): float[] {
  const n = score.length, many = fill(n, 0);
  let s = seed;
  const $p = score.map((v) => Math.exp(v) / sum(score.map((q) => Math.exp(q))));
  for (let t = 1; t <= times; t++) {
    let best = -1, top = -1.0e18;
    const $g: number[] = [];
    for (let i = 0; i < n; i++) {
      s = nextRand(s);
      const g = -Math.log(-Math.log(s / 2147483647));
      const $a = $g.push(g);
      if (score[i] + g > top) {
        top = score[i] + g;
        best = i;
      }
    }
    many[best]++;
    if (t <= 5 || t % 500 === 0) $(`${t} 回目。雑音を足すと ${best} 番が最大の ${f(top)}。`, Table("点数と雑音", [score.map((v) => f(v, 1)), $g.map((v) => f(v, 1)), score.map((v, i) => f(v + $g[i], 1))], { p: range(n).map((c) => [1, c]), c: [[2, best]] }, ["点数", "雑音", "合計"]), Bars("選んだ割合(%)", many.map((v) => Math.round((100 * v) / t)), { d: range(n) }), Bars("正しい確率(%)", $p.map((v) => Math.round(v * 100)), {}));
  }
  const out: float[] = [];
  for (const v of many) out.push(v / times);
  return out;
}

export const card: Card = {
  id: "gumbel-softmax-trick",
  name: "ガンベルの工夫(くじを足し算にする)",
  category: "機械学習",
  sub: "最適化基礎",
  cost: "O(種類の数)",
  summary: "点数に決まった形のでたらめを足して最大を選ぶと、ソフトマックスの確率でくじを引いたのと、ちょうど同じになる。",
  about: [
    "くじで選ぶ所があると、「どうすれば良くなるか」の傾きが伝わらず、学習ができない。ガンベルは 1950 年代に最大の値の散らばり方を調べた統計学者。2016 年、この分布の雑音を足して最大を取る形に直せば、でたらめな部分が外に出て、傾きを通せることが示された。",
  ],
  steps: [
    "種類ごとに、雑音 −log(−log(u)) を引く",
    "点数に足す",
    "最大の物を選ぶ",
    "「最大」を温度つきのソフトマックスに替えると、傾きが通る",
  ],
  traits: [
    "確かめ: 何回も選んだ割合が、ソフトマックスの確率に近づく",
  ],
  legend: { c: "選ばれた種類", p: "足した雑音", d: "選んだ割合", i: "正しい確率" },
  big: true,
  input: () => [[1.5, 0.7, 0, -0.5], 3000, 21],
  main: gumbel,
  check: (out: float[], score: float[]) => out.every((v, i) => near(v, Math.exp(score[i]) / sum(score.map((s) => Math.exp(s))), 0.03)),
};

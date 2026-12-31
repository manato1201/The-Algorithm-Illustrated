import { $, Bars, Plot, curve, f, fill, nextRand, type Card, type int } from "../kit.ts";

function rejection(n: int, seed: int): int {
  let s = seed, ok = 0;
  const bin = fill(10, 0);
  const $in: number[][] = [], $no: number[][] = [];
  const $g = (x: number) => 0.9 * Math.exp(-((x - 3) ** 2) / 2) + 0.5 * Math.exp(-((x - 7) ** 2) / 1.5);
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    const x = (s / 2147483647) * 10;
    s = nextRand(s);
    const y = s / 2147483647;
    const top = 0.9 * Math.exp((-(x - 3) * (x - 3)) / 2) + 0.5 * Math.exp((-(x - 7) * (x - 7)) / 1.5);
    const keep = y < top;
    if (keep) {
      ok++;
      bin[Math.floor(x)]++;
    }
    const $t = (keep ? $in : $no).push([x, y]);
    if (i % 2 === 1) $(keep ? `点 (${f(x, 1)}, ${f(y)}) は曲線の下。${f(x, 1)} を残す。` : `点 (${f(x, 1)}, ${f(y)}) は曲線の上。捨てる。`, Plot("打った点", { line: { p: [curve($g, 0, 10, 80)], i: [[[0, 1], [10, 1]], [[0, 0], [10, 0]]] }, pt: { d: $in, s: $no, c: [[x, y]] } }), Bars("残した値の数", bin, { d: keep ? Math.floor(x) : -1 }), { 残した割合: `${ok} / ${i + 1}` });
  }
  return ok;
}

export const card: Card = {
  id: "rejection-sampling",
  name: "棄却サンプリング",
  category: "ゲーム/競技プログラミング",
  sub: "ゲームバランス・乱数制御",
  cost: "平均 O(囲みの面積 ÷ 形の面積)",
  summary: "囲みの中にでたらめに点を打ち、形の外に出たものを捨てるだけで、どんな形の分布の乱数も作る。",
  about: [
    "1951 年、フォン・ノイマンが、累積した確率の逆の式が書けないときの方法として示した。的に向かってでたらめに投げ、曲線の下に当たったものだけを残せばよい。式が 1 つも要らず、円の中の点を選ぶような形の問題にもそのまま使える。",
  ],
  steps: [
    "囲みの中に、一様にでたらめな点を打つ",
    "曲線の下なら、その x を答えにする",
    "上なら捨てて、もう一度打つ",
  ],
  traits: [
    "むだ: 囲みと形の面積の差だけ、捨てる点が増える",
    "例: 円の中の点は、正方形に打って外を捨てる(約 79% が残る)",
  ],
  legend: { c: "いまの点", d: "残した点", s: "捨てた点", p: "ほしい分布" },
  big: true,
  input: () => [30, 9],
  main: rejection,
  check: (out: int) => out > 4 && out < 20,
};

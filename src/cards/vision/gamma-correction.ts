import { $, Heat, Plot, curve, fill, type Card, type int, type float } from "../kit.ts";

function gammaCorrect(level: int[], gamma: float): int[] {
  const out: int[] = [];
  for (const v of level) {
    const x = v / 255;
    out.push(Math.floor(255 * Math.pow(x, 1 / gamma) + 0.5));
    $(`明るさ ${v} は、補正すると ${out.at(-1)}。${v > 0 && v < 100 ? "暗い所が大きく持ち上がる。" : ""}`, Plot("もとの明るさ(横)と補正後(縦)", { line: { i: [[[0, 0], [255, 255]]], p: [curve((u) => 255 * Math.pow(u / 255, 1 / gamma), 0, 255, 80)] }, pt: { c: [[v, out.at(-1)!]] } }), Heat("上: もと、下: 補正後", [level, [...out, ...fill(level.length - out.length, 0)]], { c: [[0, out.length - 1], [1, out.length - 1]] }, 0, 255));
  }
  $("暗い側の段の違いが、はっきり見えるようになった。", Heat("上: もと、下: 補正後", [level, out], { d: out.map((_, i) => [1, i]) }, 0, 255));
  return out;
}

export const card: Card = {
  id: "gamma-correction",
  name: "ガンマ補正",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(画素数)",
  summary: "明るさを決まった累乗で変え、暗い所のちがいを人の目に合うように見せる。",
  about: [
    "人の目は、暗い所の違いには敏感で、明るい所の違いには鈍い。昔のブラウン管は、電圧と明るさが比例しなかったので、逆向きの補正をしてから送る必要があった。偶然にもこの補正が目の性質に近く、今の画像も同じ形で保存されている。",
  ],
  steps: [
    "明るさを 0〜1 にそろえる",
    "1 ÷ γ 乗する(γ は 2.2 がよく使われる)",
    "もとの範囲に戻す",
  ],
  traits: [
    "速くする: 256 通りを先に計算した表を引くだけにする",
    "注意: ぼかしや合成は、補正を戻してから計算すると正しい",
  ],
  legend: { c: "いま変えた明るさ", p: "補正の曲線", d: "補正後" },
  input: () => [[0, 1, 2, 4, 8, 16, 32, 64, 128, 255], 2.2],
  main: gammaCorrect,
  check: (out: int[], level: int[]) => out[0] === 0 && out.at(-1) === 255 && out[4] > 50 && out.every((v, i) => v >= level[i]),
};

import { $, Plot, curve, f, near, type Card, type int, type float } from "../kit.ts";

function crossfade(parts: int): float[][] {
  const out: float[][] = [];
  for (let k = 0; k <= parts; k++) {
    const t = k / parts, a = Math.cos((t * Math.PI) / 2), b = Math.sin((t * Math.PI) / 2);
    out.push([(1 - t) * (1 - t) + t * t, a * a + b * b]);
    $(`${f(t * 100, 0)}% の所。まっすぐ混ぜると強さは ${f(out[k][0])}、sin と cos なら ${f(out[k][1])}。`, Plot("掛ける割合", { line: { c: [curve((x) => Math.cos((x * Math.PI) / 2), 0, 1, 40)], p: [curve((x) => Math.sin((x * Math.PI) / 2), 0, 1, 40)] }, pt: { c: [[t, a]], p: [[t, b]] } }), Plot("合わせた強さ", { line: { s: [out.map((v, i) => [i / parts, v[0]])], d: [out.map((v, i) => [i / parts, v[1]])], i: [[[0, 0], [1, 0]]] } }));
  }
  return out;
}

export const card: Card = {
  id: "equal-power-crossfade",
  name: "等パワークロスフェード",
  category: "音響・信号処理",
  sub: "音響効果・DSP",
  cost: "1 標本が O(1)",
  summary: "2 つの音を切り替えるとき、sin と cos の割合で混ぜて、途中で小さく聞こえないようにする。",
  about: [
    "音量をまっすぐ下げながら別の音をまっすぐ上げると、真ん中で音が小さく感じられる。関係のない 2 つの音を足したときの強さは、割合の 2 乗の和で決まるからだ。sin² + cos² = 1 を使えば、いつも同じ強さになる。左右の音の振り分けも、同じ考えで行う。",
  ],
  steps: [
    "切り替えの進み具合を 0〜90 度の角度に直す",
    "消える音に cos、現れる音に sin を掛ける",
    "2 乗の和が、いつも 1 になる",
  ],
  traits: [
    "使い分け: 似た音どうし(同じ曲)なら、まっすぐ混ぜる方がよい",
    "使いどころ: 曲のつなぎ、ゲームの音楽の切り替え、左右の定位",
  ],
  legend: { s: "まっすぐ混ぜたときの強さ", d: "等パワーの強さ", c: "消える音", p: "現れる音" },
  input: () => [10],
  main: crossfade,
  check: (out: float[][]) => out.every((v) => near(v[1], 1)) && near(out[5][0], 0.5),
};

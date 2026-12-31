import { $, Plane, Plot, f, near, series, type Card, type int, type float } from "../kit.ts";

function crossFade(steps: int, from: int, during: int): float[] {
  const out: float[] = [];
  const $a: number[] = [], $b: number[] = [], $w: number[] = [];
  let phase = 0.0;
  for (let t = 0; t < steps; t++) {
    const u = Math.max(0.0, Math.min(1.0, (t - from) / during));
    const w = u * u * (3 - 2 * u);
    const walk = 25 * Math.sin(phase), run = 55 * Math.sin(phase + 0.3) + 10;
    out.push(walk * (1 - w) + run * w);
    phase += 0.35 * (1 - w) + 0.6 * w;
    $a.push(walk);
    $b.push(run);
    $w.push(w * 60);
    if (t % 3 === 2) { const $k = (deg: number, x: number) => { const r = (deg * Math.PI) / 180; return [[x, 3, x + 1.6 * Math.sin(r), 3 - 1.6 * Math.cos(r)], [x + 1.6 * Math.sin(r), 3 - 1.6 * Math.cos(r), x + 1.6 * Math.sin(r) + 1.6 * Math.sin(r - 0.5), 3 - 1.6 * Math.cos(r) - 1.6 * Math.cos(r - 0.5)]]; }; $(w === 0 ? "歩く動きだけ。" : w < 1 ? `走る動きを ${f(w * 100, 0)}% 混ぜる。` : "走る動きに切り替わった。", Plane("足(左から 歩く・混ぜた・走る)", { box: [-1.5, -0.5, 9.5, 3.4], seg: { i: $k(walk, 0.5), d: $k(out[t], 4), p: $k(run, 7.5) } }), Plot("ももの角度(横はコマ)", { line: { i: [series($a)], p: [series($b)], d: [series(out)], c: [series($w)] } })); }
  }
  return out;
}

export const card: Card = {
  id: "animation-cross-fade",
  name: "アニメーションのクロスフェード",
  category: "CG・3Dレンダリング",
  sub: "アニメーション",
  cost: "1 コマが O(関節の数)",
  summary: "2 つの動きを同時に進め、割合を少しずつ移して、歩きから走りへなめらかにつなぐ。",
  about: [
    "動きを切り替えた瞬間に、体が飛んだように見えてしまう。短い間だけ両方の動きを計算し、関節の角度を混ぜれば目立たない。ただし、足の着く時刻がずれていると、混ぜたときに足がすべる。2 つの動きの「足が着く時」をそろえておくのが、きれいに見せるこつ。",
  ],
  steps: [
    "切り替えが始まったら、両方の動きを進める",
    "割合を 0 から 1 へ、なめらかに動かす",
    "関節ごとに角度を混ぜる",
  ],
  traits: [
    "時間の目安: 0.1〜0.3 秒",
    "足のすべり: 1 歩の長さを、割合で合わせて防ぐ",
  ],
  legend: { i: "歩く動き", p: "走る動き", d: "混ぜた動き", c: "混ぜる割合" },
  input: () => [36, 12, 12],
  main: crossFade,
  check: (out: float[]) => near(out[0], 0, 1e-9) && out.length === 36,
};

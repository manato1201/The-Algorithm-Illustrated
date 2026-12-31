import { $, Plot, f, near, type Card, type int, type float, type Pt } from "../kit.ts";

function inertialize(x0: float, v0: float, frames: int): float[] {
  const out: float[] = [], T = 0.5;
  // x(0) = x0、x'(0) = v0、x''(0) = 0、終わりで全部 0 の 5 次式
  const a = -(6 * x0 + 3 * v0 * T) / Math.pow(T, 5), b = (15 * x0 + 8 * v0 * T) / Math.pow(T, 4), c = -(10 * x0 + 6 * v0 * T) / Math.pow(T, 3);
  const $o: Pt[] = [], $g: Pt[] = [], $r: Pt[] = [];
  for (let k = 0; k <= frames; k++) {
    const t = (k * T) / frames;
    const goal = Math.sin(k * 0.15) * 0.4;
    const rest = a * Math.pow(t, 5) + b * Math.pow(t, 4) + c * Math.pow(t, 3) + v0 * t + x0;
    out.push(goal + rest);
    const $a = $o.push([k, goal + rest]), $b = $g.push([k, goal]), $c = $r.push([k, rest]);
    if (k % 2 === 0) $(k === 0 ? `切り替えの瞬間。新しい動きとのずれは ${x0}。` : `${k} コマ目。残りのずれは ${f(rest)}。新しい動きに足して出す。`, Plot("関節の角度(横はコマ)", { line: { i: [[[-4, 1.2 - 4 * 0.015 * 1], [0, 1.2]]], p: [$g.slice()], d: [$o.slice()], s: [$r.slice()] }, pt: { c: [[k, goal + rest]] }, box: [-4, -0.2, frames, 1.5] }));
  }
  return out;
}

export const card: Card = {
  id: "inertialized-blending",
  name: "慣性化ブレンド(動きの継ぎ目を消す)",
  category: "CG・3Dレンダリング",
  sub: "アニメーション",
  cost: "1 関節につき O(1)",
  summary: "動きを切り替えた瞬間のずれを覚え、新しい動きに足しながら、なめらかに 0 へ減らしていく。前の動きを計算し続けなくてよい。",
  about: [
    "2 つの動きをまぜる方法では、切り替えの間ずっと両方の動きを計算しなければならない。2018 年、ゲーム「Gears of War」のボロは、切り替えの瞬間の「ずれ」と「速さの差」だけを覚え、5 次式で 0 に消していく方法を発表した。計算が半分になり、体の勢いも自然に保たれる。",
  ],
  steps: [
    "切り替えの瞬間の、ずれ x0 と速さの差 v0 を測る",
    "決めた時間で、ずれ・速さ・加速度がどれも 0 になる 5 次式を作る",
    "新しい動き + 残りのずれ を出す",
    "時間が過ぎたら、新しい動きだけになる",
  ],
  traits: [
    "長所: いつ切り替えても、がくっとならない",
  ],
  legend: { c: "いまの姿勢", d: "出した動き", p: "新しい動き", s: "残りのずれ", i: "前の動き" },
  input: () => [1.2, 0.6, 20],
  main: inertialize,
  check: (out: float[]) => near(out[0], 1.2, 1e-9) && near(out[20], Math.sin(20 * 0.15) * 0.4, 1e-9),
};

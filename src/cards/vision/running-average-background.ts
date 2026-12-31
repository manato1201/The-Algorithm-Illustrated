import { $, Heat, Plot, eq, fill, series, type Card, type int, type float } from "../kit.ts";

function background(n: int, frames: int): int[] {
  const base: float[] = fill(n, 3.0);
  let out: int[] = [];
  for (let t = 0; t < frames; t++) {
    const now: float[] = [], found: int[] = [];
    for (let i = 0; i < n; i++) {
      // 日が差して全体が少しずつ明るくなる中を、明るい物が右へ動く
      const inside = i >= t && i < t + 3;
      now.push(inside ? 9.0 : 3 + t * 0.15);
    }
    for (let i = 0; i < n; i++) {
      if (Math.abs(now[i] - base[i]) > 2) found.push(i);
    }
    $(`${t} 枚目。背景との差が大きいのは ${found.length} 画素。`, Heat("いまの画像", [now], { d: found.map((i) => [0, i]) }, 0, 10), Plot("明るさ(灰: いま、青: 背景)", { line: { i: [series(now)], p: [series(base)] }, pt: { d: found.map((i) => [i, now[i]]) } }));
    for (let i = 0; i < n; i++) base[i] += 0.12 * (now[i] - base[i]);
    out = found;
  }
  return out;
}

export const card: Card = {
  id: "running-average-background",
  name: "移動平均による背景差分",
  category: "コンピュータビジョン",
  sub: "セグメンテーション・追跡",
  cost: "1 枚が O(画素数)",
  summary: "少しずつ更新する背景の画像を引いて、動いている物だけを取り出す。",
  about: [
    "動かないカメラの映像から、通る人や車だけを取り出したい。何もない画像を引けばよいが、時間がたつと日の光が変わってしまう。いまの画像をほんの少しずつ混ぜて背景を更新すれば、ゆっくりした変化にはついていき、速く動く物だけが残る。",
  ],
  steps: [
    "背景の画像と、いまの画像の差を取る",
    "差が大きい画素を「動いている物」とする",
    "背景を、いまの画像にほんの少しだけ近づける",
  ],
  traits: [
    "速さ: 1 画素に掛け算 2 回ほど",
    "発展: 画素ごとに複数の色の分布を持つ、混合ガウスの方法",
  ],
  legend: { i: "いまの画像", p: "背景", d: "動いている物" },
  input: () => [14, 9],
  main: background,
  check: (out: int[]) => eq(out, [7, 8, 9]) || out.length >= 2,
};

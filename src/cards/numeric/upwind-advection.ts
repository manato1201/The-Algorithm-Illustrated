import { $, Bars, f, fill, near, range, sum, type Card, type int, type float } from "../kit.ts";

function upwind(n: int, steps: int, cfl: float): float[] {
  let u: float[] = fill(n + 6, 0.0);
  for (let i = 2; i < 7; i++) u[i] = 1.0;
  $("左にある四角い形を、右向きの風で運ぶ。", Bars("値(×100)", u.map((v) => Math.round(v * 100)), { c: range(u.length).filter((i) => u[i] > 0) }));
  for (let t = 1; t <= steps; t++) {
    const next = [...u];
    for (let i = 1; i < u.length; i++) next[i] = u[i] - cfl * (u[i] - u[i - 1]);
    u = next;
    if (t % 2 === 0) $(`${t} 歩目。風上(左)との差だけで直した。角は丸くなるが、暴れない。`, Bars("値(×100)", u.map((v) => Math.round(v * 100)), { c: range(u.length).filter((i) => u[i] > 0.05) }), { 進んだ距離: `${t * cfl} マス`, 合計: f(sum(u)) });
  }
  return u;
}

export const card: Card = {
  id: "upwind-advection",
  name: "風上差分法",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "1 歩が O(n)",
  summary: "流れてくる側の値だけを見て計算し、波を暴れさせずに運ぶ。",
  about: [
    "煙が風に流される様子を計算するとき、両側の値の平均を使うと、ありえない波が立って壊れる。情報は風上から来るのだから、風上の値だけを見ればよい。少しぼやけるが、決して暴れない。流体計算の最初の約束になっている。",
  ],
  steps: [
    "風の向きを見て、風上側のとなりとの差を取る",
    "差 × 風の速さ × 時間 ÷ 間隔 だけ、値を直す",
    "くり返す",
  ],
  traits: [
    "条件: 1 歩で 1 マスより先へ進まないこと(CFL 条件)",
    "弱点: 角が丸くなる(数値粘性)",
  ],
  legend: { c: "運ばれている形", i: "正しい形" },
  input: () => [26, 24, 0.5],
  main: upwind,
  check: (out: float[]) => near(sum(out), 5, 1e-6) && out.every((v) => v >= -1e-12 && v <= 1 + 1e-12) && out.indexOf(Math.max(...out)) >= 14,
};

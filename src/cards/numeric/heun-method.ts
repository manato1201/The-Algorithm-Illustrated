import { $, Plot, curve, f, series, type Card, type int, type float } from "../kit.ts";

function heun(h: float, steps: int): float[] {
  // y' = t − y、y(0) = 1。正しい答えは t − 1 + 2e^(−t)
  const y: float[] = [1.0];
  const $e = [1];
  for (let i = 0; i < steps; i++) {
    const t = i * h, k1 = t - y[i];
    const guess = y[i] + h * k1;
    const k2 = t + h - guess;
    $(`いまの傾きは ${f(k1)}。仮に進んだ先の傾きは ${f(k2)}。`, Plot("解の曲線", { line: { i: [curve((u) => u - 1 + 2 * Math.exp(-u), 0, h * steps, 50)], c: [series(y, 0, h)], s: [[[t, y[i]], [t + h, guess]]] }, pt: { s: [[t + h, guess]], c: [[t, y[i]]] } }));
    y.push(y[i] + (h * (k1 + k2)) / 2);
    $e.push($e[i] + h * (t - $e[i]));
    $(`平均の傾き ${f((k1 + k2) / 2)} で進む。`, Plot("解の曲線", { line: { i: [curve((u) => u - 1 + 2 * Math.exp(-u), 0, h * steps, 50)], c: [series(y, 0, h)], p: [series($e, 0, h)] }, pt: { c: [[t + h, y[i + 1]]] } }), { 誤差: f(Math.abs(y[i + 1] - (t + h - 1 + 2 * Math.exp(-t - h))), 4), オイラー法の誤差: f(Math.abs($e[i + 1] - (t + h - 1 + 2 * Math.exp(-t - h))), 4) });
  }
  return y;
}

export const card: Card = {
  id: "heun-method",
  name: "ホイン法",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "1 歩に計算 2 回",
  summary: "仮に 1 歩進んで先の傾きも調べ、2 つの傾きの平均で進む。",
  about: [
    "オイラー法は、歩き始めの傾きだけで 1 歩進むので、曲がった道ではどんどん外れる。仮に進んでみて、着いた先の傾きと平均すれば、台形則と同じ考えで曲がりを取り込める。ルンゲ・クッタ法への最初の 1 歩になった。",
  ],
  steps: [
    "いまの傾き k₁ を求め、仮に 1 歩進む",
    "仮の場所での傾き k₂ を求める",
    "(k₁ + k₂) ÷ 2 の傾きで、本当に 1 歩進む",
  ],
  traits: [
    "正確さ: 刻みを半分にすると、誤差は 4 分の 1",
    "計算量: 1 歩に傾きの計算が 2 回",
  ],
  legend: { s: "仮に進んだ所", c: "本当に進んだ所", i: "正しい曲線", p: "オイラー法(比べるため)" },
  input: () => [0.5, 6],
  main: heun,
  check: (out: float[]) => Math.abs(out.at(-1)! - (3 - 1 + 2 * Math.exp(-3))) < 0.12,
};

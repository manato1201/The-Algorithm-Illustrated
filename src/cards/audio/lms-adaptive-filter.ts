import { $, Plot, Table, fill, nextRand, range, series, type Card, type int, type float } from "../kit.ts";

function lms(echo: int[], n: int, seed: int): float[] {
  const m = echo.length, w = fill(m, 0.0), x = fill(m, 0.0);
  const $e: number[] = [];
  let s = seed;
  for (let t = 0; t < n; t++) {
    s = nextRand(s);
    x.push(s / 1073741824 - 1);
    x.shift();
    let mic = 0.0, guess = 0.0;
    for (let k = 0; k < m; k++) {
      mic += (echo[k] / 100) * x[m - 1 - k];
      guess += w[k] * x[m - 1 - k];
    }
    const e = mic - guess;
    for (let k = 0; k < m; k++) w[k] += 0.2 * e * x[m - 1 - k];
    $e.push(e);
    if (t % 12 === 11) $(t < 30 ? "まだ反響をまねできず、消し残りが大きい。" : "係数が本当の反響に近づき、消し残りがほとんどなくなった。", Plot("消し残り(横は時間)", { line: { s: [series($e)] } }), Table("反響の強さ(%)", [echo, w.map((v) => Math.round(v * 100))], { c: range(m).map((k) => [1, k]) }, ["本当", "係数"]));
  }
  return w;
}

export const card: Card = {
  id: "lms-adaptive-filter",
  name: "LMS 適応フィルタ",
  category: "音響・信号処理",
  sub: "音響効果・DSP",
  cost: "1 標本が O(係数の数)",
  summary: "消し残りを見ながら係数を少しずつ直し、知らない部屋の反響をまねて打ち消す。",
  about: [
    "1960 年、ウィドロウとホフは、答えとのずれに入力を掛けて係数に足すだけで、最もよいフィルタに自然に近づくことを示した。電話で自分の声が返ってくるのを消すしくみや、騒音を消すヘッドホンに使われ、のちのニューラルネットの学習の元にもなった。",
  ],
  steps: [
    "いまの係数で、反響を予想する",
    "マイクの音から予想を引く。これが消し残り",
    "消し残り × 入力 × 小さな数を、係数に足す",
  ],
  traits: [
    "計算量: 1 標本につき、係数の数の 2 倍の掛け算",
    "歩幅: 大きいと速いが不安定。入力の強さで割ると安定する(NLMS)",
  ],
  legend: { s: "消し残り", c: "いまの係数", i: "本当の反響" },
  big: true,
  input: () => [[50, -30, 20], 120, 4],
  main: lms,
  check: (out: float[], echo: int[]) => out.every((v, i) => Math.abs(v - echo[i] / 100) < 0.05),
};

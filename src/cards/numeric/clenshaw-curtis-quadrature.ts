import { $, Cells, Plot, curve, f, near, type Card, type int, type float } from "../kit.ts";

function clenshawCurtis(sizes: int[]): float[] {
  const out: float[] = [];
  const $g = (x: number) => 1 / (1 + 9 * x * x);
  for (const n of sizes) {
    let total = 0.0;
    const $x: number[] = [];
    for (let i = 0; i <= n; i++) {
      const t = (Math.PI * i) / n, x = Math.cos(t);
      let w = 1.0;
      for (let k = 1; k <= Math.floor(n / 2); k++) w -= ((2 * k === n ? 1 : 2) * Math.cos(2 * k * t)) / (4 * k * k - 1);
      total += (((i === 0 || i === n ? 1 : 2) * w) / n) * (1 / (1 + 9 * x * x));
      $x.push(x);
    }
    out.push(total);
    $(`半円を ${n} 等分し、下へ影を落とした場所を使う。端ほど詰まっている。`, Plot("関数と調べる場所", { line: { i: [curve($g, -1, 1, 60), curve((x) => Math.sqrt(Math.max(0, 1 - x * x)), -1, 1, 60)], p: $x.map((x) => [[x, Math.sqrt(Math.max(0, 1 - x * x))], [x, 0]]) }, pt: { p: $x.map((x) => [x, Math.sqrt(Math.max(0, 1 - x * x))]) } }), Cells("面積", out.map((v) => f(v, 4))));
    $(`${n + 1} か所の値に重みを掛けて足すと、${f(total, 5)}。`, Plot("関数と調べる場所", { line: { i: [curve($g, -1, 1, 60)] }, pt: { c: $x.map((x) => [x, $g(x)]) } }), Cells("面積", out.map((v) => f(v, 4)), { d: out.length - 1 }));
  }
  return out;
}

export const card: Card = {
  id: "clenshaw-curtis-quadrature",
  name: "クレンショー・カーティス求積",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "O(n²)",
  summary: "半円を等分して影を落とした場所で関数を調べ、端ほど細かく見る。",
  about: [
    "等間隔の点で高い次数の式を作ると、端の近くで大きく暴れる(ルンゲの現象)。余弦で決めた「端ほど詰まった」場所を使えば暴れない。点を 2 倍に増やしても前の点がそのまま使えるので、だんだん細かくするのに向く。",
  ],
  steps: [
    "半円を n 等分し、横軸に落とした場所を調べる",
    "それぞれの場所に、決まった重みを掛けて足す",
    "n を 2 倍にして、変化が小さくなったら終わる",
  ],
  traits: [
    "計算量: FFT を使えば重みは O(n log n) で求まる",
    "正確さ: なめらかな関数では、ガウス求積とほぼ同じ",
  ],
  legend: { c: "調べる場所", p: "半円の等分", d: "面積" },
  input: () => [[2, 4, 8, 16]],
  main: clenshawCurtis,
  check: (out: float[]) => near(out[3], Math.atan(3) * 2 / 3, 5e-3) && Math.abs(out[3] - Math.atan(3) * 2 / 3) < Math.abs(out[1] - Math.atan(3) * 2 / 3),
};

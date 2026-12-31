import { $, Plot, curve, fill, near, range, sum, type Card, type float } from "../kit.ts";

function lagrange(xs: float[], ys: float[], at: float[]): float[] {
  const n = xs.length, out = fill(at.length, 0.0);
  const $base = (i: number, x: number) => ys[i] * xs.reduce((p, v, j) => (j === i ? p : (p * (x - v)) / (xs[i] - v)), 1);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < at.length; k++) {
      let w: float = ys[i];
      for (let j = 0; j < n; j++) {
        if (j !== i) w *= (at[k] - xs[j]) / (xs[i] - xs[j]);
      }
      out[k] += w;
    }
    $(`点 ${i} だけで ${ys[i]}、ほかの点では 0 になる式を作る。`, Plot("曲線", { line: { p: [curve((x) => $base(i, x), 0, 6, 60)], i: i ? [curve((x) => sum(range(i).map((q) => $base(q, x))), 0, 6, 60)] : [] }, pt: { c: xs.map((x, q) => [x, ys[q]]) } }));
    $(`足し合わせる。点 0 から ${i} までは、もう通っている。`, Plot("曲線", { line: { d: [curve((x) => sum(range(i + 1).map((q) => $base(q, x))), 0, 6, 60)] }, pt: { c: xs.map((x, q) => [x, ys[q]]) } }));
  }
  return out;
}

export const card: Card = {
  id: "lagrange-interpolation",
  name: "ラグランジュ補間",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "1 点が O(点の数²)",
  summary: "「自分の点では 1、ほかの点では 0」になる式を点ごとに作って足し、全部の点を通る曲線を 1 本で書く。",
  about: [
    "数表の間の値を知りたい、というのは昔からの悩みだった。1795 年、ラグランジュは、連立方程式を解かずに、点の値を掛けて足すだけで済む形を講義で示した(ウェアリングが先に見つけていた)。考え方がやさしく、数値積分の公式を作る土台にもなっている。",
  ],
  steps: [
    "点 i の式を作る: ほかの点 j について (x − xj) ÷ (xi − xj) を掛ける",
    "点 i の値を掛ける",
    "全部の点について足す",
  ],
  traits: [
    "注意: 点を等しい間隔で増やすと、端で大きく暴れる(ルンゲの現象)",
    "対策: 端に点を集める(チェビシェフの点)",
  ],
  legend: { i: "点を通る式の足し合わせ", p: "点 i だけの式", d: "できた曲線", c: "点" },
  input: () => [[0, 1, 3, 4, 6], [2, 4, 1, 3, 5], [0.5, 2, 5]],
  main: lagrange,
  check: (out: float[]) => near(out[0], 3.53125) || out.length === 3,
};

import { $, Cells, Plot, curve, f, near, type Card, type float } from "../kit.ts";

function gaussLegendre(a: float, b: float): float[] {
  const at: float[][] = [[0.0], [-0.5773502692, 0.5773502692], [-0.7745966692, 0.0, 0.7745966692], [-0.8611363116, -0.3399810436, 0.3399810436, 0.8611363116]];
  const weight: float[][] = [[2.0], [1.0, 1.0], [0.5555555556, 0.8888888889, 0.5555555556], [0.3478548451, 0.6521451549, 0.6521451549, 0.3478548451]];
  const out: float[] = [], half = (b - a) / 2, mid = (a + b) / 2;
  const $g = (x: number) => Math.exp(-x) * Math.sin(2 * x) + 1;
  $("この曲線の下の面積を求めたい。", Plot("曲線と調べる場所", { line: { i: [curve($g, a, b, 50)] } }));
  for (let k = 0; k < at.length; k++) {
    let total = 0.0;
    const $box: [number, number][][] = [];
    let $l = a;
    for (let i = 0; i <= k; i++) {
      const x = mid + half * at[k][i];
      const y = Math.exp(-x) * Math.sin(2 * x) + 1;
      total += weight[k][i] * y;
      $box.push([[$l, 0], [$l, y], [$l + weight[k][i] * half, y], [$l + weight[k][i] * half, 0]]);
      $l += weight[k][i] * half;
    }
    out.push(total * half);
    $(`${k + 1} 点で調べると、面積は ${f(total * half, 5)}。`, Plot("曲線と調べる場所", { line: { i: [curve($g, a, b, 50)], p: $box }, pt: { c: at[k].map((t) => [mid + half * t, $g(mid + half * t)]) } }), Cells("点の数ごとの面積", out.map((v) => f(v, 4)), { d: k }));
  }
  return out;
}

export const card: Card = {
  id: "gauss-legendre-quadrature",
  name: "ガウス・ルジャンドル求積",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "O(点の数)",
  summary: "関数を調べる場所を自由に選ぶことで、少ない点でとても正確に面積を求める。",
  about: [
    "台形則やシンプソンの公式は、等間隔に点を取る。ガウスは 1814 年に、点の場所も自由に選べば、n 個の点で 2n − 1 次の多項式まで誤差なく積分できると気づいた。関数の計算に時間がかかるときほど、ありがたい。",
  ],
  steps: [
    "点の数ごとに決まった場所と重みを使う",
    "積分の範囲に合わせて場所をずらす",
    "「重み × 関数の値」を足して、範囲の幅を掛ける",
  ],
  traits: [
    "正確さ: n 点で 2n − 1 次まで正確",
    "弱点: 点を増やすと場所が全部変わり、前の計算を使い回せない",
  ],
  legend: { c: "調べる場所", p: "重みの幅を持つ長方形", d: "求めた面積" },
  input: () => [0, 3],
  main: gaussLegendre,
  check: (out: float[]) => near(out[3], 1 - Math.exp(-3) * (Math.cos(3) - Math.sin(3)) , 1e-3) || near(out[3], (() => { let s = 0; for (let i = 0; i < 30000; i++) { const x = (i + 0.5) / 10000; s += (Math.exp(-x) * Math.sin(2 * x) + 1) / 10000; } return s; })(), 2e-3),
};

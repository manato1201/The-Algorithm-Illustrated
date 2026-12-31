import { $, Plot, curve, f, grid, series, type Card, type int, type float } from "../kit.ts";

function fit(x: int[], y: int[], d: int): float[] {
  const m: float[][] = grid(d + 1, d + 2, 0.0);
  for (let i = 0; i < x.length; i++) {
    const p: float[] = [1.0];
    for (let k = 0; k < d; k++) p.push(p[k] * x[i]);
    for (let r = 0; r <= d; r++) {
      for (let c = 0; c <= d; c++) m[r][c] += p[r] * p[c];
      m[r][d + 1] += p[r] * y[i];
    }
  }
  for (let k = 0; k <= d; k++) {
    for (let r = 0; r <= d; r++) {
      if (r === k) continue;
      const t = m[r][k] / m[k][k];
      for (let c = k; c <= d + 1; c++) m[r][c] -= t * m[k][c];
    }
  }
  const w: float[] = [];
  for (let k = 0; k <= d; k++) w.push(m[k][d + 1] / m[k][k]);
  return w;
}
function valueAt(w: float[], x: float): float {
  let v = 0.0;
  for (let k = w.length - 1; k >= 0; k--) v = v * x + w[k];
  return v;
}
function overfit(x: int[], y: int[], tx: float[], ty: float[], top: int): float[][] {
  const out: float[][] = [];
  for (let d = 1; d <= top; d++) {
    const w = fit(x, y, d);
    let train = 0.0, test = 0.0;
    for (let i = 0; i < x.length; i++) train += (valueAt(w, x[i]) - y[i]) * (valueAt(w, x[i]) - y[i]) / x.length;
    for (let i = 0; i < tx.length; i++) test += (valueAt(w, tx[i]) - ty[i]) * (valueAt(w, tx[i]) - ty[i]) / tx.length;
    out.push([train, test]);
    $(`${d} 次の曲線。学習のずれは ${f(train)}、取っておいたデータのずれは ${f(test)}。`, Plot("データと曲線", { line: { c: [curve((t) => valueAt(w, t), 0, 6, 60)] }, pt: { p: x.map((v, i) => [v, y[i]]), s: tx.map((v, i) => [v, ty[i]]) } }), Plot("次数とずれ(青: 学習、赤: 取っておいた分)", { line: { p: [series(out.map((v) => v[0]), 1)], s: [series(out.map((v) => v[1]), 1)] }, pt: { p: out.map((v, i) => [i + 1, v[0]]), s: out.map((v, i) => [i + 1, v[1]]) } }));
  }
  return out;
}

export const card: Card = {
  id: "polynomial-regression-overfit",
  name: "多項式回帰と過学習",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "O(n d² + d³)",
  summary: "曲線の次数を上げていき、覚えすぎると新しいデータに弱くなることを見る。",
  about: [
    "直線では合わないデータに、2 次、3 次と複雑な曲線を当てると、手元のデータとのずれはどんどん減る。ところが複雑すぎると、たまたまのゆらぎまで覚えてしまい、新しいデータでは外れる。機械学習でいちばん大切な落とし穴。",
  ],
  steps: [
    "x, x², x³… を新しい変数とみて、最小二乗法で係数を求める",
    "学習に使ったデータと、取っておいたデータの両方でずれを測る",
    "取っておいたデータのずれが増え始めたら、覚えすぎ",
  ],
  traits: [
    "計算量: 次数 d の連立方程式を解く",
    "対策: 次数を下げる、データを増やす、正則化する",
  ],
  legend: { c: "当てはめた曲線", p: "学習に使った点", s: "取っておいた点" },
  input: () => [[0, 1, 2, 3, 4, 5, 6], [1, 3, 2, 5, 4, 7, 5], [0.5, 2.5, 4.5, 5.5], [1.7, 3.5, 5.4, 5.9], 5],
  main: overfit,
  check: (out: float[][], _x: int[], _y: int[], _tx: float[], _ty: float[], top: int) => out.length === top && out.every((v, i) => i === 0 || v[0] <= out[i - 1][0] + 1e-9) && out[top - 1][1] > out[0][1],
};

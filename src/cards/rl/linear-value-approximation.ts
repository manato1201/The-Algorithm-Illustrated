import { $, Plot, curve, f, fill, nextRand, type Card, type int, type float } from "../kit.ts";

function linearValue(n: int, feats: int, steps: int, seed: int): float {
  // 特徴は、少しずつ重なる三角の山
  const w = fill(feats, 0.0), gap = (n - 1) / (feats - 1);
  let s = seed, worst = 0.0;
  const $real = (x: number) => 0.5 + 0.4 * Math.sin((x * 2 * Math.PI) / n);
  for (let t = 0; t < steps; t++) {
    s = nextRand(s);
    const x = Math.floor(s / 512) % n;
    const phi: float[] = [];
    let guess = 0.0;
    for (let k = 0; k < feats; k++) {
      phi.push(Math.max(0.0, 1 - Math.abs(x / gap - k)));
      guess += w[k] * phi[k];
    }
    const err = 0.5 + 0.4 * Math.sin((x * 2 * Math.PI) / n) - guess;
    for (let k = 0; k < feats; k++) w[k] += 0.4 * err * phi[k];
    const $v = (q: number) => w.reduce((a, u, k) => a + u * Math.max(0, 1 - Math.abs(q / gap - k)), 0);
    if (t < 5 || t % 24 === 23) $(`場所 ${x} でのずれは ${f(err)}。重なっている山の重みだけを直す。`, Plot("価値(灰色は本当の値)", { line: { i: [curve($real, 0, n - 1, 60)], d: [curve($v, 0, n - 1, 60)] }, pt: { c: [[x, $real(x)]] } }), Plot("特徴の山(高さは重み)", { line: { p: w.map((u, k) => [[Math.max(0, (k - 1) * gap), k ? 0 : u], [k * gap, u], [Math.min(n - 1, (k + 1) * gap), k < feats - 1 ? 0 : u]]), i: [[[0, 1], [n - 1, 1]]] } }), { 学んだ回数: t + 1 });
  }
  for (let x = 0; x < n; x++) {
    let guess = 0.0;
    for (let k = 0; k < feats; k++) guess += w[k] * Math.max(0.0, 1 - Math.abs(x / gap - k));
    worst = Math.max(worst, Math.abs(0.5 + 0.4 * Math.sin((x * 2 * Math.PI) / n) - guess));
  }
  return worst;
}

export const card: Card = {
  id: "linear-value-approximation",
  name: "線形関数近似による価値の学習",
  category: "強化学習",
  sub: "価値ベース手法",
  cost: "1 歩が O(特徴の数)",
  summary: "場所ごとに表を持たず、いくつかの特徴の重み付きの和で価値を表して、似た場所でまとめて学ぶ。",
  about: [
    "場所が何億もあると、表には書けないし、一度も行ったことのない場所の価値は分からない。1959 年、サミュエルのチェッカーの計算機は、「駒の数」などの特徴に重みを付けて盤面の価値を表し、自分と戦って重みを直した。深い学習が広まるまで、強いゲームの計算機の土台だった。",
  ],
  steps: [
    "場所を、いくつかの特徴の値で表す",
    "価値 = 重み × 特徴の合計、として予想する",
    "予想とのずれを、特徴の大きさに応じて重みに戻す",
  ],
  traits: [
    "長所: 行ったことのない場所でも予想できる",
    "注意: 特徴の選び方が悪いと、どれだけ学んでもずれる",
  ],
  legend: { c: "学んだ場所", d: "予想した価値", i: "本当の価値", p: "特徴の山" },
  big: true,
  input: () => [20, 5, 240, 4],
  main: linearValue,
  check: (out: float) => out < 0.12,
};

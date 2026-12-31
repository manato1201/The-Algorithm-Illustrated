import { $, Plot, curve, f, near, sum, type Card, type int, type float, type Pt } from "../kit.ts";

function platt(xs: float[], ys: int[], steps: int, rate: float): float[] {
  let a = 2.0, b = 0.0;
  const n = xs.length;
  for (let t = 0; t <= steps; t++) {
    let ga = 0.0, gb = 0.0, loss = 0.0;
    for (let i = 0; i < n; i++) {
      const p = 1 / (1 + Math.exp(-(a * xs[i] + b)));
      ga += ((p - ys[i]) * xs[i]) / n;
      gb += (p - ys[i]) / n;
      if (ys[i] === 1) loss -= Math.log(p) / n;
      else loss -= Math.log(1 - p) / n;
    }
    if (t < 5 || t % 10 === 0) $(t === 0 ? `初めの曲線は急すぎて、自信を持ちすぎている。はずれの大きさは ${f(loss)}。` : `${t} 回目。傾き ${f(a)}、切片 ${f(b)}。はずれの大きさは ${f(loss)}。`, Plot("点数(横)と、確率(縦)", { line: { p: [curve((x) => 1 / (1 + Math.exp(-2 * x)), -4.5, 4, 50)], c: [curve((x) => 1 / (1 + Math.exp(-(a * x + b))), -4.5, 4, 50)] }, pt: { d: xs.flatMap((x, i) => (ys[i] ? [[x, 1] as Pt] : [])), s: xs.flatMap((x, i) => (ys[i] ? [] : [[x, 0] as Pt])) }, box: [-4.5, -0.1, 4, 1.1] }), { 点数2の確率: `${Math.round(100 / (1 + Math.exp(-(a * 2 + b))))}%` });
    a -= rate * ga;
    b -= rate * gb;
  }
  return [a, b];
}

export const card: Card = {
  id: "platt-scaling-calibration",
  name: "確率の目盛りを合わせる(プラットスケーリング)",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "O(データ × 回数)",
  summary: "予想の点数を S 字の曲線に通して、「70% と言ったときは本当に 7 割が当たる」ように直す。",
  about: [
    "サポートベクターマシンの出す点数は、大きいほど自信がある、というだけで確率ではない。1999 年、プラットは、点数に傾きと切片の 2 つだけを学んだ S 字の曲線をかぶせれば、確率として使えることを示した。いまの深い神経回路も自信を持ちすぎることが多く、同じ考えの温度の調整が使われている。",
  ],
  steps: [
    "取り置いたデータの、点数と正解を集める",
    "p = 1 ÷ (1 + e^(−(a × 点数 + b))) とおく",
    "正解の起こりやすさが最大になる a と b を、傾きで求める",
    "確率の区切りごとに、当たった割合と比べて確かめる",
  ],
  traits: [
    "変わらない物: 点数の順番。だから、並べ替えの良さは同じ",
  ],
  legend: { c: "いまの曲線", d: "正解のデータ", s: "不正解のデータ", p: "初めの曲線" },
  input: () => [[-4, -3, -2.4, -1.8, -1, -0.6, 0.2, 0.8, 1.2, 2, 2.6, 3.4], [0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1], 60, 0.5],
  main: platt,
  check: (out: float[], xs: float[], ys: int[]) => near(sum(xs.map((x, i) => 1 / (1 + Math.exp(-(out[0] * x + out[1]))) - ys[i])), 0, 0.05) && out[0] > 0,
};

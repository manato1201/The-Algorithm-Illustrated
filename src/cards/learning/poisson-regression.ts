import { $, Plot, curve, f, near, sum, type Card, type int, type float, type Pt } from "../kit.ts";

function poisson(xs: float[], ys: float[], steps: int): float[] {
  let a = 1.0, b = 0.0;
  for (let t = 0; t < steps; t++) {
    let ga = 0.0, gb = 0.0, haa = 0.0, hab = 0.0, hbb = 0.0;
    for (let i = 0; i < xs.length; i++) {
      const m = Math.exp(a + b * xs[i]);
      ga += ys[i] - m;
      gb += (ys[i] - m) * xs[i];
      haa += m;
      hab += m * xs[i];
      hbb += m * xs[i] * xs[i];
    }
    $(`${t + 1} 回目。見込み = e^(${f(a)} + ${f(b)}x)。x が 1 増えると ${f(Math.exp(b))} 倍。`, Plot("回数", { line: { c: [curve((x) => Math.exp(a + b * x), 0, 6.2, 50)], p: xs.map((x, i) => [[x, ys[i]], [x, Math.exp(a + b * x)]] as Pt[]) }, pt: { i: xs.map((x, i) => [x, ys[i]] as Pt) }, box: [0, 0, 6.2, 16] }), { 差の合計: f(ga, 3) });
    const det = haa * hbb - hab * hab;
    a += (hbb * ga - hab * gb) / det;
    b += (haa * gb - hab * ga) / det;
  }
  return [a, b];
}

export const card: Card = {
  id: "poisson-regression",
  name: "ポアソン回帰(回数を予想する)",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "O(データ × 特徴² × 回数)",
  summary: "「1 日に何回起こるか」のような 0 以上の回数を、対数の世界でまっすぐな線を当てて予想する。",
  about: [
    "回数にふつうの直線を当てると、予想がマイナスになったり、多い日ほど揺れが大きいことを無視したりする。1972 年、ネルダーとウェダーバーンは、直線の予想と、データの散らばり方とを、つなぎの関数で結び付ける「一般化線形モデル」にまとめ、回数も割合も同じ手順で解けるようにした。",
  ],
  steps: [
    "見込みの回数 = e^(a + b × x) とおく",
    "見込みと実際の差から、傾きを出す",
    "見込みの回数を重みにした式を解いて、a と b を直す(ニュートン法)",
    "動かなくなったら終わり",
  ],
  traits: [
    "係数の読み方: x が 1 増えると、回数が e^b 倍になる",
  ],
  legend: { c: "いまの曲線", p: "見込みとの差", i: "データ" },
  input: () => [[0, 1, 2, 3, 4, 5, 6], [1, 2, 2, 4, 5, 9, 13], 7],
  main: poisson,
  check: (out: float[], xs: float[], ys: float[]) => near(sum(ys.map((y, i) => y - Math.exp(out[0] + out[1] * xs[i]))), 0, 1e-4),
};

import { $, Bars, f, range, type Card, type float } from "../kit.ts";

function reinhard(light: float[], key: float): float[] {
  let logSum = 0.0;
  for (const v of light) logSum += Math.log(v + 0.0001);
  const mean = Math.exp(logSum / light.length), out: float[] = [];
  $(`明るさの対数の平均は ${f(mean)}。これが ${key} になるように倍率を決める。`, Bars("もとの明るさ", light, {}), { 倍率: f(key / mean) });
  for (let i = 0; i < light.length; i++) {
    const x = (light[i] * key) / mean;
    out.push(x / (1 + x));
    $(`明るさ ${light[i]} は、倍率を掛けて ${f(x)}、縮めて ${f(out[i])}。${x > 1 ? "切り捨てなら白くつぶれる所。" : ""}`, Bars("もとの明るさ", light, { c: i }), Bars("切り捨てた場合(%)", light.map((v) => Math.round(Math.min(1, (v * key) / mean) * 100)), { s: range(light.length).filter((k) => (light[k] * key) / mean > 1) }), Bars("画面の明るさ(%)", range(light.length).map((k) => Math.round((out[k] ?? 0) * 100)), { d: range(i), c: i }), { 倍率: f(key / mean) });
  }
  return out;
}

export const card: Card = {
  id: "reinhard-tone-mapping",
  name: "ラインハルトのトーンマッピング",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "1 画素が O(1)",
  summary: "x ÷ (1 + x) で、どんなに明るい光も 1 より小さく収め、明るい所の模様を残す。",
  about: [
    "太陽と日かげの明るさは 10 万倍も違うのに、画面は数百倍しか表せない。1 を超えた所を切り捨てると、空が真っ白につぶれる。2002 年、ラインハルトたちは、写真の現像の考えから、暗い所はそのまま、明るい所ほど強く縮める簡単な式を示した。",
  ],
  steps: [
    "画面の明るさの(対数の)平均を求める",
    "平均がちょうどよい灰色になるように倍率を掛ける",
    "x ÷ (1 + x) で 0〜1 に収める",
  ],
  traits: [
    "性質: 暗い所はほぼそのまま、明るさの順は変わらない",
    "弱点: 全体がやや眠い色になる(映画風の曲線で補う)",
  ],
  legend: { s: "1 で切り捨てた", d: "トーンマッピング", c: "いまの画素" },
  input: () => [[0.02, 0.05, 0.1, 0.3, 0.6, 1, 2, 5, 12, 40], 0.18],
  main: reinhard,
  check: (out: float[]) => out.every((v, i) => v < 1 && (i === 0 || v > out[i - 1])),
};

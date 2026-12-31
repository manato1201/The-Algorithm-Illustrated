import { $, Heat, Plot, f, series, type Card, type int, type float } from "../kit.ts";

function toon(n: int, edge: float[], soft: float): float[] {
  const out: float[] = [], $a: number[] = [];
  for (let i = 0; i < n; i++) {
    const v = Math.max(0.0, Math.sin((Math.PI * i) / (n - 1)));
    let c = 0.2;
    for (const e of edge) {
      const t = Math.max(0.0, Math.min(1.0, (v - e + soft) / (2 * soft)));
      c += 0.4 * t * t * (3 - 2 * t);
    }
    out.push(Math.round(c * 1e6) / 1e6);
    $a.push(v);
    if (i % 2 === 1) $(`明るさ ${f(v)} は「${c < 0.3 ? "暗い" : c < 0.9 ? "中間" : "明るい"}」の段。`, Plot("明るさ(横は面の位置)", { line: { i: [series($a)], d: [series(out)], p: edge.map((e) => [[0, e], [n, e]]) }, pt: { c: [[i, c]] } }), Heat("塗った色", [$a, out], { c: [[0, i], [1, i]] }, 0, 1));
  }
  return out;
}

export const card: Card = {
  id: "toon-ramp-shading",
  name: "トゥーンシェーディング",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "1 点が O(1)",
  summary: "なめらかな明るさを 2〜3 段に切り分け、アニメのような塗り分けの影を作る。",
  about: [
    "本物そっくりに描くだけが絵ではない。1998 年ごろ、手描きのアニメと立体を混ぜる研究の中で、明るさを段の表で引き直すだけの方法が広まった。境目の位置と幅を絵描きが決められるので、「影の色を絵の具で選ぶ」ような使い方ができる。",
  ],
  steps: [
    "ふつうに、面の向きと光の内積を求める",
    "明るさを、段の表で引き直す(暗・中・明)",
    "境目は、少しだけ幅を持たせてなめらかにする",
  ],
  traits: [
    "輪郭線: 裏返した少し大きい形を黒で描く、向きの急な所を探す",
    "調整: 影に別の色を混ぜると、くすまない",
  ],
  legend: { i: "なめらかな明るさ", d: "段に分けた明るさ", c: "いまの点", p: "境目" },
  input: () => [24, [0.35, 0.8], 0.04],
  main: toon,
  check: (out: float[]) => out.filter((v) => v !== 0.2 && v !== 0.6 && v !== 1).length < 6,
};

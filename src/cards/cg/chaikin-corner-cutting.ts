import { $, Plane, type Card, type int, type float } from "../kit.ts";

function chaikin(p: float[][], rounds: int): float[][] {
  let now: float[][] = [];
  for (const q of p) now.push([...q]);
  for (let t = 1; t <= rounds; t++) {
    const next: float[][] = [];
    for (let i = 0; i + 1 < now.length; i++) {
      const a = now[i], b = now[i + 1];
      next.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      next.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    $(`${t} 回目。それぞれの辺に、1:3 と 3:1 の点を打つ。`, Plane("曲線", { box: [-0.5, -0.5, 9.8, 6.8], line: { i: [p, now] }, pt: { c: next } }), { 点の数: next.length });
    now = next;
    $(`新しい点をつなぐ。角が切り落とされて、${t > 2 ? "ほとんど曲線に見える" : "少し丸くなった"}。`, Plane("曲線", { box: [-0.5, -0.5, 9.8, 6.8], line: { i: [p], d: [now] } }), { 点の数: now.length });
  }
  return now;
}

export const card: Card = {
  id: "chaikin-corner-cutting",
  name: "チャイキンの角切り",
  category: "CG・3Dレンダリング",
  sub: "ジオメトリ処理",
  cost: "1 回が O(点の数)",
  summary: "それぞれの辺の 4 分の 1 と 4 分の 3 の点をつなぎ直すことをくり返し、折れ線をなめらかな曲線にする。",
  about: [
    "1974 年、チャイキンは、曲線を速く描く方法として「角を切り落とし続ける」だけの手順を発表した。のちに、できる曲線が 2 次の B スプラインとぴったり同じだと分かった。式を知らなくても、足し算と 4 で割ることだけで、何度でも細かくできる。立体の面を細かくする方法の原形。",
  ],
  steps: [
    "となり合う 2 点の間に、1:3 と 3:1 の点を作る",
    "もとの点を捨て、新しい点をつなぐ",
    "ほしい細かさまでくり返す",
  ],
  traits: [
    "点の数: 1 回で約 2 倍",
    "性質: もとの折れ線の内側に収まる",
  ],
  legend: { i: "もとの折れ線", c: "新しい点", d: "できた線" },
  input: () => [[[0, 0], [1, 5], [4, 6], [6, 1], [9, 2], [9, 6]], 4],
  main: chaikin,
  check: (out: float[][]) => out.length === 66,
};

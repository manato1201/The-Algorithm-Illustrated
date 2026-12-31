import { $, Plane, Plot, f, nextRand, series, type Card, type int, type float } from "../kit.ts";

function autoencoder(n: int, rounds: int, rate: float, seed: int): float {
  const x: float[][] = [];
  let s = seed;
  for (let i = 0; i < n; i++) {
    const t = ((i / (n - 1)) * 2 - 1) * 2.4;
    s = nextRand(s);
    x.push([t * 0.8 + (s / 2147483647 - 0.5) * 0.5, t * 0.6 - (s / 2147483647 - 0.5) * 0.6]);
  }
  // 縮める側 e と、戻す側 d
  const e = [0.2, -0.3], d = [-0.2, 0.4], $h: number[] = [];
  let loss = 0.0;
  for (let t = 0; t <= rounds; t++) {
    const ge = [0.0, 0.0], gd = [0.0, 0.0];
    loss = 0;
    const $r: number[][] = [];
    for (const p of x) {
      const z = e[0] * p[0] + e[1] * p[1];
      const a = d[0] * z - p[0], b = d[1] * z - p[1];
      loss += (a * a + b * b) / n;
      const $q = $r.push([d[0] * z, d[1] * z]);
      gd[0] += a * z;
      gd[1] += b * z;
      ge[0] += (a * d[0] + b * d[1]) * p[0];
      ge[1] += (a * d[0] + b * d[1]) * p[1];
    }
    $h.push(loss);
    if (t < 6 || t % 5 === 0) $(`${t} 回目。2 つの数を 1 つに縮めて戻すと、ずれは ${f(loss, 3)}。`, Plane("元の点と、作り直した点", { box: [-2.8, -2.8, 2.8, 2.8], pt: { i: x, d: $r }, seg: { s: x.map((p, i) => [...p, ...$r[i]]), p: [[0, 0, e[0] * 1.8, e[1] * 1.8]] } }), Plot("ずれ(横は回数)", { line: { d: [series($h)], i: [[[0, 0], [rounds, 0]]] } }));
    for (let k = 0; k < 2; k++) {
      e[k] -= rate * ge[k];
      d[k] -= rate * gd[k];
    }
  }
  return loss;
}

export const card: Card = {
  id: "autoencoder-bottleneck",
  name: "オートエンコーダ",
  category: "機械学習",
  sub: "最適化基礎",
  cost: "1 回が O(部品のつながりの数)",
  summary: "細い通り道を通してから元に戻す練習をさせ、答えを教えなくても、データの大事な形だけを学ばせる。",
  about: [
    "写真を全部の画素で覚える必要はない。本当の違いは、もっと少ない数で表せるはずだ。1980 年代から、入力と同じものを出させ、途中をわざと細くするネットワークが考えられてきた。2006 年、ヒントンらが深くして見せた成果は、深層学習の再出発のきっかけの 1 つになった。",
  ],
  steps: [
    "入力を、少ない数(ここでは 1 つ)に縮める",
    "その数だけから、元の入力を作り直す",
    "作り直しのずれを、縮める側と戻す側の両方に伝えて直す",
  ],
  traits: [
    "まっすぐな計算だけなら: 主成分分析と同じ向きにたどり着く",
    "応用: 雑音取り、おかしなデータを見つける(戻せない物は変)",
  ],
  legend: { i: "データ", c: "いまの点", p: "縮める向き", d: "作り直した点", s: "ずれ" },
  big: true,
  input: () => [14, 60, 0.02, 5],
  main: autoencoder,
  check: (out: float) => out < 0.12,
};

import { $, Plane, Plot, f, grid, nextRand, series, type Card, type int, type float } from "../kit.ts";

function mds(want: float[][], steps: int, seed: int): float {
  const n = want.length, p: float[][] = [];
  let s = seed, stress = 0.0;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    const x = (s / 2147483647) * 2 - 1;
    s = nextRand(s);
    p.push([x, (s / 2147483647) * 2 - 1]);
  }
  const $h: number[] = [];
  for (let t = 1; t <= steps; t++) {
    const move = grid(n, 2, 0.0);
    stress = 0;
    const $far: number[][] = [], $near: number[][] = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const d = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) + 1e-9;
        const gap = want[i][j] - d;
        stress += (gap * gap) / 2;
        if (Math.abs(gap) > 0.05 && i < j) { const $q = (gap > 0 ? $near : $far).push([...p[i], ...p[j]]); }
        for (let k = 0; k < 2; k++) move[i][k] += (0.1 * gap * (p[i][k] - p[j][k])) / d;
      }
    }
    $h.push(stress);
    if (t < 8 || t % 4 === 0) $(`${t} 回目。ずれの合計は ${f(stress, 3)}。${stress > 0.05 ? "近すぎる組は離し、遠すぎる組は寄せる。" : "距離の表どおりの配置になった。"}`, Plane("地図", { box: [-3.6, -3.6, 3.6, 3.6], pt: { c: p }, seg: { s: $near, p: $far }, text: p.map((q, i) => [q[0] + 0.15, q[1] + 0.15, "ABCD"[i]]) }), Plot("ずれの合計(横は回数)", { line: { d: [series($h)], i: [[[0, 0], [steps, 0]]] } }));
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 2; k++) p[i][k] += move[i][k];
    }
  }
  return stress;
}

export const card: Card = {
  id: "multidimensional-scaling",
  name: "多次元尺度構成法(MDS)",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "1 回が O(点の数²)",
  summary: "「互いの距離」だけが分かっている物を、その距離をできるだけ守るように、平らな地図に並べる。",
  about: [
    "都市の間の距離の表だけから、地図を描けるだろうか。1952 年のトーガソン、1964 年のクラスカルたちは、似ている度合いの表から点の配置を作る方法をまとめた。味やブランドの「似ている・似ていない」を地図にして眺めるなど、心理学や市場の調査で広く使われる。",
  ],
  steps: [
    "点をでたらめに置く",
    "いまの距離と、本当の距離のずれを見る",
    "遠すぎれば引き寄せ、近すぎれば押し離す",
    "ずれが減らなくなるまでくり返す",
  ],
  traits: [
    "分からないこと: 地図の向きと、裏表",
    "注意: 本当の次元が高いと、平らには収めきれない",
  ],
  legend: { c: "点の場所", p: "縮めたい組", s: "広げたい組", d: "ずれの合計" },
  big: true,
  input: () => [[[0, 3, 5, 4], [3, 0, 4, 5], [5, 4, 0, 3], [4, 5, 3, 0]], 40, 3],
  main: mds,
  check: (out: float) => out < 0.02,
};

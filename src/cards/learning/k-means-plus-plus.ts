import { $, Bars, INF, Plane, fill, nextRand, range, type Card, type int } from "../kit.ts";

function seeds(p: int[][], k: int, seed: int): int[] {
  let s = nextRand(seed);
  const center = [s % p.length], near2 = fill(p.length, INF);
  $(`1 つ目の中心は、くじで ${center[0]} 番。`, Plane("データと中心", { pt: { i: p, d: center.map((c) => p[c]) } }));
  while (center.length < k) {
    const c = center[center.length - 1];
    let total = 0;
    for (let i = 0; i < p.length; i++) {
      near2[i] = Math.min(near2[i], (p[i][0] - p[c][0]) * (p[i][0] - p[c][0]) + (p[i][1] - p[c][1]) * (p[i][1] - p[c][1]));
      total += near2[i];
    }
    $("いちばん近い中心までの距離の 2 乗が、選ばれやすさになる。", Plane("データと中心", { circ: { c: p.map((q, i) => [q[0], q[1], Math.sqrt(near2[i]) / 9]) }, pt: { i: p, d: center.map((v) => p[v]) } }), Bars("選ばれやすさ", near2, { c: range(p.length).filter((i) => near2[i] > 0) }));
    s = nextRand(s);
    let ball = s % total, i = 0;
    while (ball >= near2[i]) {
      ball -= near2[i];
      i++;
    }
    center.push(i);
    $(`くじで ${i} 番が選ばれた。`, Plane("データと中心", { pt: { i: p, d: center.map((v) => p[v]) } }), Bars("選ばれやすさ", near2, { d: i }));
  }
  return center;
}

export const card: Card = {
  id: "k-means-plus-plus",
  name: "k-means++ の初期値",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "O(k n)",
  summary: "前の中心から遠いデータほど選ばれやすいくじで、離れた初期値を選ぶ。",
  about: [
    "k-means は、初めの中心がかたよると、ひどい分け方のまま止まる。「いまある中心から遠い点ほど選ばれやすく」すれば、自然に散らばった初期値になる。2007 年に、これだけで平均的なよさが保証されることが示された。",
  ],
  steps: [
    "1 つ目の中心を、くじで選ぶ",
    "各データから、いちばん近い中心までの距離の 2 乗を求める",
    "その値に比例した確率で、次の中心を選ぶ。k 個になるまで続ける",
  ],
  traits: [
    "保証: 平均して最適の O(log k) 倍以内",
    "いちばん遠い点を選ばない理由: 外れた点ばかり選んでしまうから",
  ],
  legend: { d: "選んだ中心", c: "選ばれやすさ" },
  big: true,
  input: () => [[[1, 1], [2, 2], [1, 2], [8, 8], [9, 8], [8, 9], [9, 1], [8, 2]], 3, 21],
  main: seeds,
  check: (out: int[]) => new Set(out.map((v) => [0, 0, 0, 1, 1, 1, 2, 2][v])).size === 3,
};

import { $, Heat, grid, type Card, type int } from "../kit.ts";

function fxaa(n: int, limit: int): int {
  const img = grid(n, n, 0), out = grid(n, n, 0);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      img[y][x] = x * 2 + 1 > y * 3 - 3 ? 9 : 0;
      out[y][x] = img[y][x];
    }
  }
  let edges = 0;
  const $on: number[][] = [];
  $("できあがった絵。斜めの縁が階段になっている。", Heat("もとの絵", img, {}, 0, 9));
  for (let y = 1; y < n - 1; y++) {
    for (let x = 1; x < n - 1; x++) {
      const up = img[y - 1][x], down = img[y + 1][x], left = img[y][x - 1], right = img[y][x + 1], me = img[y][x];
      const high = Math.max(me, Math.max(Math.max(up, down), Math.max(left, right)));
      const low = Math.min(me, Math.min(Math.min(up, down), Math.min(left, right)));
      if (high - low < limit) continue;
      edges++;
      const v = Math.abs(up + down - 2 * me), h = Math.abs(left + right - 2 * me);
      let dy = 0, dx = 0;
      if (v >= h) dy = Math.abs(up - me) > Math.abs(down - me) ? -1 : 1;
      else dx = Math.abs(left - me) > Math.abs(right - me) ? -1 : 1;
      out[y][x] = Math.floor((me * 2 + img[y + dy][x + dx]) / 3);
      $on.push([y, x]);
      if (edges % 2 === 1) $(`(${y}, ${x}) はまわりとの差が ${high - low}。${dy !== 0 ? "上下" : "左右"}のとなりと 2 : 1 で混ぜて ${out[y][x]} にする。`, Heat("もとの絵", img, { c: [[y, x]], p: [[y + dy, x + dx]] }, 0, 9), Heat("なめらかにした絵", out, { d: [...$on] }, 0, 9), { 縁の画素: edges });
    }
  }
  return edges;
}

export const card: Card = {
  id: "fxaa-edge-antialiasing",
  name: "FXAA(輪郭を探してぼかす)",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "O(画素数)",
  summary: "描き終わった絵だけを見て、明るさが急に変わる向きを探し、縁に沿って混ぜて、ぎざぎざを消す。",
  about: [
    "画素を何度も計算し直す方法は、記憶も時間も何倍もかかる。2009 年ごろ、できあがった絵の明るさの差だけを頼りに縁をなめらかにする方法が発表された。どんな描き方の絵にも後から 1 回かけるだけで済むので、力の弱い機械でも使えた。細かい模様が少しぼけるのが代わりの代金。",
  ],
  steps: [
    "画素とまわりの明るさの差を求める。小さければ何もしない",
    "縦の変化と横の変化を比べ、縁の向きを決める",
    "縁をまたぐ向きのとなりと、少し混ぜる",
  ],
  traits: [
    "計算量: ほとんどの画素は、最初の差だけで終わる",
    "弱点: 文字のような細い線もぼける",
  ],
  legend: { c: "縁の画素", p: "混ぜる相手", d: "なめらかになった画素" },
  input: () => [9, 3],
  main: fxaa,
  check: (out: int) => out > 8,
};

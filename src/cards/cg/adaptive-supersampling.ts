import { $, Heat, grid, type Card, type int } from "../kit.ts";

function adaptive(n: int, k: int): int {
  const img = grid(n, n, 0.0);
  let samples = 0;
  // 円の中が 1、外が 0
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const dx = x + 0.5 - 5.9, dy = y + 0.5 - 6.1;
      img[y][x] = dx * dx + dy * dy < 20 ? 1 : 0;
      samples++;
    }
  }
  const $v = () => img.map((r) => r.map((q) => Math.round(q * 9)));
  $(`1 画素に 1 点だけ調べた。縁がぎざぎざしている。`, Heat("明るさ(0〜9)", $v(), {}, 0, 9), { 調べた点: samples });
  const edge: int[][] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let diff = false;
      for (const [dy, dx] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
        const a = y + dy, b = x + dx;
        if (a >= 0 && b >= 0 && a < n && b < n && Math.abs(img[a][b] - img[y][x]) > 0.5) diff = true;
      }
      if (diff) edge.push([y, x]);
    }
  }
  $(`となりと色が大きく違う画素は ${edge.length} 個だけ。`, Heat("明るさ(0〜9)", $v(), { c: edge }, 0, 9), { 調べた点: samples });
  for (let i = 0; i < edge.length; i++) {
    const [y, x] = edge[i];
    let hit = 0;
    for (let a = 0; a < k; a++) {
      for (let b = 0; b < k; b++) {
        const dx = x + (b + 0.5) / k - 5.9, dy = y + (a + 0.5) / k - 6.1;
        if (dx * dx + dy * dy < 20) hit++;
        samples++;
      }
    }
    img[y][x] = hit / (k * k);
    if (i % 5 === 4 || i === edge.length - 1) $(`印の画素を ${k * k} 点ずつ調べ直す。いまの画素は ${hit} 点が円の中。`, Heat("明るさ(0〜9)", $v(), { c: [[y, x]], d: edge.slice(0, i) }, 0, 9), { 調べた点: samples, "全部を細かく調べたら": n * n * k * k });
  }
  return samples;
}

export const card: Card = {
  id: "adaptive-supersampling",
  name: "適応的なスーパーサンプリング",
  category: "CG・3Dレンダリング",
  sub: "可視性・最適化",
  cost: "O(画素数 + 境目 × 点数)",
  summary: "まず 1 点ずつ調べ、となりと色が大きく違う画素だけを細かく調べ直して、縁だけをなめらかにする。",
  about: [
    "全部の画素を 16 点ずつ調べれば縁はきれいになるが、16 倍の時間がかかる。しかし、ぎざぎざが見えるのは物の境目だけ。1980 年、ウィッテッドは、色の違う所だけを細かく分けて光線を飛ばす方法を使った。少ない手間で、ほとんど同じ見た目になる。",
  ],
  steps: [
    "1 画素に 1 点だけ調べる",
    "上下左右の色が大きく違う画素に印を付ける",
    "印の画素だけ、4 × 4 点を調べて平均する",
  ],
  traits: [
    "計算量: 境目の画素だけが重くなる",
    "弱点: 1 点で見落とした細い線は、見つからない",
  ],
  legend: { c: "調べ直す画素", d: "なめらかになった縁" },
  input: () => [12, 4],
  main: adaptive,
  check: (out: int) => out < 12 * 12 * 16 / 2,
};

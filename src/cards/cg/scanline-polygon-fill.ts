import { $, Plane, Table, f, grid, range, sortAsc, type Card, type int, type float } from "../kit.ts";

function polygonFill(p: int[][], h: int, w: int): int {
  const img = grid(h, w, 0);
  let count = 0;
  for (let y = 0; y < h; y++) {
    const mid = y + 0.5, xs: float[] = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      if (a[1] <= mid !== b[1] <= mid) xs.push(a[0] + ((mid - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
    }
    sortAsc(xs);
    const $new: number[][] = [];
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = 0; x < w; x++) {
        if (x + 0.5 >= xs[k] && x + 0.5 < xs[k + 1]) {
          img[y][x] = 1;
          count++;
          $new.push([y, x]);
        }
      }
    }
    $(`${y} 行目。交点は ${xs.map((v) => f(v, 1)).join("、")}。${xs.length / 2} つの区間を塗る。`, Table("画素", img.map((r) => r.map(() => "")), { c: $new, d: range(h * w).map((i) => [Math.floor(i / w), i % w]).filter(([a, b]) => a < y && img[a][b]) }), Plane("多角形と、いまの行", { box: [0, 0, 12, 9], poly: { i: [p.map(([a, b]) => [a, 9 - b])] }, seg: { c: [[0, 9 - mid, 12, 9 - mid]] }, pt: { p: xs.map((x) => [x, 9 - mid]) } }), { 塗った画素: count });
  }
  return count;
}

export const card: Card = {
  id: "scanline-polygon-fill",
  name: "走査線による多角形の塗りつぶし",
  category: "CG・3Dレンダリング",
  sub: "ジオメトリ処理",
  cost: "O(高さ × 辺の数)",
  summary: "横の線を 1 行ずつ動かし、辺との交点を左から並べて、1 つ目と 2 つ目の間、3 つ目と 4 つ目の間を塗る。",
  about: [
    "1 画素ずつ「中か外か」を調べると、画素の数だけ計算がいる。1967 年、ワイリーたちは、1 行の中では辺を越えるたびに内と外が入れ替わることを使った。へこんだ形も穴のある形も、交点を並べて 1 つおきに塗るだけで正しく塗れる。文字の描画の基本でもある。",
  ],
  steps: [
    "行ごとに、横の線と交わる辺を集める",
    "交点の x を小さい順に並べる",
    "1 番目と 2 番目、3 番目と 4 番目…の間を塗る",
  ],
  traits: [
    "速くする工夫: 交わる辺の表を、行ごとに少しだけ直す",
    "注意: 頂点を 2 度数えないよう、辺の上の端は含めない",
  ],
  legend: { c: "いまの行の塗った所", d: "塗り終わった所", p: "交点" },
  input: () => [[[1, 0], [6, 4], [11, 0], [11, 9], [6, 6], [1, 9]], 9, 12],
  main: polygonFill,
  check: (out: int) => out === 10 * 9 - 10 * 4 / 2 - 10 * 3 / 2,
};

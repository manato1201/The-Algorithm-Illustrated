import { $, Plane, Table, f, near, range, type Card, type int, type float } from "../kit.ts";

function moments(img: int[][]): float[] {
  let m = 0, mx = 0, my = 0;
  for (let y = 0; y < img.length; y++) {
    for (let x = 0; x < img[0].length; x++) {
      m += img[y][x];
      mx += img[y][x] * x;
      my += img[y][x] * y;
    }
    $(`${y} 行目まで足した。`, Table("図形", img, { c: range(img[0].length).map((x) => [y, x]) }), { 広さ: m, 横の合計: mx, 縦の合計: my });
  }
  const cx = mx / m, cy = my / m;
  let a = 0.0, b = 0.0, c = 0.0;
  for (let y = 0; y < img.length; y++) {
    for (let x = 0; x < img[0].length; x++) {
      a += img[y][x] * (x - cx) * (x - cx);
      b += img[y][x] * (x - cx) * (y - cy);
      c += img[y][x] * (y - cy) * (y - cy);
    }
  }
  const $pt = img.flatMap((r, y) => range(r.length).filter((x) => r[x]).map((x) => [x, -y]));
  $(`合計を広さで割ると、重心は (${f(cx)}, ${f(cy)})。`, Plane("図形を点で見る", { pt: { i: $pt, d: [[cx, -cy]] } }), { 広さ: m });
  const angle = (Math.atan2(2 * b, a - c) / 2) * (180 / Math.PI);
  $(`散らばり方から、長い向きは ${f(angle, 1)} 度(下向き)。`, Plane("図形を点で見る", { pt: { i: $pt, d: [[cx, -cy]] }, seg: { p: [[cx - 3.5 * Math.cos((angle * Math.PI) / 180), -cy + 3.5 * Math.sin((angle * Math.PI) / 180), cx + 3.5 * Math.cos((angle * Math.PI) / 180), -cy - 3.5 * Math.sin((angle * Math.PI) / 180)]] } }), { 横の散らばり: f(a), 縦の散らばり: f(c), 斜めの散らばり: f(b) });
  return [cx, cy, angle];
}

export const card: Card = {
  id: "image-moments",
  name: "画像モーメント",
  category: "コンピュータビジョン",
  sub: "エッジ・特徴検出",
  cost: "O(画素数)",
  summary: "画素の座標を掛けて足した合計から、図形の広さ・重心・傾きを求める。",
  about: [
    "工場で部品をつかむロボットは、部品の場所と向きを知りたい。画素を「重さ」と考えると、物理の重心や慣性の式がそのまま使える。1962 年にフーは、位置や大きさや回転によらない組み合わせも見つけた。",
  ],
  steps: [
    "値の合計が広さ、座標を掛けた合計から重心を求める",
    "重心からの離れ方の 2 乗の合計を求める",
    "その 3 つの値から、長い向きの角度を計算する",
  ],
  traits: [
    "計算量: 画像を 1 回か 2 回見るだけ",
    "発展: フーの 7 つの不変モーメント",
  ],
  legend: { c: "読んでいる行", d: "重心", p: "長い向き" },
  input: () => [[[0, 0, 0, 0, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0, 0], [0, 0, 1, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 1, 0, 0], [0, 0, 0, 0, 1, 1, 1, 0], [0, 0, 0, 0, 0, 1, 1, 0], [0, 0, 0, 0, 0, 0, 0, 0]]],
  main: moments,
  check: (out: float[]) => near(out[0], 3.5) && near(out[1], 3.5) && near(out[2], 45),
};

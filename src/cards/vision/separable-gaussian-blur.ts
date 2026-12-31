import { $, Heat, Table, f, grid, near, range, sum, type Card, type int, type float } from "../kit.ts";

function separableBlur(img: int[][]): float[][] {
  const h = img.length, w = img[0].length, weight = [1, 2, 1], mid = grid(h, w, 0.0), out = grid(h, w, 0.0);
  $("明るい点が 2 つある画像。重みは 1, 2, 1。", Heat("横にぼかした画像", img, undefined, 0, 8), Table("もとの値", img));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      for (let k = 0; k < 3; k++) {
        const u = Math.min(w - 1, Math.max(0, x + k - 1));
        mid[y][x] += (weight[k] * img[y][u]) / 4;
      }
    }
    if (sum(img[y])) $(`${y} 行目を横にぼかした。横に広がった。`, Heat("横にぼかした画像", mid, { c: range(w).map((x) => [y, x]) }, 0, 8), Table("横だけぼかした値", mid.map((r) => r.map((v) => f(v)))));
  }
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      for (let k = 0; k < 3; k++) {
        const v = Math.min(h - 1, Math.max(0, y + k - 1));
        out[y][x] += (weight[k] * mid[v][x]) / 4;
      }
    }
    if (x > 1) $(`${x} 列目を縦にぼかした。`, Heat("横にぼかした画像", mid, { c: range(h).map((y) => [y, x]) }, 0, 8), Heat("縦にもぼかした画像", out, { c: range(h).map((y) => [y, x]) }, 0, 5));
  }
  $("1 画素に 9 回かかる計算が、3 + 3 = 6 回で済んだ。", Heat("縦にもぼかした画像", out, undefined, 0, 5), Table("できた値", out.map((r) => r.map((v) => f(v))), { d: [[3, 3], [5, 5]] }));
  return out;
}

export const card: Card = {
  id: "separable-gaussian-blur",
  name: "分離型ガウスぼかし",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(画素数 × 幅)",
  summary: "2 次元のぼかしを、横だけのぼかしと縦だけのぼかしに分けて、計算を大きく減らす。",
  about: [
    "釣りがね形のぼかしは自然で美しいが、21×21 のぼかしなら 1 画素に 441 回も掛け算がいる。釣りがね形は「横の形 × 縦の形」に分けられるので、横に 21 回、縦に 21 回で同じ結果になる。画面のぼかし効果の基本になっている。",
  ],
  steps: [
    "1 次元の重みを用意する(1, 2, 1 など)",
    "まず、行ごとに横だけぼかす",
    "その結果を、列ごとに縦だけぼかす",
  ],
  traits: [
    "計算量: 幅 k なら、k² 回が 2k 回に減る",
    "条件: 分けられる形のフィルタだけ。円の形のぼかしは分けられない",
  ],
  legend: { c: "いまぼかした行や列", d: "できた画像" },
  input: () => [[[0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 16, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 16, 0], [0, 0, 0, 0, 0, 0, 0]]],
  main: separableBlur,
  check: (out: float[][]) => near(out[3][3], 4) && near(out[2][2], 1) && near(out[2][3], 2),
};

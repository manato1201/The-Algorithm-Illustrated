import { $, Heat, f, grid, near, type Card, type int, type float } from "../kit.ts";

function bilinear(img: int[][], n: int): float[][] {
  const m = img.length, out = grid(n, n, 0.0);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const v = (y * (m - 1)) / (n - 1), u = (x * (m - 1)) / (n - 1);
      const j = Math.min(m - 2, Math.floor(v)), i = Math.min(m - 2, Math.floor(u));
      const a = v - j, b = u - i;
      const up = img[j][i] * (1 - b) + img[j][i + 1] * b;
      const down = img[j + 1][i] * (1 - b) + img[j + 1][i + 1] * b;
      out[y][x] = up * (1 - a) + down * a;
      if ((x + y * n) % 3 === 1) $(`もとの画像の (${f(v, 1)}, ${f(u, 1)}) に当たる。上は ${f(up, 1)}、下は ${f(down, 1)}、混ぜて ${f(out[y][x], 1)}。`, Heat("もとの画像", img, { c: [[j, i], [j, i + 1], [j + 1, i], [j + 1, i + 1]] }, 0, 10), Heat("拡大した画像", out, { d: [[y, x]] }, 0, 10));
    }
  }
  $("3×3 が、なめらかな 7×7 になった。", Heat("もとの画像", img, undefined, 0, 10), Heat("拡大した画像", out, undefined, 0, 10));
  return out;
}

export const card: Card = {
  id: "bilinear-interpolation",
  name: "双線形補間",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(出力の画素数)",
  summary: "近い 4 つの画素を距離で混ぜ合わせ、画像をなめらかに拡大する。",
  about: [
    "画像を大きくすると、もとにはない場所の色が必要になる。いちばん近い画素をそのまま使うと、階段のようなぎざぎざになる。横に 2 回、縦に 1 回、まっすぐな線でつなぐだけで、なめらかな色が得られる。GPU は、これを回路で行っている。",
  ],
  steps: [
    "新しい画素が、もとの画像のどこに当たるかを求める",
    "囲んでいる 4 画素を、横方向に混ぜる",
    "その 2 つを、縦方向に混ぜる",
  ],
  traits: [
    "計算量: 1 画素に 3 回の混ぜ合わせ",
    "弱点: 大きく拡大するとぼやける。もっとくっきりさせるには双三次補間",
  ],
  legend: { c: "使った 4 画素", d: "求めた画素" },
  input: () => [[[1, 9, 4], [5, 3, 8], [9, 2, 6]], 7],
  main: bilinear,
  check: (out: float[][]) => near(out[0][0], 1) && near(out[6][6], 6) && near(out[0][3], 9) && near(out[3][0], 5) && near(out[1][1], (4 * 1 + 2 * 9 + 2 * 5 + 3) / 9),
};

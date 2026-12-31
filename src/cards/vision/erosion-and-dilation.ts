import { $, Table, grid, range, sum, type Card, type int, type bool } from "../kit.ts";

function morph(img: int[][], grow: bool): int[][] {
  const h = img.length, w = img[0].length, out = grid(h, w, 0);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let count = img[y][x];
      if (y > 0) count += img[y - 1][x];
      if (y < h - 1) count += img[y + 1][x];
      if (x > 0) count += img[y][x - 1];
      if (x < w - 1) count += img[y][x + 1];
      out[y][x] = grow ? (count > 0 ? 1 : 0) : count === 5 ? 1 : 0;
    }
    const $done = img.map((r, j) => (j <= y ? out[j] : r)), $m = (p: (j: number, i: number) => boolean) => range(h).flatMap((j) => range(w).filter((i) => p(j, i)).map((i) => [j, i]));
    if (y > 0) $(grow ? `膨張: ${y} 行目まで。上下左右に白があれば、白にする。` : `収縮: ${y} 行目まで。上下左右がすべて白の所だけ残す。`, Table("画像", $done, { s: $m((j, i) => j <= y && img[j][i] > out[j][i]), p: $m((j, i) => j <= y && img[j][i] < out[j][i]), c: $m((j, i) => j <= y && img[j][i] + out[j][i] === 2) }));
  }
  return out;
}
function erodeDilate(img: int[][]): int[][] {
  const thin = morph(img, false);
  return morph(thin, true);
}

export const card: Card = {
  id: "erosion-and-dilation",
  name: "収縮と膨張",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(画素数 × 型の大きさ)",
  summary: "白い部分を 1 枚はがす「収縮」と、1 枚ふくらませる「膨張」。形を整える基本の操作。",
  about: [
    "白黒の画像では、小さなごみを消したり、切れた線をつないだりしたい。1964 年、マトロンとセラは、鉱石の断面を調べる中で「小さな型を当てて、全部入るか」という考えで形を扱う数学を作った。すべての形の操作が、この 2 つから組み立てられる。",
  ],
  steps: [
    "収縮: 型の中がすべて白のときだけ、白を残す",
    "膨張: 型の中に 1 つでも白があれば、白にする",
    "2 つを順に組み合わせて、形を整える",
  ],
  traits: [
    "関係: 白を収縮させるのは、黒を膨張させるのと同じこと",
    "計算量: 画素数 × 型の大きさ",
  ],
  legend: { s: "収縮で消えた", p: "膨張で増えた", c: "いまの白" },
  input: () => [[[0, 0, 0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 1, 0, 1, 0], [0, 1, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 1, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]]],
  main: erodeDilate,
  check: (out: int[][]) => sum(out.flat()) === 12 && out[2][6] === 0,
};

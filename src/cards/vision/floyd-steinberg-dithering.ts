import { $, Heat, f, grid, sum, type Card, type int } from "../kit.ts";

function dither(img: int[][], top: int): int[][] {
  const h = img.length, w = img[0].length, a = grid(h, w, 0.0), out = grid(h, w, 0);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) a[y][x] = img[y][x] + 0.0;
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const old = a[y][x];
      out[y][x] = old * 2 >= top ? top : 0;
      const e = old - out[y][x];
      if (x + 1 < w) a[y][x + 1] += (e * 7) / 16;
      if (y + 1 < h) {
        if (x > 0) a[y + 1][x - 1] += (e * 3) / 16;
        a[y + 1][x] += (e * 5) / 16;
        if (x + 1 < w) a[y + 1][x + 1] += e / 16;
      }
      if ((y * w + x) % 4 === 1) $(`${f(old, 1)} は${out[y][x] ? "白" : "黒"}に。誤差 ${f(e, 1)} をとなりへ配る。`, Heat("配られた誤差を含む値", a, { c: [[y, x]], p: [[y, x + 1], [y + 1, x - 1], [y + 1, x], [y + 1, x + 1]].filter(([j, i]) => j < h && i >= 0 && i < w) }, 0, 10), Heat("白黒にした画像", out, { c: [[y, x]] }, 0, 10));
    }
  }
  $("白黒だけなのに、左から右へ明るくなって見える。", Heat("もとの画像", img, undefined, 0, 10), Heat("白黒にした画像", out, undefined, 0, 10));
  return out;
}

export const card: Card = {
  id: "floyd-steinberg-dithering",
  name: "フロイド・スタインバーグ法",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(画素数)",
  summary: "白か黒に決めたときの誤差をとなりへ配り、白黒だけで灰色に見せる。",
  about: [
    "白と黒しか出せない印刷機や画面で、写真を見せたい。ただ半分で切ると、のっぺりしてしまう。1976 年、フロイドとスタインバーグは、丸めた分のずれをまだ決めていないとなりに配ることで、全体の明るさを保つ方法を見つけた。",
  ],
  steps: [
    "左上から順に、画素を白か黒の近い方に決める",
    "もとの値との差(誤差)を求める",
    "誤差を、右に 7/16、左下に 3/16、下に 5/16、右下に 1/16 配る",
  ],
  traits: [
    "長所: 平均の明るさがほぼ保たれる",
    "弱点: 順番に決めるので並列にしにくい。横縞が出ることもある",
  ],
  legend: { c: "いま決めた画素", p: "誤差を配った先" },
  input: () => [[[2, 3, 4, 5, 6, 7, 8, 9], [2, 3, 4, 5, 6, 7, 8, 9], [2, 3, 4, 5, 6, 7, 8, 9], [2, 3, 4, 5, 6, 7, 8, 9], [2, 3, 4, 5, 6, 7, 8, 9], [2, 3, 4, 5, 6, 7, 8, 9]], 10],
  main: dither,
  check: (out: int[][], img: int[][]) => out.flat().every((v) => v === 0 || v === 10) && Math.abs(sum(out.flat()) - sum(img.flat())) < 30,
};

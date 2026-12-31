import { $, Heat, f, grid, range, type Card, type int, type float } from "../kit.ts";

function kuwahara(img: int[][]): float[][] {
  const n = img.length, out = grid(n, n, 0.0);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let best: float = 1e18;
      let $q = 0;
      for (let k = 0; k < 4; k++) {
        const top = k < 2 ? y - 1 : y, left = k % 2 === 0 ? x - 1 : x;
        let s = 0, t = 0, count = 0;
        for (let v = Math.max(0, top); v < Math.min(n, top + 2); v++) {
          for (let u = Math.max(0, left); u < Math.min(n, left + 2); u++) {
            s += img[v][u];
            t += img[v][u] * img[v][u];
            count++;
          }
        }
        const spread = t / count - (s / count) * (s / count);
        // 1〜2 画素だけの区画は当てにならないので、少し不利にする
        const score = spread + (count < 4 ? 0.5 : 0.0);
        if (score < best) {
          best = score;
          out[y][x] = s / count;
          $q = k;
        }
      }
      if ((y * n + x) % 3 === 0) $(`(${y}, ${x}) では、${["左上", "右上", "左下", "右下"][$q]}の区画がいちばんそろっている。平均は ${f(out[y][x], 1)}。`, Heat("もとの画像", img, { p: range(4).map((k) => [($q < 2 ? y - 1 : y) + Math.floor(k / 2), ($q % 2 ? x : x - 1) + (k % 2)]).filter(([v, u]) => v >= 0 && v < n && u >= 0 && u < n && (v !== y || u !== x)), c: [[y, x]] }, 0, 10), Heat("できた画像", out, { c: [[y, x]] }, 0, 10));
    }
  }
  $("ざらつきが消え、輪郭はくっきりしたまま。", Heat("もとの画像", img, undefined, 0, 10), Heat("できた画像", out, undefined, 0, 10));
  return out;
}

export const card: Card = {
  id: "kuwahara-filter",
  name: "桑原フィルタ",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(画素数 × 窓の大きさ)",
  summary: "まわりを 4 つの区画に分け、いちばんばらつきの小さい区画の平均を使って、輪郭を残したままなめらかにする。",
  about: [
    "1976 年、桑原道義たちは心臓の画像を見やすくするために、輪郭をぼかさずにノイズだけを消す方法を考えた。4 つの区画のうち、輪郭をまたがない区画はばらつきが小さいので、それを選べばよい。仕上がりが油絵のように見えるため、今は絵画風の効果にも使われる。",
  ],
  steps: [
    "画素のまわりを、左上・右上・左下・右下の 4 つの区画に分ける",
    "それぞれの平均と、ばらつきを求める",
    "ばらつきが最も小さい区画の平均を、新しい値にする",
  ],
  traits: [
    "長所: 輪郭がぼけない。油絵のような面になる",
    "発展: 区画を円やだ円にした改良版がある",
  ],
  legend: { c: "調べている画素", p: "選んだ区画" },
  input: () => [[[2, 3, 2, 8, 9, 8], [3, 2, 4, 9, 8, 9], [2, 3, 2, 8, 7, 8], [3, 1, 3, 9, 8, 9], [2, 3, 2, 8, 9, 8], [2, 2, 3, 8, 8, 9]]],
  main: kuwahara,
  check: (out: float[][]) => out.every((r) => r.every((v, x) => (x < 3 ? v < 4 : v > 7))),
};

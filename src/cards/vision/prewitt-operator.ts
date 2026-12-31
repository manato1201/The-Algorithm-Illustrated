import { $, Heat, grid, range, type Card, type int } from "../kit.ts";

function prewitt(img: int[][]): int[][] {
  const h = img.length, w = img[0].length, out = grid(h, w, 0);
  $("明るい四角の輪郭を見つけたい。", Heat("もとの画像", img, undefined, 0, 10), Heat("輪郭の強さ", out, undefined, 0, 32));
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      let gx = 0, gy = 0;
      for (let k = -1; k <= 1; k++) {
        gx += img[y + k][x + 1] - img[y + k][x - 1];
        gy += img[y + 1][x + k] - img[y - 1][x + k];
      }
      out[y][x] = Math.abs(gx) + Math.abs(gy);
    }
    $(`${y} 行目。左右の差と上下の差を足した。`, Heat("もとの画像", img, { c: range(w).map((x) => [y, x]) }, 0, 10), Heat("輪郭の強さ", out, { c: range(w).map((x) => [y, x]) }, 0, 32));
  }
  $("16 より強い所を輪郭とみなす。四角のふちだけが残った。", Heat("輪郭の強さ", out, { d: range(h).flatMap((y) => range(w).filter((x) => out[y][x] > 16).map((x) => [y, x])) }, 0, 32));
  return out;
}

export const card: Card = {
  id: "prewitt-operator",
  name: "プレウィットフィルタ",
  category: "コンピュータビジョン",
  sub: "エッジ・特徴検出",
  cost: "O(画素数)",
  summary: "となり合う 3 画素ずつの差を取り、明るさが急に変わる境目を見つける。",
  about: [
    "物の輪郭は、明るさが急に変わる所にある。となりとの差を取ればよいが、1 画素だけの差ではノイズにも反応する。1970 年にプレウィットは、3 画素の平均どうしの差を取ることで、ノイズに強い簡単な輪郭検出を作った。",
  ],
  steps: [
    "右の 3 画素の合計から、左の 3 画素の合計を引く(横の変化)",
    "下の 3 画素から、上の 3 画素を引く(縦の変化)",
    "2 つを合わせた大きさが、輪郭の強さ",
  ],
  traits: [
    "計算量: 1 画素に足し引き 12 回",
    "仲間: 真ん中を 2 倍にしたのがソーベルフィルタ",
  ],
  legend: { c: "いま計算した行", d: "輪郭とみなした画素" },
  input: () => [[[1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 9, 9, 9, 9, 1, 1], [1, 1, 9, 9, 9, 9, 1, 1], [1, 1, 9, 9, 9, 9, 1, 1], [1, 1, 9, 9, 9, 9, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1]]],
  main: prewitt,
  check: (out: int[][]) => out[4][2] === 24 && out[3][3] === 0 && out[4][4] === 0 && out[2][2] === 32,
};

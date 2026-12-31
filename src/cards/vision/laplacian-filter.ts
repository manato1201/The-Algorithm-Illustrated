import { $, Heat, Table, grid, range, type Card, type int } from "../kit.ts";

function laplacian(img: int[][]): int[][] {
  const h = img.length, w = img[0].length, out = grid(h, w, 0);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      out[y][x] = img[y - 1][x] + img[y + 1][x] + img[y][x - 1] + img[y][x + 1] - 4 * img[y][x];
    }
    $(`${y} 行目。まわりの 4 つの合計から、自分の 4 倍を引いた。`, Heat("もとの画像", img, { c: range(w).map((x) => [y, x]) }, 0, 10), Table("計算した値", out, { c: range(w).map((x) => [y, x]) }));
  }
  $("ひし形のふちをはさんで、+ と − が並んだ。", Table("計算した値", out, { p: range(h).flatMap((y) => range(w).filter((x) => out[y][x] > 0).map((x) => [y, x])), s: range(h).flatMap((y) => range(w).filter((x) => out[y][x] < 0).map((x) => [y, x])) }));
  return out;
}

export const card: Card = {
  id: "laplacian-filter",
  name: "ラプラシアンフィルタ",
  category: "コンピュータビジョン",
  sub: "エッジ・特徴検出",
  cost: "O(画素数)",
  summary: "上下左右の平均とのちがいを計算し、向きに関係なく輪郭と点を見つける。",
  about: [
    "横と縦の差を別々に取ると、斜めの輪郭の強さが変わってしまう。「まわりの平均と、自分とのちがい」を計算すれば、どの向きの輪郭にも同じように反応する。輪郭をはさんで符号が入れ替わるので、境目の場所を細かく決められる。",
  ],
  steps: [
    "上下左右の値を足し、自分の 4 倍を引く",
    "平らな所では 0、輪郭をはさんで + と − が並ぶ",
    "符号の変わり目が輪郭の位置",
  ],
  traits: [
    "計算量: 1 画素に 5 回の計算",
    "弱点: ノイズに弱いので、先にぼかしてから使うことが多い",
  ],
  legend: { c: "いま計算した行", p: "+ の画素", s: "− の画素" },
  input: () => [[[2, 2, 2, 2, 2, 2, 2], [2, 2, 2, 8, 2, 2, 2], [2, 2, 8, 8, 8, 2, 2], [2, 8, 8, 8, 8, 8, 2], [2, 2, 8, 8, 8, 2, 2], [2, 2, 2, 8, 2, 2, 2], [2, 2, 2, 2, 2, 2, 2]]],
  main: laplacian,
  check: (out: int[][]) => out[3][3] === 0 && out[2][3] === 0 && out[1][3] === -18 && out[2][2] === -12 && out[1][2] === 12,
};

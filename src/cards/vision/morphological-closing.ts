import { $, Heat, copy2, range, sum, type Card, type int } from "../kit.ts";

function sweep(img: int[][], want: int): int[][] {
  // 3×3 の中に want が 1 つでもあれば want にする
  const h = img.length, w = img[0].length, out = copy2(img);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      for (let k = 0; k < 9; k++) {
        const v = y - 1 + Math.floor(k / 3), u = x - 1 + (k % 3);
        if (v >= 0 && v < h && u >= 0 && u < w && img[v][u] === want) out[y][x] = want;
      }
    }
  }
  return out;
}
function closing(img: int[][]): int[][] {
  const $m = (p: (y: number, x: number) => boolean) => range(img.length).flatMap((y) => range(img[0].length).filter((x) => p(y, x)).map((x) => [y, x]));
  $("切れ目と、小さな穴がある。", Heat("画像", img, undefined, 0, 1));
  const big = sweep(img, 1);
  $("まわり 8 画素のどれかが白なら、白にする。穴もすき間もふさがった。", Heat("画像", big, { p: $m((y, x) => big[y][x] > img[y][x]) }, 0, 1));
  $("ただし、外側も 1 画素ぶん太っている。", Heat("画像", big, { p: $m((y, x) => big[y][x] > img[y][x] && (y < 2 || y > 5 || x < 2 || x > 6)) }, 0, 1));
  const out = sweep(big, 0);
  $("まわりに黒が 1 つでもあれば黒にして、縮める。", Heat("画像", out, { s: $m((y, x) => out[y][x] < big[y][x]) }, 0, 1));
  $("太さは元どおりで、切れ目と穴だけが埋まった。", Heat("画像", out, { d: $m((y, x) => out[y][x] > img[y][x]) }, 0, 1));
  return out;
}

export const card: Card = {
  id: "morphological-closing",
  name: "クロージング(穴埋め)",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(画素数 × 型の大きさ)",
  summary: "膨らませてから縮め、大きさを変えずに小さな穴やすき間だけを埋める。",
  about: [
    "文字を読み取った画像では、かすれて線が切れたり、中に小さな穴があいたりする。膨らませれば穴はふさがるが、線も太ってしまう。同じ分だけ縮めれば太さは元に戻り、ふさがった穴は開かないまま残る。",
  ],
  steps: [
    "白を膨らませて、穴とすき間をふさぐ",
    "同じ型で縮めて、太さを元に戻す",
    "逆の順に行うと、小さなごみを消す「オープニング」になる",
  ],
  traits: [
    "性質: 2 回続けても、1 回目と変わらない",
    "使いどころ: 文字認識の前の掃除、地図の道路の抽出",
  ],
  legend: { p: "膨らんで増えた所", s: "縮めて消えた所", d: "埋まった穴" },
  input: () => [[[0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 1, 1, 0, 1, 1, 0, 0], [0, 0, 1, 1, 0, 1, 1, 0, 0], [0, 0, 1, 1, 1, 1, 1, 0, 0], [0, 0, 1, 0, 1, 1, 1, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0]]],
  main: closing,
  check: (out: int[][]) => out[5][3] === 1 && out[2][4] === 1 && out[1][3] === 0 && sum(out.flat()) === 20,
};

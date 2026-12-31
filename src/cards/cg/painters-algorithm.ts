import { $, Table, eq, grid, range, sortBy, type Card, type int } from "../kit.ts";

function painter(rects: int[][], h: int, w: int): int[][] {
  const img = grid(h, w, 0), order = range(rects.length);
  sortBy(order, (i) => -rects[i][4]);
  const $t = (d: number[]) => Table("面の奥行き(遠い順)", [order.map((i) => `面 ${i + 1}`), order.map((i) => rects[i][4])], { c: d.map((k) => [1, k]) }, ["面", "奥行き"]);
  $("奥行きの大きい(遠い)面から順に並べる。", $t([]), Table("画面(数字は見えている面)", img.map((r) => r.map((v) => v || ""))));
  let $k = 0;
  for (const i of order) {
    const [x1, y1, x2, y2, depth] = rects[i];
    let hidden = 0;
    for (let y = y1; y < y2; y++) {
      for (let x = x1; x < x2; x++) {
        if (img[y][x] > 0) hidden++;
        if (depth > 0) img[y][x] = i + 1;
      }
    }
    $(`面 ${i + 1} を塗る。${hidden ? `前に塗った ${hidden} 画素が、上から隠れた。` : "まだ何も隠れない。"}`, $t([$k]), Table("画面(数字は見えている面)", img.map((r) => r.map((v) => v || "")), { c: range(h * w).map((q) => [Math.floor(q / w), q % w]).filter(([a, b]) => img[a][b] === i + 1) }));
    $k++;
  }
  for (let $q = 0; $q < 2; $q++) $($q ? "奥行きの表を持たなくても、見える面だけが残った。" : "全部の面を塗り終わった。", $t([]), Table("画面(数字は見えている面)", img.map((r) => r.map((v) => v || "")), { c: $q ? range(h * w).map((q) => [Math.floor(q / w), q % w]).filter(([a, b]) => img[a][b] === order.at(-1)! + 1) : [] }));
  return img;
}

export const card: Card = {
  id: "painters-algorithm",
  name: "画家のアルゴリズム",
  category: "CG・3Dレンダリング",
  sub: "可視性・最適化",
  cost: "O(n log n)",
  summary: "遠い面から順に塗り、近い面を上に重ねることで、隠れた所を自然に消す。",
  about: [
    "風景画を描く人は、空、山、木の順に塗り重ねる。奥行きの表を持てなかった 1970 年代の計算機でも、並べ替えて塗るだけなら動いた。3 枚の面が互いに少しずつ重なり合うと順番が決められない弱点があり、いまは透き通った物を描くときに主に使われている。",
  ],
  steps: [
    "面を、遠い順に並べる",
    "順に塗り、前の色の上に重ねる",
    "最後に残った色が、見える面",
  ],
  traits: [
    "弱点: 三すくみに重なる面や、突き抜けた面",
    "むだ: 隠れる所も塗るので、重なりが多いと遅い",
  ],
  legend: { c: "いま塗った面", i: "前に塗った面" },
  input: () => [[[1, 1, 5, 5, 8], [3, 0, 8, 4, 3], [4, 3, 9, 7, 5], [0, 4, 3, 7, 2]], 8, 10],
  main: painter,
  check: (out: int[][]) => eq([out[4][4], out[2][3], out[5][1]], [3, 2, 4]),
};

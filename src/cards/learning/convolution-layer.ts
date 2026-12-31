import { $, Table, eq, grid, range, type Card, type int } from "../kit.ts";

function convLayer(img: int[][], win: int[][]): int[][] {
  const n = img.length - win.length + 1, k = win.length, half = Math.floor(n / 2), map = grid(n, n, 0), out = grid(half, half, 0);
  const $see = (say: string, a: object, b: object, c: object) => $(say, Table("絵", img, a), Table("窓(縦の線を探す)", win), Table("反応の強さ", map, b), Table("縮めた結果", out, c));
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let v = 0;
      for (let i = 0; i < k; i++) {
        for (let j = 0; j < k; j++) v += img[y + i][x + j] * win[i][j];
      }
      map[y][x] = Math.max(0, v);
      $see(`窓を置いて掛けて足すと ${v}。${v < 0 ? "負なので 0 にする。" : v > 5 ? "縦の線を見つけた。" : ""}`, { c: range(k * k).map((q) => [y + Math.floor(q / k), x + (q % k)]) }, { p: [[y, x]] }, {});
    }
  }
  for (let i = 0; i < half; i++) {
    for (let j = 0; j < half; j++) {
      const y = i * 2, x = j * 2;
      out[i][j] = Math.max(Math.max(map[y][x], map[y][x + 1]), Math.max(map[y + 1][x], map[y + 1][x + 1]));
      $see(`2 × 2 の中の最大 ${out[i][j]} だけを残す。`, {}, { p: [[y, x], [y, x + 1], [y + 1, x], [y + 1, x + 1]] }, { d: [[i, j]] });
    }
  }
  return out;
}

export const card: Card = {
  id: "convolution-layer",
  name: "畳み込み層",
  category: "機械学習",
  sub: "最適化基礎",
  cost: "O(画素の数 × 窓の大きさ²)",
  summary: "小さな窓 1 つを絵の全体にずらして当て、場所によらず同じ形を見つける。覚える重みは、窓の分だけで済む。",
  about: [
    "1980 年、福島邦彦は、目の仕組みをまねて「場所がずれても同じ形を見つける」ネオコグニトロンを作った。1989 年ごろ、ルカンたちがこれを正解との差で学べるようにし、手書きの数字を読む仕組みを実用にした。全部をつなぐより、重みがけた違いに少ない。",
  ],
  steps: [
    "窓を左上に置き、重なった所を掛けて足す",
    "1 つずらして、同じ重みでくり返す",
    "負の値を 0 にする",
    "2 × 2 ごとに最大だけを残して、絵を縮める",
  ],
  traits: [
    "長所: 形がどこにあっても、同じ重みで見つかる",
    "重みの数: 6 × 6 → 4 × 4 を全部つなぐと 576、窓なら 9",
  ],
  legend: { c: "いまの窓", p: "窓が反応した所", d: "縮めた結果" },
  input: () => [[[0, 0, 0, 1, 0, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 1, 0, 0], [0, 1, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0]], [[-1, 2, -1], [-1, 2, -1], [-1, 2, -1]]],
  main: convLayer,
  check: (out: int[][]) => eq(out, [[2, 6], [6, 2]]),
};

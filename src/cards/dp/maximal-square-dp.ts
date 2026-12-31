import { $, Table, grid, range, type Card, type int } from "../kit.ts";

function maxSquare(a: int[][]): int {
  const h = a.length, w = a[0].length, size = grid(h, w, 0);
  let best = 0;
  let $at = [0, 0];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (a[y][x] === 0) continue;
      size[y][x] = 1;
      if (y > 0 && x > 0) size[y][x] = Math.min(size[y - 1][x - 1], Math.min(size[y - 1][x], size[y][x - 1])) + 1;
      if (size[y][x] > best) { best = size[y][x]; $at = [y, x]; }
      const $k = size[y][x];
      $(y > 0 && x > 0 ? `左・上・左上の最小は ${$k - 1}。1 を足して ${$k}。` : "端のマスなので、1 辺は 1。", Table("元の絵", a, { d: range($k * $k).map((q) => [y - Math.floor(q / $k), x - (q % $k)]) }), Table("右下の角にしたときの 1 辺", size, { c: [[y, x]], p: y > 0 && x > 0 ? [[y - 1, x - 1], [y - 1, x], [y, x - 1]] : [] }));
    }
  }
  $(`いちばん大きな正方形は、1 辺 ${best}。`, Table("元の絵", a, { d: range(best * best).map((q) => [$at[0] - Math.floor(q / best), $at[1] - (q % best)]) }), Table("右下の角にしたときの 1 辺", size, { d: [$at] }));
  return best;
}

export const card: Card = {
  id: "maximal-square-dp",
  name: "いちばん大きな正方形",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(行 × 列)",
  summary: "1 だけでできた最大の正方形を、「左・上・左上の答えの最小 + 1」という 1 行の式だけで見つける。",
  about: [
    "マスの角と大きさを全部試すと、大きな図では時間が足りない。「このマスが右下の角になる正方形の大きさ」を覚えると、左・上・左上の 3 つの正方形が重なる所で、いちばん小さい物に 1 を足した大きさまで広げられる。基板の空き場所探しなどにも使える考え方。",
  ],
  steps: [
    "1 のマスだけを見る",
    "左・上・左上の答えの、いちばん小さい数 + 1",
    "表の最大が、正方形の 1 辺",
  ],
  traits: [
    "最小を取る理由: 3 つのうち 1 つでも足りないと、欠けができる",
    "おまけ: 表の数を全部足すと、正方形の個数の合計になる",
  ],
  legend: { c: "いまのマス", p: "見た 3 マス", d: "いちばん大きな正方形" },
  input: () => [[[1, 0, 1, 1, 1], [1, 1, 1, 1, 1], [0, 1, 1, 1, 1], [1, 1, 1, 1, 0]]],
  main: maxSquare,
  check: (out: int) => out === 3,
};

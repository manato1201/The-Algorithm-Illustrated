import { $, Table, sorted, type Card, type int } from "../kit.ts";

function countUpTo(m: int[][], x: int): int {
  let r = m.length - 1, c = 0, count = 0;
  const $w: int[][] = [];
  while (r >= 0 && c < m[0].length) {
    $w.push([r, c]);
    if (m[r][c] <= x) {
      // この列は、上から r 行目までがすべて x 以下
      count += r + 1;
      c++;
    } else r--;
  }
  $(`左下から歩くと、${x} 以下は ${count} 個。`, Table("表", m, { p: m.flatMap((v, i) => v.map((y, j) => [i, j, y])).filter((q) => q[2] <= x), c: $w }));
  return count;
}
function kthSmallest(m: int[][], k: int): int {
  let lo = m[0][0], hi = m[m.length - 1][m[0].length - 1];
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (countUpTo(m, mid) >= k) hi = mid;
    else lo = mid + 1;
    $(`${k} 番目は ${lo}〜${hi} の中。`, { 値の範囲: `${lo}〜${hi}` });
  }
  $(`${k} 番目に小さい値は ${lo}。`, Table("表", m, { d: m.flatMap((v, i) => v.map((y, j) => [i, j, y])).filter((q) => q[2] === lo) }));
  return lo;
}

export const card: Card = {
  id: "kth-smallest-sorted-matrix",
  name: "整列行列の k 番目",
  category: "探索",
  sub: "配列探索",
  cost: "O((行 + 列) log 値の幅)",
  summary: "行も列も増えていく表から、k 番目に小さい値を求める。",
  about: [
    "表を全部並べかえれば求まるが、整列していることを使いたい。「x 以下は何個あるか」は、左下から階段状に歩けば 行 + 列 歩で数えられる。その個数を頼りに、値そのものを二分探索する。",
  ],
  steps: [
    "値の範囲を、左上の値から右下の値までとする",
    "真ん中の値 x について、左下から階段状に歩いて x 以下の個数を数える",
    "k 個以上あれば x 以下に答えがあり、足りなければ x より大きい",
  ],
  traits: [
    "計算量: 数えるのが O(行 + 列)、二分探索が log(値の幅) 回",
    "なぜ表の値になるか: 個数が k に届く最小の x は、必ず表にある値",
    "別の方法: ヒープで小さい順に k 個取り出すと O(k log 行)",
  ],
  input: () => [[[1, 4, 7, 11], [2, 5, 8, 12], [3, 6, 9, 16], [10, 13, 14, 17]], 7],
  main: kthSmallest,
  check: (out: int, m: int[][], k: int) => out === sorted(m.flat())[k - 1],
};

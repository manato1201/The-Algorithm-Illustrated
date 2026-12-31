import { $, Table, f, grid, near, type Card, type int, type float } from "../kit.ts";

function demosaicRed(raw: int[][]): float[][] {
  // 赤は偶数行・偶数列、青は奇数行・奇数列、ほかは緑
  const n = raw.length, red = grid(n, n, 0.0);
  const $n = (r: number, c: number) => (r % 2 === 0 && c % 2 === 0 ? "赤" : r % 2 === 1 && c % 2 === 1 ? "青" : "緑"), $done: number[][] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      let s = 0.0, k = 0;
      const $p: number[][] = [];
      if (r % 2 === 0 && c % 2 === 0) {
        s = raw[r][c];
        k = 1;
      } else {
        for (let y = Math.max(0, r - 1); y <= Math.min(n - 1, r + 1); y++) {
          for (let x = Math.max(0, c - 1); x <= Math.min(n - 1, c + 1); x++) {
            if (y % 2 === 0 && x % 2 === 0) {
              s += raw[y][x];
              k++;
              const $a = $p.push([y, x]);
            }
          }
        }
      }
      red[r][c] = s / k;
      const $a = $done.push([r, c]);
      if ($p.length && r < 4) $(`${r} 行 ${c} 列は${$n(r, c)}しか測っていない。近くの赤 ${k} 個の平均 ${f(red[r][c])} で、赤を埋める。`, Table("測った値", raw.map((q, y) => q.map((v, x) => `${$n(y, x)}${v}`)), { c: [[r, c]], p: $p }), Table("赤の写真", red.map((q, y) => q.map((v, x) => ($done.some((d) => d[0] === y && d[1] === x) ? +v.toFixed(1) : ""))), { c: [[r, c]], d: $done.slice(0, -1) }));
    }
  }
  return red;
}

export const card: Card = {
  id: "bayer-demosaicing",
  name: "ベイヤー配列の補間(色を埋める)",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(画素数)",
  summary: "カメラの 1 画素は赤・緑・青のどれか 1 色しか測っていない。足りない 2 色を、となりの画素の平均で埋める。",
  about: [
    "色ごとに撮像素子を 3 枚使うカメラは、大きくて高かった。1976 年、コダックのベイヤーは、1 枚の素子の画素に赤・緑・青の小さなふるいを市松のように並べる方法で特許を取った。人の目が明るさに敏感なので、緑を 2 倍にしている。いまのほとんどのカメラが、この並びと補間を使っている。",
  ],
  steps: [
    "画素ごとに、測った色を決める(緑は 2 つに 1 つ)",
    "測っていない色を探す",
    "まわり 8 画素の中で、その色を測った画素を平均する",
    "3 色そろえて、色の写真にする",
  ],
  traits: [
    "困り事: 細かなしまの所に、にせの色が出る。境目の向きを見て直す",
  ],
  legend: { c: "いま埋める画素", p: "使った画素", d: "埋め終わった画素" },
  input: () => [[[9, 6, 9, 6, 8], [6, 2, 6, 2, 5], [9, 6, 8, 5, 7], [6, 2, 5, 1, 4], [8, 5, 7, 4, 6]]],
  main: demosaicRed,
  check: (out: float[][]) => out[2][2] === 8 && near(out[1][1], (9 + 9 + 9 + 8) / 4),
};

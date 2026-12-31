import { $, Table, eq, grid, range, type Card, type int } from "../kit.ts";

function wythoff(n: int): int[][] {
  const win = grid(n, n, 0), out: int[][] = [];
  for (let s = 0; s < 2 * n - 1; s++) {
    for (let y = Math.max(0, s - n + 1); y <= Math.min(s, n - 1); y++) {
      const x = s - y;
      if (win[y][x] === 1) continue;
      out.push([y, x]);
      const $new: number[][] = [];
      for (let k = 1; k < n; k++) {
        if (y + k < n) win[y + k][x] = 1;
        if (x + k < n) win[y][x + k] = 1;
        if (y + k < n && x + k < n) win[y + k][x + k] = 1;
        $new.push([y + k, x], [y, x + k], [y + k, x + k]);
      }
      $(`(${y}, ${x}) からは、どこへ行っても勝ちの形。だから負けの形。ここへ来られるマスは、全部勝ち。`, Table("山の数(縦と横)", win.map((r, i) => r.map((v, j) => (v ? "勝" : out.some(([a, b]) => a === i && b === j) ? "負" : ""))), { s: out, d: $new.filter(([a, b]) => a < n && b < n) }, range(n).map(String), range(n).map(String)), { 負けの形の数: out.length });
    }
  }
  return out;
}

export const card: Card = {
  id: "wythoff-game",
  name: "ワイトホフのゲーム",
  category: "ゲーム",
  sub: "数理ゲーム理論",
  cost: "O(1)",
  summary: "2 つの山から「片方から好きなだけ」か「両方から同じ数」を取る遊びの、負ける形が黄金比の間隔で並ぶ。",
  about: [
    "1907 年、オランダの数学者ワイトホフが考えた。山の数を縦横のマスと見れば、チェスのクイーンを角へ近づけ合う遊びと同じになる。負ける形 (1,2)、(3,5)、(4,7)、(6,10)… は、差が 1, 2, 3 と増え、黄金比の倍数を切り捨てた数になるという、不思議な規則を持つ。",
  ],
  steps: [
    "(0, 0) を負けの形とする",
    "縦・横・斜めで負けの形へ行けるマスは、勝ちの形",
    "どこへ行っても勝ちの形になるマスは、負けの形",
  ],
  traits: [
    "式: 負けの形は (⌊kφ⌋, ⌊kφ²⌋)。φ は約 1.618",
    "遊び方: 相手を、いつも負けの形に置く",
  ],
  legend: { s: "負けの形", d: "そこから行ける勝ちの形" },
  input: () => [11],
  main: wythoff,
  check: (out: int[][]) => eq(out.filter((p) => p[0] <= p[1]), [[0, 0], [1, 2], [3, 5], [4, 7], [6, 10]]),
};

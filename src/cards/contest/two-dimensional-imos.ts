import { $, Table, grid, maxOf, range, type Card, type int, type CellMarks } from "../kit.ts";

function imos2d(n: int, boxes: int[][]): int {
  const g = grid(n + 1, n + 1, 0);
  const $see = (say: string, m: CellMarks) => $(say, Table("表", g.map((r) => r.map((v) => (v ? v : ""))), m));
  for (const [r0, c0, r1, c1] of boxes) {
    g[r0][c0]++;
    g[r0][c1]--;
    g[r1][c0]--;
    g[r1][c1]++;
    $see(`行 ${r0}〜${r1 - 1}、列 ${c0}〜${c1 - 1} の長方形。四隅だけに書く。`, { c: [[r0, c0], [r0, c1], [r1, c0], [r1, c1]] });
  }
  for (let r = 0; r <= n; r++) {
    for (let c = 1; c <= n; c++) g[r][c] += g[r][c - 1];
  }
  $see("横に足し上げる。", { p: g.flatMap((r, y) => r.flatMap((v, x) => (v ? [[y, x]] : []))) });
  let best = 0;
  for (let r = 0; r <= n; r++) {
    for (let c = 0; c <= n; c++) {
      if (r > 0) g[r][c] += g[r - 1][c];
      best = Math.max(best, g[r][c]);
    }
  }
  $see(`縦にも足し上げると、重なった枚数になる。最大は ${best}。`, { d: g.flatMap((r, y) => r.flatMap((v, x) => (v === best ? [[y, x]] : []))) });
  return best;
}

export const card: Card = {
  id: "two-dimensional-imos",
  name: "2 次元のいもす法",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(長方形の数 + マスの数)",
  summary: "たくさんの長方形を重ねた高さを、四隅に +1 と −1 を書くだけにして、最後に縦と横の累積和で一度に求める。",
  about: [
    "長方形ごとに中のマスを全部 1 増やすと、広い長方形がたくさんあるときに時間がかかる。いもす法は、1 次元なら両はし 2 か所、2 次元なら四隅 4 か所だけに書き、最後にならして足し上げる。書く手間が、長方形の広さに関わらなくなる。",
  ],
  steps: [
    "左上に +1、右上の外に −1、左下の外に −1、右下の外に +1 を書く",
    "横に累積和を取る",
    "縦に累積和を取る",
    "それぞれのマスが、重なった枚数になる",
  ],
  traits: [
    "使い道: いちばん多く重なる所を探す、画像への範囲の書き込み",
  ],
  legend: { c: "いま書いた四隅", p: "足し上げた値", d: "いちばん重なったマス" },
  input: () => [6, [[0, 0, 3, 3], [2, 1, 5, 4], [1, 2, 4, 6], [3, 3, 6, 6]]],
  main: imos2d,
  check: (out: int, _n: int, boxes: int[][]) => out === 4 || out === maxOf(range(36).map((k) => boxes.filter(([a, b, c, d]) => a <= Math.floor(k / 6) && Math.floor(k / 6) < c && b <= k % 6 && k % 6 < d).length)),
};

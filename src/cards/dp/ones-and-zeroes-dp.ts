import { $, Cells, Table, grid, range, str, subsets, type Card, type int } from "../kit.ts";

function mostWords(words: str[], m: int, n: int): int {
  const best = grid(m + 1, n + 1, 0);
  for (const w of words) {
    let zero = 0;
    for (const c of w) {
      if (c === '0') zero++;
    }
    const one = w.length - zero;
    const $up: int[][] = [];
    for (let i = m; i >= zero; i--) {
      for (let j = n; j >= one; j--) {
        if (best[i - zero][j - one] + 1 > best[i][j]) {
          best[i][j] = best[i - zero][j - one] + 1;
          $up.push([i, j]);
        }
      }
    }
    $(`${w} は 0 が ${zero} 個、1 が ${one} 個。${$up.length} マスで数が増えた。`, Cells("文字列", words, { c: words.indexOf(w) }), Table("作れる数の最大(行: 0 の数、列: 1 の数)", best, { s: $up }, range(m + 1), range(n + 1)));
  }
  $(`0 を ${m} 個、1 を ${n} 個まで使うと、${best[m][n]} 個作れる。`, Table("作れる数の最大(行: 0 の数、列: 1 の数)", best, { d: [[m, n]] }, range(m + 1), range(n + 1)));
  return best[m][n];
}

export const card: Card = {
  id: "ones-and-zeroes-dp",
  name: "0 と 1 の在庫",
  category: "動的計画法",
  sub: "ナップサック・組合せ最適化",
  cost: "O(文字列の数 × m × n)",
  summary: "0 を m 個、1 を n 個まで使って、作れる 0・1 の文字列の数を最大にする。",
  about: [
    "文字の在庫が 2 種類あるナップサック。品物の「重さ」が (0 の数, 1 の数) の組で、価値はどれも 1。見かけは文字列の問題でも、数えてしまえばナップサックだと気づけるかがすべて。",
  ],
  steps: [
    "それぞれの文字列の、0 と 1 の数を数える",
    "表[i][j] を、0 を i 個・1 を j 個まで使って作れる最大の数とする",
    "文字列ごとに、大きい方から「作った場合」と比べる",
  ],
  traits: [
    "計算量: 文字列の数 × m × n",
    "考え方: 品物の中身ではなく、使う資源の量だけを見る",
    "仲間: 2 次元の費用のナップサック",
  ],
  legend: { s: "増えたマス", d: "答え" },
  input: () => [["10", "0001", "111001", "1", "0"], 4, 3],
  main: mostWords,
  check: (out: int, words: str[], m: int, n: int) => out === Math.max(...subsets(words).filter((s) => s.join("").split("0").length - 1 <= m && s.join("").split("1").length - 1 <= n).map((s) => s.length)),
};

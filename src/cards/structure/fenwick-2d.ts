import { $, Table, grid, range, type Card, type int, type CellMarks } from "../kit.ts";

function fenwick2d(n: int, adds: int[][], to: int[]): int {
  const tree = grid(n + 1, n + 1, 0);
  const $raw = grid(n, n, 0), $see = (m: CellMarks) => Table("フェニック木", tree.slice(1).map((r) => r.slice(1)), m, range(n), range(n));
  for (const [r, c, v] of adds) {
    const $hit: number[][] = [];
    for (let i = r + 1; i <= n; i += i & -i) {
      for (let j = c + 1; j <= n; j += j & -j) {
        tree[i][j] += v;
        $hit.push([i - 1, j - 1]);
      }
    }
    $raw[r][c] += v;
    $(`(${r}, ${c}) に ${v} を足す。変えるのは ${$hit.length} マスだけ。`, Table("もとの表", $raw, { s: [[r, c]] }, range(n), range(n)), $see({ s: $hit }));
  }
  let sum = 0;
  const $use: number[][] = [];
  for (let i = to[0] + 1; i > 0; i -= i & -i) {
    for (let j = to[1] + 1; j > 0; j -= j & -j) {
      sum += tree[i][j];
      $use.push([i - 1, j - 1]);
      $(`左上から (${to[0]}, ${to[1]}) までの和。${tree[i][j]} を足して ${sum}。`, Table("もとの表", $raw, { d: range(to[0] + 1).flatMap((x) => range(to[1] + 1).map((y) => [x, y])) }, range(n), range(n)), $see({ c: $use }), { 和: sum });
    }
  }
  return sum;
}

export const card: Card = {
  id: "fenwick-2d",
  name: "2 次元フェニック木",
  category: "データ構造",
  sub: "区間・累積クエリ構造",
  cost: "O(log² n)",
  summary: "表の 1 マスを変えながら、左上からの長方形の和をすぐに答える。",
  about: [
    "2 次元の累積和は、1 マス変えると右下を全部直すことになる。フェニック木の中にフェニック木を入れれば、縦も横も「最下位ビットだけ進む」という同じ動きで、どちらも log の回数で済む。",
  ],
  steps: [
    "更新は、行番号と列番号をそれぞれ最下位ビットずつ増やしながら足す",
    "左上からの和は、それぞれ減らしながら足し合わせる",
    "好きな長方形の和は、左上からの和 4 つの足し引き",
  ],
  traits: [
    "計算量: 更新も質問も O(log² n)",
    "書きやすさ: 1 次元のループを 2 重にするだけ",
  ],
  legend: { s: "変えたマス", c: "足し合わせたマス" },
  input: () => [4, [[1, 1, 5], [2, 0, 3], [3, 3, 7], [0, 2, 2]], [2, 2]],
  main: fenwick2d,
  check: (out: int, _n: int, adds: int[][], to: int[]) => out === adds.reduce((s, [r, c, v]) => s + (r <= to[0] && c <= to[1] ? v : 0), 0),
};

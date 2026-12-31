import { $, Cells, Table, eq, range, sum, type Card, type int } from "../kit.ts";

function disjointTable(a: int[], asks: int[][]): int[] {
  const n = a.length, table: int[][] = [[...a]];
  for (let half = 2; half < n; half *= 2) {
    const row = [...a];
    for (let mid = half; mid < n; mid += 2 * half) {
      for (let i = mid - 2; i >= mid - half; i--) row[i] += row[i + 1];
      for (let i = mid + 1; i < mid + half; i++) row[i] += row[i - 1];
    }
    table.push(row);
    $(`長さ ${2 * half} のかたまりの真ん中から、左右へ累積を取った。`, Table("段ごとの累積", table, { c: range(n).map((i) => [table.length - 1, i]) }, table.map((_, k) => `段${k}`), range(n)));
  }
  const out: int[] = [];
  for (const [l, r] of asks) {
    let k = 0;
    while (((l ^ r) >> (k + 1)) > 0) k++;
    out.push(table[k][l] + table[k][r]);
    $(`${l} と ${r} は下から ${k} 番のビットまでで分かれる。段 ${k} の 2 つを足して ${out.at(-1)}。`, Cells("もとの列", a, { d: range(n).filter((i) => i >= l && i <= r) }), Table("段ごとの累積", table, { c: [[k, l], [k, r]] }, table.map((_, q) => `段${q}`), range(n)), Cells("答え", out));
  }
  return out;
}

export const card: Card = {
  id: "disjoint-sparse-table",
  name: "互いに素な疎表",
  category: "データ構造",
  sub: "区間・累積クエリ構造",
  cost: "準備 O(n log n)、質問 O(1)",
  summary: "重ならない 2 つの区間の答えを合わせて、足し算のような計算も O(1) で答える。",
  about: [
    "疎表は区間を重ねて覆うので、最小値には使えても、和には使えない(重なりを 2 回足してしまう)。真ん中から左右に広がる累積を段ごとに用意しておくと、どの区間も「左への累積 + 右への累積」の 2 つにぴったり分かれる。",
  ],
  steps: [
    "段 k ごとに、長さ 2ᵏ⁺¹ のかたまりの真ん中から左右へ累積を取る",
    "質問 [l, r] は、l と r の番号の、違う最上位のビットの段を見る",
    "その段の l の値と r の値を合わせる",
  ],
  traits: [
    "計算量: 準備 O(n log n)、質問は 2 回の参照",
    "使える計算: 結合法則だけでよい(和、行列の積、余りの積)",
  ],
  legend: { c: "使った 2 つ", d: "質問の区間" },
  input: () => [[3, 1, 4, 1, 5, 9, 2, 6], [[1, 6], [2, 3], [4, 7]]],
  main: disjointTable,
  check: (out: int[], a: int[], asks: int[][]) => eq(out, asks.map(([l, r]) => sum(a.slice(l, r + 1)))),
};

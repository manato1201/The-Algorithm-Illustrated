import { $, Cells, Table, eq, sortAsc, sorted, type Card, type int, type bool } from "../kit.ts";

function sortLine(v: int[], down: bool): int[] {
  const w = [...v];
  sortAsc(w);
  if (down) w.reverse();
  return w;
}
function shearSort(m: int[][]): int[] {
  const rows = m.length, cols = m[0].length;
  $("格子に並んだ値。", Table("格子", m));
  let size = 1, rounds = 1;
  while (size < rows) {
    size *= 2;
    rounds++;
  }
  for (let t = 0; t < rounds; t++) {
    for (let r = 0; r < rows; r++) m[r] = sortLine(m[r], r % 2 === 1);
    $(`${t + 1} 巡目: 行を、1 行ごとに向きを変えて整列した。`, Table("格子", m, { c: m.flatMap((v, r) => v.map((_, c) => [r, c])).filter(([r]) => r % 2 === 0), s: m.flatMap((v, r) => v.map((_, c) => [r, c])).filter(([r]) => r % 2 === 1) }));
    if (t < rounds - 1) {
      for (let c = 0; c < cols; c++) {
        let col: int[] = [];
        for (let r = 0; r < rows; r++) col.push(m[r][c]);
        col = sortLine(col, false);
        for (let r = 0; r < rows; r++) m[r][c] = col[r];
      }
      $(`${t + 1} 巡目: 列を、上から下へ整列した。`, Table("格子", m, { p: m.flatMap((v, r) => v.map((_, c) => [r, c])) }));
    }
  }
  const out: int[] = [];
  for (let r = 0; r < rows; r++) {
    const line = r % 2 === 0 ? m[r] : sortLine(m[r], false);
    for (const x of line) out.push(x);
    $(`ヘビの順に ${r + 1} 行目まで読む。`, Table("格子", m, { d: m.flatMap((v, i) => v.map((_, c) => [i, c])).filter(([i]) => i <= r) }), Cells("読んだ順", out));
  }
  return out;
}

export const card: Card = {
  id: "shear-sort",
  name: "シアーソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(√n log n) 段(並列)",
  summary: "格子に並べて、行の整列と列の整列を交互に行う並列ソート。",
  about: [
    "計算機が格子状につながっていて、隣としか通信できないときのソート。行は 1 行ごとに向きを変え(ヘビ順)、列は上から下へ整列する。これを log 回ほど繰り返すだけで、全体がヘビ順に並ぶ。",
  ],
  steps: [
    "偶数行は左から右へ、奇数行は右から左へ整列する",
    "すべての列を、上から下へ整列する",
    "⌈log₂ 行数⌉ + 1 回くり返し、最後に行を整列する",
    "ヘビの順に読むと、整列した列になる",
  ],
  traits: [
    "なぜ並ぶか: 0 と 1 だけの入力で考えると、混ざった行が 1 巡で半分に減る",
    "通信: 隣どうしだけで済む。GPU や網の計算機に向く",
    "段の数: √n × √n の格子で O(√n log n)",
  ],
  input: () => [[[8, 3, 14, 6], [11, 1, 9, 16], [5, 13, 2, 10], [15, 7, 12, 4]]],
  main: shearSort,
  check: (out: int[], m: int[][]) => eq(out, sorted(m.flat())),
};

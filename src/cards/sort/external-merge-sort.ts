import { $, Cells, Table, eq, fill, range, sortAsc, sorted, type Card, type int } from "../kit.ts";

function externalMergeSort(data: int[], m: int): int[] {
  const runs: int[][] = [];
  for (let i = 0; i < data.length; i += m) {
    const part = data.slice(i, Math.min(i + m, data.length));
    sortAsc(part);
    runs.push(part);
    $(`${m} 個を読み込み、整列して列 ${runs.length - 1} に書き出した。`, Cells("ファイル", data, { c: range(data.length).filter((k) => k >= i && k < i + m) }), Table("整列済みの列", runs, { s: part.map((_, k) => [runs.length - 1, k]) }, runs.map((_, k) => `列${k}`)));
  }
  const head = fill(runs.length, 0), out: int[] = [];
  while (out.length < data.length) {
    let best = -1;
    for (let r = 0; r < runs.length; r++) {
      if (head[r] < runs[r].length && (best < 0 || runs[r][head[r]] < runs[best][head[best]])) best = r;
    }
    out.push(runs[best][head[best]]);
    $(`先頭の中の最小は、列 ${best} の ${runs[best][head[best]]}。`, Table("整列済みの列", runs, { c: runs.map((_, r) => [r, head[r]]).filter(([r, k]) => k < runs[r].length), s: [[best, head[best]]], d: runs.flatMap((_, r) => range(head[r]).map((k) => [r, k])) }, runs.map((_, k) => `列${k}`)), Cells("出力", out, { d: range(out.length) }));
    head[best]++;
  }
  return out;
}

export const card: Card = {
  id: "external-merge-sort",
  name: "外部マージソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "読み書き O((N/B) log(N/M))",
  summary: "メモリに収まらないデータを、小分けに整列してからまとめて混ぜるソート。",
  about: [
    "ディスク上の大きなファイルは、一度には読み込めない。メモリに入る量だけ整列して書き戻し、できた列の先頭だけを少しずつ読んで混ぜる。データベースの ORDER BY や、MapReduce の途中の並べかえが、いまもこの形。",
  ],
  steps: [
    "メモリに入る m 個ずつ読んで整列し、列として書き出す",
    "すべての列の先頭を 1 つずつ手元に置く",
    "先頭の中の最小を書き出し、その列から次を読む",
    "すべての列が尽きたら終わり",
  ],
  traits: [
    "読み書きの回数: 混ぜる段が 1 回なら、全体を 2 往復するだけ",
    "列が多いとき: 先頭の最小をヒープや勝ち抜き戦の木で選ぶ",
    "決め手: 時間のほとんどは読み書き。比較の回数より、段の数を減らすことが効く",
  ],
  input: () => [[9, 4, 7, 1, 8, 3, 6, 2, 5, 10, 12, 11], 4],
  main: externalMergeSort,
  check: (out: int[], data: int[]) => eq(out, sorted(data)),
};

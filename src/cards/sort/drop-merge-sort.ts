import { $, Bars, Cells, INF, eq, range, sortAsc, sorted, type Card, type int } from "../kit.ts";

function dropMergeSort(a: int[]): int[] {
  const keep: int[] = [], drop: int[] = [];
  let miss = 0;
  for (const x of a) {
    if (keep.length === 0 || x >= keep[keep.length - 1]) {
      keep.push(x);
      miss = 0;
    } else {
      miss++;
      const before = keep.length > 1 ? keep[keep.length - 2] : -INF;
      if (miss === 1 && x >= before) {
        // 残した最後の値の方が外れていた、とみなして入れ替える
        const wrong = keep.pop()!;
        drop.push(wrong);
        keep.push(x);
      } else drop.push(x);
    }
    $(`${x} を読んだ。抜き出したのは ${drop.length} 個。`, Bars("入力", a, { c: a.indexOf(x) }), Cells("残した列", keep, { d: range(keep.length) }), Cells("抜き出した値", drop, { s: range(drop.length) }));
  }
  sortAsc(drop);
  $("抜き出した値だけを整列した。", Cells("抜き出した値", drop, { d: range(drop.length) }));
  const out: int[] = [];
  let i = 0, j = 0;
  while (i < keep.length || j < drop.length) {
    if (j >= drop.length || (i < keep.length && keep[i] <= drop[j])) {
      out.push(keep[i]);
      i++;
    } else {
      out.push(drop[j]);
      j++;
    }
  }
  $("2 本の列を混ぜた。", Bars("結果", out, { d: range(out.length) }));
  return out;
}

export const card: Card = {
  id: "drop-merge-sort",
  name: "ドロップマージソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(n + k log k)(k は外れた値の数)",
  summary: "順番を乱している少数の値だけを抜き出して整列し、最後に混ぜるソート。",
  about: [
    "ほとんど整列しているデータに、少しだけ乱れがある場合に向く。乱している値を捨てる「落とすソート」の考えを使い、捨てずに別にためて整列してから戻す。2016 年に Emil Ernerfeldt が公開した。",
  ],
  steps: [
    "前から読み、増える順を保つ値は残す",
    "直前に残した値より小さければ、その値を抜き出す(連続して外れるなら、残した方を疑って戻す)",
    "抜き出した値だけを整列する",
    "残した列と、抜き出した列を混ぜる",
  ],
  traits: [
    "計算量: 乱れが 2 割ほどまでなら、ふつうのソートより速い",
    "弱い所: ばらばらな入力では、抜き出す値が多くなって得がない",
    "安定性: 安定ではない",
  ],
  legend: { c: "読んでいる値", d: "残した値", s: "抜き出した値" },
  input: () => [[1, 2, 9, 4, 5, 3, 7, 8, 6, 10]],
  main: dropMergeSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};

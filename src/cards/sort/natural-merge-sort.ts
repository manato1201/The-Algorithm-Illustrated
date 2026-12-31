import { $, Bars, eq, range, sorted, type Card, type int } from "../kit.ts";

function findRuns(a: int[]): int[] {
  // 列の始まりの位置(最後に全体の長さも入れる)
  const start: int[] = [0];
  for (let i = 1; i < a.length; i++) {
    if (a[i] < a[i - 1]) start.push(i);
  }
  start.push(a.length);
  return start;
}
function naturalMergeSort(a: int[]): int[] {
  let runs = findRuns(a);
  $(`減る所で区切ると、${runs.length - 1} 本の整列済みの列がある。`, Bars("配列", a, { p: runs.slice(0, -1) }));
  while (runs.length > 2) {
    const out: int[] = [];
    for (let r = 0; r + 1 < runs.length; r += 2) {
      const mid = runs[r + 1], hi = r + 2 < runs.length ? runs[r + 2] : mid;
      let i = runs[r], j = mid;
      while (i < mid || j < hi) {
        const left = j >= hi || (i < mid && a[i] <= a[j]);
        out.push(left ? a[i] : a[j]);
        $(`${left ? a[i] : a[j]} を取る。`, Bars("配列", a, { c: [i < mid ? i : -1, j < hi ? j : -1] }), Bars("混ぜた列", out, { s: out.length - 1 }));
        if (left) i++;
        else j++;
      }
    }
    a = out;
    runs = findRuns(a);
    $(`列は ${runs.length - 1} 本になった。`, Bars("配列", a, runs.length > 2 ? { p: runs.slice(0, -1) } : { d: range(a.length) }));
  }
  return a;
}

export const card: Card = {
  id: "natural-merge-sort",
  name: "自然マージソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(n log r)(r は初めの列の数)",
  summary: "もともと整列している区間を見つけて、それを混ぜていくマージソート。",
  about: [
    "現実のデータは、部分的に整列していることが多い。長さ 1 から始めるのでなく、最初から並んでいる区間(ラン)をそのまま使えば、混ぜる回数を減らせる。TimSort の土台になった考え方。",
  ],
  steps: [
    "左から見て、増え続ける所をひと続きの列として区切る",
    "隣り合う列を 2 つずつ混ぜる",
    "列が 1 本になるまで繰り返す",
  ],
  traits: [
    "計算量: 列が r 本なら、混ぜる段は log₂ r 回。整列済みなら 1 回見るだけで終わる",
    "弱い所: 逆順の入力では、どの列も長さ 1 になる(TimSort は逆順の列をひっくり返して使う)",
    "安定性: 等しいとき左から取れば安定",
  ],
  input: () => [[2, 5, 9, 3, 4, 8, 1, 7, 6]],
  main: naturalMergeSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};

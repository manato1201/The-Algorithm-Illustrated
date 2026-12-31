import { $, Cells, Table, eq, fill, range, sorted, type Card, type int } from "../kit.ts";

function replacementSelection(a: int[], m: int): int[][] {
  const hold: int[] = a.slice(0, m), group = fill(m, 0), runs: int[][] = [[]];
  let next = m, run = 0;
  while (hold.length > 0) {
    let best = -1;
    for (let i = 0; i < hold.length; i++) {
      if (group[i] === run && (best < 0 || hold[i] < hold[best])) best = i;
    }
    if (best < 0) {
      run++;
      runs.push([]);
      $("続けられる値がないので、新しい列を始める。", Cells("手元", hold, { c: range(hold.length) }));
      continue;
    }
    const x = hold[best];
    runs[run].push(x);
    $(`手元で出せる最小の ${x} を、列 ${run} に書き出す。`, Cells("入力", a, { p: next < a.length ? next : -1, d: range(next) }), Cells("手元", hold, { c: range(hold.length).filter((i) => group[i] === run), p: range(hold.length).filter((i) => group[i] !== run), s: best }), Table("できた列", runs.map((r) => range(a.length).map((k) => r[k] ?? null)), { s: [[run, runs[run].length - 1]] }, runs.map((_, i) => `列${i}`)));
    if (next < a.length) {
      hold[best] = a[next];
      group[best] = a[next] >= x ? run : run + 1;
      next++;
    } else {
      hold[best] = hold[hold.length - 1];
      group[best] = group[hold.length - 1];
      hold.pop();
      group.pop();
    }
  }
  return runs;
}

export const card: Card = {
  id: "replacement-selection",
  name: "置換選択",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(n log m)(m は手元に置ける数)",
  summary: "手元のメモリより長い整列済みの列を作る、外部ソートの最初の段。",
  about: [
    "メモリに m 個しか置けないとき、m 個ずつ読んで整列すると、長さ m の列しかできない。出した所に次の値を入れ、まだ出せるなら同じ列に続ける。ランダムな入力なら、平均で 2m の長さの列になる。",
  ],
  steps: [
    "m 個を読み込んで、ヒープ(ここでは一覧)に置く",
    "いまの列に続けられる値の中で最小を書き出す",
    "空いた所に次の入力を入れる。直前に書いた値より小さければ、次の列に回す",
    "続けられる値がなくなったら、新しい列を始める",
  ],
  traits: [
    "列の長さ: ランダムな入力で平均 2m。整列済みなら 1 本で終わる",
    "効き目: 列が半分の数になれば、混ぜる段が減る",
    "いま: 大きなメモリとキャッシュのため、クイックソートで区切る方法もよく使われる",
  ],
  legend: { c: "いまの列に出せる", p: "次の列に回す", s: "書き出した" },
  input: () => [[5, 9, 2, 7, 1, 8, 6, 3, 4, 10], 3],
  main: replacementSelection,
  check: (out: int[][], a: int[]) => eq(sorted(out.flat()), sorted(a)) && out.every((r) => eq(r, sorted(r))),
};

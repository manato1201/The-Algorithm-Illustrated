import { $, Bars, Cells, eq, fill, range, sorted, type Card, type int } from "../kit.ts";

function rankSort(a: int[]): int[] {
  const n = a.length, out = fill(n, 0);
  const $rank: (number | null)[] = fill(n, null as number | null);
  const $got: (number | null)[] = fill(n, null as number | null);
  for (let i = 0; i < n; i++) {
    let rank = 0;
    const $less: int[] = [];
    for (let j = 0; j < n; j++) {
      if (a[j] < a[i] || (a[j] === a[i] && j < i)) {
        rank++;
        $less.push(j);
      }
    }
    out[rank] = a[i];
    $rank[i] = rank;
    $(`${a[i]} より前に来る値は ${rank} 個。`, Bars("配列", a, { p: i, c: $less }), Cells("順位", $rank, { s: i }), Cells("結果", $got, { d: range(n).filter((k) => $got[k] !== null) }));
    $got[rank] = a[i];
    $(`だから ${a[i]} の行き先は ${rank} 番。`, Cells("結果", $got, { d: range(n).filter((k) => $got[k] !== null), s: rank }));
  }
  return out;
}

export const card: Card = {
  id: "rank-sort",
  name: "順位ソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(n²)",
  summary: "自分より小さい値の数を数えると、それがそのまま行き先になるソート。",
  about: [
    "「何番目に置けばよいか」は、ほかの値と比べて数えれば分かる。値ごとの計算が独立しているので、値の数だけ計算機があれば、1 回の比較の時間と足し合わせだけで終わる。並列計算の教材としてよく使われる。",
  ],
  steps: [
    "値を 1 つ選び、自分より小さい値の数を数える",
    "同じ値は、自分より前にあるものだけを数える",
    "数えた数の場所に、その値を書く",
  ],
  traits: [
    "計算量: 逐次では O(n²)。値ごとに別々の計算機が受け持てば O(n)",
    "安定性: 同じ値の数え方により安定になる",
    "場所: 書き出す先に、もう 1 本の配列が要る",
  ],
  input: () => [[5, 3, 8, 3, 1, 7]],
  main: rankSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};

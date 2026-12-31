import { $, Bars, range, sortAsc, sorted, type Card, type int } from "../kit.ts";

function goodPivot(a: int[], lo: int, hi: int): int {
  // 5 個ずつの中央値を集め、その真ん中の値を返す
  const mids: int[] = [];
  for (let i = lo; i <= hi; i += 5) {
    const part = a.slice(i, Math.min(i + 5, hi + 1));
    sortAsc(part);
    mids.push(part[Math.floor(part.length / 2)]);
  }
  sortAsc(mids);
  return mids[Math.floor(mids.length / 2)];
}
function introselect(a: int[], k: int): int {
  let lo = 0, hi = a.length - 1, bad = 0;
  while (lo < hi) {
    const pivot = bad >= 2 ? goodPivot(a, lo, hi) : a[lo];
    let lt = lo, i = lo, gt = hi;
    while (i <= gt) {
      if (a[i] < pivot) {
        [a[lt], a[i]] = [a[i], a[lt]];
        lt++;
        i++;
      } else if (a[i] > pivot) {
        [a[i], a[gt]] = [a[gt], a[i]];
        gt--;
      } else i++;
    }
    const size = hi - lo + 1;
    if (k < lt) hi = lt - 1;
    else if (k > gt) lo = gt + 1;
    else {
      lo = k;
      hi = k;
    }
    const slow = hi - lo + 1 > size / 2;
    $(`${bad >= 2 ? "中央値の中央値" : "先頭"}の ${pivot} で分け、残りは ${hi - lo + 1} 個。${slow ? "あまり縮まなかった" : "よく縮んだ"}。`, Bars("配列", a, { c: range(a.length).filter((x) => x >= lo && x <= hi), p: a.indexOf(pivot) }), { 悪い分け方の回数: bad + (slow ? 1 : 0) });
    if (slow) bad++;
  }
  $(`${k} 番(0 から数える)は ${a[lo]}。`, Bars("配列", a, { d: lo }));
  return a[lo];
}

export const card: Card = {
  id: "introselect",
  name: "イントロセレクト",
  category: "探索",
  sub: "配列探索",
  cost: "最悪 O(n)",
  summary: "ふだんはクイックセレクト、分け方が悪いときだけ中央値の中央値に切り替える選択。",
  about: [
    "クイックセレクトは速いが、運が悪いと O(n²) になる。中央値の中央値は最悪でも O(n) だが、ふだんは遅い。範囲が思うように縮まないときだけ基準の選び方を切り替えれば、両方の良い所が取れる。C++ の nth_element の考え方。",
  ],
  steps: [
    "先頭の値を基準に分け、k 番目がある側だけに進む",
    "範囲が半分以上残ることが続いたら、悪い分け方と判断する",
    "その後は、5 個ずつの中央値から基準を選ぶ",
  ],
  traits: [
    "計算量: 平均も最悪も O(n)",
    "名前: 自分の様子を見て(introspective)切り替えることから",
    "場所: 入れ替えだけなので、余分な配列はほとんど要らない",
  ],
  legend: { p: "基準", c: "残った範囲", d: "答え" },
  input: () => [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 6],
  main: introselect,
  check: (out: int, a: int[], k: int) => out === sorted(a)[k],
};

import { $, Bars, range, type Card, type int } from "../kit.ts";

function searchRotated(a: int[], x: int): int {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] === x) {
      $(`${mid} 番で見つけた。`, Bars("配列", a, { d: mid }));
      return mid;
    }
    const leftSorted = a[lo] <= a[mid];
    $(`${leftSorted ? "左" : "右"}半分が整列している。そこに ${x} は${(leftSorted ? a[lo] <= x && x < a[mid] : a[mid] < x && x <= a[hi]) ? "入る" : "入らない"}。`, Bars("配列", a, { c: mid, p: range(a.length).filter((i) => (leftSorted ? i >= lo && i < mid : i > mid && i <= hi)) }, { lo, hi }));
    if (leftSorted) {
      if (a[lo] <= x && x < a[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (a[mid] < x && x <= a[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
    $(`残りは ${lo}〜${hi}。`, Bars("配列", a, { c: range(a.length).filter((i) => i >= lo && i <= hi) }, { lo, hi }));
  }
  return -1;
}

export const card: Card = {
  id: "rotated-array-search",
  name: "回転した配列の二分探索",
  category: "探索",
  sub: "配列探索",
  cost: "O(log n)",
  summary: "途中で切って前後を入れ替えた整列配列から、二分探索で値を探す。",
  about: [
    "整列した配列を途中で回すと、全体としては整列していない。それでも、真ん中で分けると「どちらか片方は必ず整列している」。その片方に値が入るかどうかだけを見れば、半分を捨てられる。",
  ],
  steps: [
    "真ん中の値と左端を比べ、左半分が整列しているかを知る",
    "整列している側の範囲に探す値が入るなら、そちらへ",
    "入らないなら、反対側へ進む",
  ],
  traits: [
    "計算量: O(log n)。同じ値が混ざると、最悪 O(n) になる",
    "応用: 同じ考えで「切れ目の位置(最小値)」も求められる",
    "実例: 輪のように使う記録(リングバッファ)から時刻を探すとき",
  ],
  input: () => [[9, 11, 13, 14, 16, 18, 1, 2, 4, 5, 6, 8], 5],
  main: searchRotated,
  check: (out: int, a: int[], x: int) => out === a.indexOf(x),
};

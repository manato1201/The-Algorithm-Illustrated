import { $, Cells, INF, range, sorted, type Card, type int, type float } from "../kit.ts";

function medianOfTwo(a: int[], b: int[]): float {
  const m = a.length, n = b.length, half = Math.floor((m + n + 1) / 2);
  let lo = 0, hi = m;
  $(`合わせて ${m + n} 個。左側に ${half} 個入る切り方を探す。`, Cells("短い方", a), Cells("長い方", b));
  while (lo <= hi) {
    const i = Math.floor((lo + hi) / 2), j = half - i;
    const aLeft = i > 0 ? a[i - 1] : -INF, aRight = i < m ? a[i] : INF;
    const bLeft = j > 0 ? b[j - 1] : -INF, bRight = j < n ? b[j] : INF;
    $(`短い方を ${i} 個、長い方を ${j} 個で切る。${aLeft > bRight ? "短い方の左が大きすぎる" : bLeft > aRight ? "長い方の左が大きすぎる" : "左のどれも、右のどれ以下"}。`, Cells("短い方", a, { d: range(i), c: i - 1, p: i < m ? i : -1 }), Cells("長い方", b, { d: range(j), c: j - 1, p: j < n ? j : -1 }));
    if (aLeft > bRight) hi = i - 1;
    else if (bLeft > aRight) lo = i + 1;
    else {
      const left = Math.max(aLeft, bLeft), right = Math.min(aRight, bRight);
      const median = (m + n) % 2 === 1 ? left * 1.0 : (left + right) / 2;
      $(`左側の最大は ${left}、右側の最小は ${right}。`, Cells("短い方", a, { d: range(i), s: [aLeft === left ? i - 1 : -1, aRight === right ? i : -1] }), Cells("長い方", b, { d: range(j), s: [bLeft === left ? j - 1 : -1, bRight === right ? j : -1] }));
      $(`その間をとって、中央値は ${median}。`, { 中央値: median });
      return median;
    }
  }
  return 0.0;
}

export const card: Card = {
  id: "median-of-two-sorted-arrays",
  name: "2 つの整列配列の中央値",
  category: "探索",
  sub: "配列探索",
  cost: "O(log min(m, n))",
  summary: "混ぜずに、切る位置だけを二分探索して全体の中央値を求める。",
  about: [
    "混ぜれば O(m + n) で求まるが、必要なのは真ん中だけ。短い方をどこで切るかを決めると、長い方の切る位置は個数から決まる。「左のどれも右のどれ以下」になる切り方を、二分探索で見つける。",
  ],
  steps: [
    "短い方の配列で、切る位置 i を真ん中にとる",
    "左側の個数が全体の半分になるように、長い方の切る位置 j を決める",
    "短い方の左端の値が大きすぎれば i を減らし、小さすぎれば増やす",
    "境目の値から中央値を計算する",
  ],
  traits: [
    "計算量: 短い方だけを二分探索するので O(log min(m, n))",
    "端の扱い: 切った外側は −∞ と ∞ とみなす",
    "一般化: 同じ考えで、2 つの列の k 番目も求められる",
  ],
  legend: { c: "境目の左の値", p: "境目の右の値", d: "左側", s: "答えを決める 2 つ" },
  input: () => [[11, 12, 13, 14, 18, 20, 21, 30], [1, 2, 3, 5, 7, 8, 9, 10, 15, 16]],
  main: medianOfTwo,
  check: (out: float, a: int[], b: int[]) => out === (sorted([...a, ...b])[8] + sorted([...a, ...b])[9]) / 2,
};

import { $, Cells, Table, eq, range, sorted, type Card, type int } from "../kit.ts";

function insertBefore(chain: int[], x: int, limit: int): int {
  let lo = 0, hi = limit, count = 0;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    count++;
    if (chain[mid] < x) lo = mid + 1;
    else hi = mid;
  }
  chain.push(x);
  for (let k = chain.length - 1; k > lo; k--) chain[k] = chain[k - 1];
  chain[lo] = x;
  $(`${x} を、左の ${limit} 個の中へ ${count} 回の比較で入れた。`, Cells("大きい方から育てた列", chain, { s: lo, c: range(limit + 1).filter((k) => k !== lo) }));
  return count;
}
function mergeInsertionSort(a: int[]): int[] {
  const small: int[] = [], large: int[] = [], chain: int[] = [];
  for (let i = 0; i + 1 < a.length; i += 2) {
    small.push(Math.min(a[i], a[i + 1]));
    large.push(Math.max(a[i], a[i + 1]));
  }
  $("2 つずつ比べて、小さい方と大きい方に分けた。", Table("組", [small, large], undefined, ["小", "大"]));
  for (const x of large) insertBefore(chain, x, chain.length);
  // 入れる順番: 組の番号 0 / 2, 1 / 4, 3 / 10, 9, …, 5
  let from = 0, to = 1, width = 2;
  const partner = [...chain];
  while (from < small.length) {
    for (let k = Math.min(to, small.length) - 1; k >= from; k--) {
      const big = partner[k], x = small[large.indexOf(big)];
      $(`${x} の相手は ${big}。${big} より左だけを探せばよい。`, Cells("大きい方から育てた列", chain, { p: chain.indexOf(big) }));
      insertBefore(chain, x, chain.indexOf(big));
    }
    from = to;
    to += width;
    width = 2 * from - width + 2;
  }
  if (a.length % 2 === 1) insertBefore(chain, a[a.length - 1], chain.length);
  return chain;
}

export const card: Card = {
  id: "merge-insertion-sort",
  name: "マージ挿入ソート(フォード・ジョンソン)",
  category: "ソート",
  sub: "比較ベース",
  cost: "比較の回数がほぼ最少",
  summary: "比較の回数を限界近くまで減らす順番で、二分挿入していくソート。",
  about: [
    "二分探索は、探す範囲が 2ᵏ−1 個のとき最も無駄がない。そこで、入れる順番を工夫して、いつもその大きさの範囲を探すようにする。1959 年の発表から長い間、比較の回数が最も少ない方法だった。",
  ],
  steps: [
    "2 つずつ組にして比べ、大きい方の列を作る",
    "大きい方の列を整列する(本来は再帰。ここでは二分挿入で行う)",
    "小さい方を 3 番目、2 番目、5 番目、4 番目…の順に、相手より左の範囲へ二分挿入する",
  ],
  traits: [
    "比較の回数: 5 個を 7 回で整列できる(二分挿入だと 8 回かかることがある)",
    "順番の意味: 1, 3, 5, 11, 21…(ヤコブスタール数)で区切ると、探す範囲が 2ᵏ−1 個以下にそろう",
    "実用: ずらす手間が多いので、比較がとても高くつく場面向け",
  ],
  input: () => [[7, 2, 9, 4, 6, 1, 8, 3]],
  main: mergeInsertionSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};

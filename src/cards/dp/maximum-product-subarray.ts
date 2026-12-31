import { $, Cells, Table, range, type Card, type int } from "../kit.ts";

function maxProduct(a: int[]): int {
  let hi = a[0], lo = a[0], best = a[0];
  const $hi = [hi], $lo = [lo];
  for (let i = 1; i < a.length; i++) {
    const x = hi * a[i], y = lo * a[i];
    hi = Math.max(a[i], Math.max(x, y));
    lo = Math.min(a[i], Math.min(x, y));
    best = Math.max(best, hi);
    $hi.push(hi);
    $lo.push(lo);
    $(`${a[i]} を見る。候補は ${a[i]}・${x}・${y}。最大 ${hi}、最小 ${lo}。`, Cells("数列", a, { c: i }), Table("そこで終わる区間の積", [range(a.length).map((k) => $hi[k] ?? null), range(a.length).map((k) => $lo[k] ?? null)], { c: [[0, i], [1, i]], s: [[0, $hi.indexOf(best)]] }, ["最大", "最小"]), { いままでの最大: best });
  }
  return best;
}

export const card: Card = {
  id: "maximum-product-subarray",
  name: "積が最大の区間",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n)",
  summary: "負の数も混ざる列から、続いた区間の積の最大を求める。",
  about: [
    "和の最大ならカダネ法で済むが、積では「いちばん小さい負の数」に負の数を掛けると、一気に最大になる。最大だけでなく最小も一緒に持っておけば、次の 1 個で必要なものがそろう。",
  ],
  steps: [
    "そこで終わる区間の、積の最大と最小を持つ",
    "次の数は「自分だけ」「最大 × 自分」「最小 × 自分」の 3 つを比べる",
    "最大の記録を更新する",
  ],
  traits: [
    "計算量: O(n)",
    "考え方: 次の段で必要になる情報を「状態」として持つ",
    "0 の扱い: 0 が来ると、そこで区間が切れる",
  ],
  legend: { c: "いまの数", s: "最大の区間の終わり" },
  input: () => [[2, -3, -2, 4, -1, 0, 3, 2]],
  main: maxProduct,
  check: (out: int, a: int[]) => out === Math.max(...a.flatMap((_, i) => a.slice(i).map((_, j) => a.slice(i, i + j + 1).reduce((p, q) => p * q, 1)))),
};

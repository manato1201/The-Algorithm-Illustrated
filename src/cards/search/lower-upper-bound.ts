import { $, Cells, eq, range, type Card, type int, type bool } from "../kit.ts";

function bound(a: int[], x: int, over: bool): int {
  let lo = 0, hi = a.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const right = over ? a[mid] <= x : a[mid] < x;
    $(`${over ? "上限" : "下限"}を探す。${a[mid]} は${right ? "まだ手前なので、右へ" : "条件を満たすので、ここか左"}。`, Cells("配列", a, { p: range(a.length).filter((i) => i >= lo && i < hi), c: mid }, { lo, hi }));
    if (right) lo = mid + 1;
    else hi = mid;
  }
  $(`${over ? "上限" : "下限"}は ${lo}。`, Cells("配列", a, { d: lo < a.length ? lo : -1 }), { [over ? "上限" : "下限"]: lo });
  return lo;
}
function equalRange(a: int[], x: int): int[] {
  return [bound(a, x, false), bound(a, x, true)];
}

export const card: Card = {
  id: "lower-upper-bound",
  name: "下限・上限の二分探索",
  category: "探索",
  sub: "配列探索",
  cost: "O(log n)",
  summary: "同じ値が並ぶ中の「最初の位置」と「最後の次の位置」を求める二分探索。",
  about: [
    "「見つかったら終わり」の二分探索は、同じ値が何個もあるとどれに当たるか分からない。値以上になる最初の位置(下限)と、値より大きくなる最初の位置(上限)を求めれば、個数も範囲も分かる。C++ の lower_bound と upper_bound がこれ。",
  ],
  steps: [
    "答えのありうる範囲を 0 から n まで(n も含む)にする",
    "真ん中が条件を満たすなら右端を、満たさないなら左端を動かす",
    "範囲が 1 点になったら、そこが境目",
    "下限は「値以上」、上限は「値より大きい」を条件にする",
  ],
  traits: [
    "個数: 上限 − 下限が、その値の個数",
    "ないとき: 下限と上限が同じになり、入れるべき位置を示す",
    "まちがえにくさ: 「見つけたら返す」より、境目を求める形の方が端の扱いで迷わない",
  ],
  legend: { c: "調べる真ん中", p: "まだありうる範囲", d: "答え" },
  input: () => [[1, 3, 3, 3, 5, 7, 7, 9], 3],
  main: equalRange,
  check: (out: int[], a: int[], x: int) => eq(out, [a.filter((v) => v < x).length, a.filter((v) => v <= x).length]),
};

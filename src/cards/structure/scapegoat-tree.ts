import { $, Tree, fill, range, type Card, type int, type Marks } from "../kit.ts";

function size(left: int[], right: int[], v: int): int {
  return v < 0 ? 0 : 1 + size(left, right, left[v]) + size(left, right, right[v]);
}
function flatten(left: int[], right: int[], v: int, out: int[]): void {
  if (v < 0) return;
  flatten(left, right, left[v], out);
  out.push(v);
  flatten(left, right, right[v], out);
}
function rebuild(left: int[], right: int[], row: int[], lo: int, hi: int): int {
  if (lo > hi) return -1;
  const mid = Math.floor((lo + hi) / 2);
  left[row[mid]] = rebuild(left, right, row, lo, mid - 1);
  right[row[mid]] = rebuild(left, right, row, mid + 1, hi);
  return row[mid];
}
function scapegoat(a: int[]): int {
  const n = a.length, left = fill(n, -1), right = fill(n, -1);
  let root = 0, deepest = 1;
  const $see = (k: number, m: Marks) => Tree("二分探索木", range(k).map((v) => range(k).findIndex((u) => left[u] === v || right[u] === v)), m, { names: a.slice(0, k) });
  for (let i = 1; i < n; i++) {
    const path: int[] = [];
    let v = root;
    while (v >= 0) {
      path.push(v);
      v = a[i] < a[v] ? left[v] : right[v];
    }
    const last = path[path.length - 1];
    if (a[i] < a[last]) left[last] = i;
    else right[last] = i;
    path.push(i);
    $(`${a[i]} を追加した。深さは ${path.length}。`, $see(i + 1, { c: i }));
    // 深さの決まり: 大きさ × (2/3)^(深さ-1) が 1 より小さいなら深すぎる
    let room = i + 1.0;
    for (let k = 1; k < path.length; k++) room = (room * 2) / 3;
    if (room < 1) {
      let k = path.length - 2;
      while (k > 0 && 3 * size(left, right, path[k + 1]) <= 2 * size(left, right, path[k])) k--;
      const row: int[] = [];
      flatten(left, right, path[k], row);
      $(`深すぎる。${a[path[k]]} の子が重すぎるので、この部分木を作り直す。`, $see(i + 1, { s: row }));
      const top = rebuild(left, right, row, 0, row.length - 1);
      if (k === 0) root = top;
      else if (left[path[k - 1]] === path[k]) left[path[k - 1]] = top;
      else right[path[k - 1]] = top;
      $(`中央の ${a[top]} を根にして作り直した。`, $see(i + 1, { d: row }));
    }
  }
  for (const x of a) {
    let v = root, d = 1;
    while (a[v] !== x) {
      v = x < a[v] ? left[v] : right[v];
      d++;
    }
    deepest = Math.max(deepest, d);
  }
  return deepest;
}

export const card: Card = {
  id: "scapegoat-tree",
  name: "スケープゴート木",
  category: "データ構造",
  sub: "木構造",
  cost: "ならし O(log n)",
  summary: "偏りすぎたら、原因の部分木だけを丸ごと作り直す二分探索木。",
  about: [
    "赤黒木のように点ごとの色や高さを持たず、深くなりすぎたときだけ「身代わりのヤギ」を 1 つ選んで作り直す。1 回は重くても、作り直しはめったに起きないので、ならせば速い。1989 年と 1993 年に独立に考えられた。",
  ],
  steps: [
    "ふつうの二分探索木として追加する",
    "深さが決まりを超えたら、下から上へ「子が重すぎる点」を探す",
    "見つけた部分木を、中央を根にして作り直す",
  ],
  traits: [
    "計算量: 追加・削除がならして O(log n)",
    "長所: 点に余分な情報を持たない",
    "重すぎるの目安: 子の大きさが、親の大きさの 2/3 を超える",
  ],
  legend: { c: "追加した点", s: "作り直す部分木", d: "作り直した" },
  input: () => [[1, 2, 3, 4, 5, 6, 7, 8, 9]],
  main: scapegoat,
  check: (out: int) => out <= 6,
};

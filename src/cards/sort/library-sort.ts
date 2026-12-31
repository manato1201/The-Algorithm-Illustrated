import { $, Cells, eq, fill, range, sorted, type Card, type int } from "../kit.ts";

function spread(shelf: int[], size: int): int[] {
  // 値を 1 つおきに並べ直す(空きは -1)
  const out = fill(size, -1);
  let k = 0;
  for (const x of shelf) {
    if (x >= 0) {
      out[2 * k + 1] = x;
      k++;
    }
  }
  return out;
}
function librarySort(a: int[]): int[] {
  const n = a.length;
  let shelf: int[] = [a[0]], room = 1;
  const $see = (v: int[]) => v.map((x) => (x < 0 ? null : x));
  for (let i = 1; i < n; i++) {
    if (i >= room) {
      room = 2 * room;
      shelf = spread(shelf, 2 * room + 2);
      $("棚が混んできたので、空きを入れて並べ直した。", Cells("本棚", $see(shelf)));
    }
    let p = shelf.length;
    // 自分より大きい最初の値の場所を探す
    for (let k = shelf.length - 1; k >= 0; k--) {
      if (shelf[k] > a[i]) p = k;
    }
    let gap = p;
    while (gap < shelf.length && shelf[gap] >= 0) gap++;
    if (gap >= shelf.length) {
      // 右に空きがないので、左の空きを使う
      gap = p - 1;
      while (shelf[gap] >= 0) gap--;
      for (let k = gap; k < p - 1; k++) shelf[k] = shelf[k + 1];
      p--;
    } else {
      for (let k = gap; k > p; k--) shelf[k] = shelf[k - 1];
    }
    shelf[p] = a[i];
    $(`${a[i]} を ${p} 番に入れた。空きまでの ${Math.abs(gap - p)} 個だけをずらした。`, Cells("本棚", $see(shelf), { s: range(shelf.length).filter((k) => k >= Math.min(p, gap) && k <= Math.max(p, gap)) }));
  }
  const out: int[] = [];
  for (const x of shelf) {
    if (x >= 0) out.push(x);
  }
  $("空きを飛ばして読むと、整列した列になる。", Cells("本棚", $see(shelf)), Cells("結果", out, { d: range(n) }));
  return out;
}

export const card: Card = {
  id: "library-sort",
  name: "ライブラリソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(n log n)(高い確率で)",
  summary: "本棚のようにすき間を空けておき、ずらす手間を減らす挿入ソート。",
  about: [
    "図書館の本棚は、新しい本が入ることを見込んで所々を空けてある。挿入ソートも、すき間があれば少しずらすだけで済む。すき間が埋まってきたら、棚を広げて並べ直す。",
  ],
  steps: [
    "値の間に空きを入れて並べる",
    "入れる位置を二分探索で探し(空きは飛ばす)、そこに入れる",
    "ふさがっていれば、いちばん近い右の空きまでずらす",
    "値の数が倍になるたびに、空きを入れ直す",
  ],
  traits: [
    "計算量: 高い確率で O(n log n)。ずらす数の平均は定数",
    "場所: 空きのぶん、(1+ε)n のメモリが要る",
    "位置づけ: 「すき間のある配列」は、データベースの索引でも使われる",
  ],
  legend: { c: "比べた値", s: "入れた・ずらした", p: "入れる値" },
  input: () => [[5, 2, 9, 1, 7, 3]],
  main: librarySort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};

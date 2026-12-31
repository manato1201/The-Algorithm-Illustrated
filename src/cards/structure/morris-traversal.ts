import { $, Cells, Graph, eq, range, treeXY, type Card, type int, type Marks } from "../kit.ts";

function morris(left: int[], right: int[], key: int[]): int[] {
  const out: int[] = [];
  const $par = range(7).map((v) => range(7).findIndex((u) => left[u] === v || right[u] === v)), $keep = range(7).filter((v) => v === 0 || $par[v] >= 0), $thread: number[][] = [], $done: number[] = [];
  const $see = (m: Marks) => Graph("木(曲がった線は戻り道)", $keep.length, [...$keep.filter((v) => v).map((v) => [$keep.indexOf($par[v]), $keep.indexOf(v)]), ...$thread.map((e) => e.map((v) => $keep.indexOf(v)))], { ...m, d: $done.map((v) => $keep.indexOf(v)) }, { p: $thread.map((_, i) => $keep.length - 1 + i) }, { dir: true, names: $keep.map((v) => key[v]), xy: treeXY($keep.map((v) => $keep.indexOf($par[v]))) });
  let v = 0;
  while (v >= 0) {
    if (left[v] < 0) {
      out.push(key[v]);
      $done.push(v);
      $(`${key[v]} は左の子がないので読み、右へ進む。`, $see({ c: $keep.indexOf(v) }), Cells("読んだ順", out, { d: out.length - 1 }));
      v = right[v];
      continue;
    }
    let u = left[v];
    while (right[u] >= 0 && right[u] !== v) u = right[u];
    if (right[u] < 0) {
      right[u] = v;
      $thread.push([u, v]);
      $(`左の部分木の右端 ${key[u]} から、${key[v]} への戻り道を付けて左へ進む。`, $see({ c: $keep.indexOf(v), p: $keep.indexOf(u) }));
      v = left[v];
    } else {
      right[u] = -1;
      $thread.pop();
      out.push(key[v]);
      $done.push(v);
      $(`戻ってきた。戻り道を消し、${key[v]} を読んで右へ進む。`, $see({ c: $keep.indexOf(v) }), Cells("読んだ順", out, { d: out.length - 1 }));
      v = right[v];
    }
  }
  return out;
}

export const card: Card = {
  id: "morris-traversal",
  name: "モリスの巡回",
  category: "データ構造",
  sub: "木構造",
  cost: "O(n)、追加の場所 O(1)",
  summary: "再帰もスタックも使わず、空いている枝を一時的に使って木を順に読む。",
  about: [
    "二分木を順に読むには、戻り道を覚えるためのスタックがいる。葉の右の枝はいつも空いているので、そこに「戻る先」を書いておけば、覚える場所がいらない。通り終わったら消すので、木はもとの形に戻る。",
  ],
  steps: [
    "左の子がなければ、自分を読んで右へ進む",
    "左の子があれば、左の部分木の右端を探す",
    "右端に自分への戻り道がなければ付けて左へ、あれば消して自分を読み右へ",
  ],
  traits: [
    "計算量: どの枝も通るのは決まった回数だけなので O(n)",
    "長所: 木がどれだけ深くても、使う場所が増えない",
    "注意: 途中で木の形が変わるので、同時に読むと壊れる",
  ],
  legend: { c: "いまの点", d: "読んだ点", p: "戻り道を付けた点" },
  input: () => [[1, 3, -1, 5, -1, -1, -1], [2, 4, -1, -1, 6, -1, -1], [6, 3, 7, 2, 4, 1, 5]],
  main: morris,
  check: (out: int[]) => eq(out, [1, 2, 3, 4, 5, 6, 7]),
};

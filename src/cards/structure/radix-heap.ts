import { $, Cells, Table, eq, lists, minOf, range, type Card, type int } from "../kit.ts";

function radixHeap(a: int[]): int[] {
  const box = lists(6), out: int[] = [];
  let last = 0;
  const $see = (say: string, m: { c?: number[][]; d?: number[][]; p?: number[][] }) => $(say, Table("入れ物(行 = 違う桁の高さ)", box.map((r) => range(7).map((i) => (i < r.length ? r[i] : ""))), m, ["同じ", "1 桁目", "2 桁目", "3 桁目", "4 桁目", "5 桁目"]), Cells("取り出した値", out, { d: out.length - 1 }), { 最後に出した値: `${last}(${last.toString(2).padStart(5, "0")})` });
  for (const v of a) {
    let b = 0;
    while ((v ^ last) >> b > 0) b++;
    box[b].push(v);
    if (v !== a[0]) $see(`${v}(${v.toString(2).padStart(5, "0")})は、${b} 桁目で違うので、そこへ入れる。`, { c: [[b, box[b].length - 1]] });
  }
  while (out.length < a.length) {
    if (box[0].length === 0) {
      let k = 1;
      while (box[k].length === 0) k++;
      const move = box[k];
      last = minOf(move);
      box[k] = [];
      for (const v of move) {
        let b = 0;
        while ((v ^ last) >> b > 0) b++;
        box[b].push(v);
      }
      $see(`入れ物 0 が空。${k} 桁目の入れ物の最小 ${last} を基準にして、中の ${move.length} 個を分け直す。`, { p: range(k).flatMap((b) => box[b].map((_, i) => [b, i])) });
    }
    const v = box[0].pop()!;
    out.push(v);
    $see(`入れ物 0 にある ${v} は、基準と同じ値。これが最小。`, {});
  }
  return out;
}

export const card: Card = {
  id: "radix-heap",
  name: "基数ヒープ",
  category: "データ構造",
  sub: "木構造",
  cost: "O(log 値の幅)(ならし)",
  summary: "取り出す値が決して小さくならないことを使い、最後に出した値との「違う桁」で入れ物を分けて、並べずに最小を出す。",
  about: [
    "ダイクストラ法では、取り出す距離は必ずだんだん大きくなる。1990 年、アフージャたちは、この性質だけを使う特別なヒープを考えた。いま見ている値から遠いほど大ざっぱに分け、近づいたら細かく分け直す。1 つの値が動くのは、桁の数だけで済む。",
  ],
  steps: [
    "値と、最後に出した値の XOR を取り、いちばん上の桁で入れ物を選ぶ",
    "入れ物 0 が空なら、空でない最初の入れ物から最小を探す",
    "最小を「最後に出した値」にして、その入れ物の中身を分け直す",
  ],
  traits: [
    "条件: 入れる値は、最後に出した値以上",
    "長所: 比べる回数が少なく、とても速い",
  ],
  legend: { c: "いま動かした値", d: "取り出す値", p: "分け直す入れ物" },
  input: () => [[9, 4, 13, 6, 20, 5, 11]],
  main: radixHeap,
  check: (out: int[]) => eq(out, [4, 5, 6, 9, 11, 13, 20]),
};

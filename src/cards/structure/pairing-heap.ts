import { $, Cells, Tree, eq, lists, range, sorted, type Card, type int, type Marks } from "../kit.ts";

function link(key: int[], kids: int[][], a: int, b: int): int {
  if (key[a] <= key[b]) {
    kids[a].push(b);
    return a;
  }
  kids[b].push(a);
  return b;
}
function pairingHeap(a: int[]): int[] {
  const kids: int[][] = lists(a.length), out: int[] = [];
  const $gone = new Set<number>(), $see = (m: Marks) => { const par = a.map((_, v) => kids.findIndex((k, u) => !$gone.has(u) && k.includes(v))), ids = range(a.length).filter((v) => !$gone.has(v)); return Tree("ヒープ", ids.map((v) => ids.indexOf(par[v])), { c: [m.c ?? -1].flat().map((v) => ids.indexOf(v)), s: [m.s ?? -1].flat().map((v) => ids.indexOf(v)), d: [m.d ?? -1].flat().map((v) => ids.indexOf(v)) }, { names: ids.map((v) => a[v]) }); };
  let root = 0;
  for (let i = 1; i < a.length; i++) root = link(a, kids, root, i);
  $("値を 1 つずつ加えた。根がいちばん小さい。", $see({ d: root }), Cells("取り出した値", out));
  for (let t = 0; t < 3; t++) {
    out.push(a[root]);
    const row = [...kids[root]];
    $gone.add(root);
    $(`最小の ${a[root]} を取り出す。子の ${row.map((v) => a[v]).join("・")} が残る。`, $see({ c: row }), Cells("取り出した値", out, { d: range(out.length) }));
    const half: int[] = [];
    for (let i = 0; i < row.length; i += 2) {
      half.push(i < row.length - 1 ? link(a, kids, row[i], row[i + 1]) : row[i]);
    }
    $(`左から 2 つずつ組にして合わせた。`, $see({ d: half }));
    root = half[half.length - 1];
    for (let i = half.length - 2; i >= 0; i--) root = link(a, kids, root, half[i]);
    $(`右から順に 1 つに合わせた。根は ${a[root]}。`, $see({ d: root }));
  }
  return out;
}

export const card: Card = {
  id: "pairing-heap",
  name: "ペアリングヒープ",
  category: "データ構造",
  sub: "木構造",
  cost: "追加 O(1)、取り出し ならし O(log n)",
  summary: "根どうしを比べて片方の下につなぐだけの、とても簡単で速いヒープ。",
  about: [
    "フィボナッチヒープは理論では最速だが、作りが複雑で実際には遅い。1986 年に「比べて、つなぐ」だけの簡単な形が示された。取り出すときに、子を 2 つずつ組にして合わせるのが名前の由来。実際に測ると、たいていこちらの方が速い。",
  ],
  steps: [
    "追加・合併は、根を比べて大きい方を小さい方の子にする",
    "最小の取り出しは、根の子を左から 2 つずつ組にして合わせる",
    "できた木を、右から順に 1 つに合わせる",
  ],
  traits: [
    "計算量: 追加が O(1)、取り出しはならして O(log n)",
    "長所: 番号の管理がいらず、短く書ける",
    "使いどころ: ダイクストラ法の優先度付きキュー",
  ],
  legend: { c: "取り出した根", s: "つながれた", d: "残った根" },
  input: () => [[5, 9, 3, 7, 8, 2, 6]],
  main: pairingHeap,
  check: (out: int[], a: int[]) => eq(out, sorted(a).slice(0, 3)),
};

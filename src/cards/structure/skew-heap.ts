import { $, Cells, Tree, eq, sorted, type Card, type int } from "../kit.ts";

function merge(a: int, b: int, key: int[], left: int[], right: int[], path: int[]): int {
  if (a < 0) return b;
  if (b < 0) return a;
  let x = a, y = b;
  if (key[y] < key[x]) {
    x = b;
    y = a;
  }
  path.push(x);
  const down = merge(right[x], y, key, left, right, path);
  right[x] = left[x];
  left[x] = down;
  return x;
}
function skewHeap(a: int[]): int[] {
  const key: int[] = [], left: int[] = [], right: int[] = [], out: int[] = [];
  let root = -1;
  const $see = (say: string, m: { c?: number; d?: number; p?: number[] }) => { const id: number[] = [], par: number[] = [], sub: string[] = []; const go = (v: number, p: number, s: string) => { if (v < 0) return; const k = id.length; id.push(v); par.push(p); sub.push(s); go(left[v], k, "左"); go(right[v], k, "右"); }; go(root, -1, ""); const at = (v?: number) => (v === undefined ? -1 : id.indexOf(v)); $(say, Tree("ヒープ", par, { c: at(m.c), d: m.c === m.d ? -1 : at(m.d), p: (m.p ?? []).filter((v) => v !== m.c && v !== m.d).map(at) }, { names: id.map((v) => `${key[v]}`), sub }), Cells("取り出した値", out, { d: out.length - 1 })); };
  for (const v of a) {
    key.push(v);
    left.push(-1);
    right.push(-1);
    const path: int[] = [];
    root = merge(root, key.length - 1, key, left, right, path);
    $see(`${v} を入れる。通った ${path.length} 点の、左右の子を入れ替えた。`, { c: key.length - 1, d: root, p: path });
  }
  for (let t = 0; t < 3; t++) {
    out.push(key[root]);
    const path: int[] = [];
    root = merge(left[root], right[root], key, left, right, path);
    $see(`いちばん小さい ${out[t]} を取り出し、左右の子を合わせる。`, { d: root, p: path });
  }
  return out;
}

export const card: Card = {
  id: "skew-heap",
  name: "スキューヒープ",
  category: "データ構造",
  sub: "木構造",
  cost: "O(log n)(ならし)",
  summary: "合わせるたびに左右の子を必ず入れ替えるだけで、つりあいの記録を何も持たずに速さを保つヒープ。",
  about: [
    "左右の深さを覚えておくヒープは、合わせるのは速いが、点ごとに余分な数が要る。1986 年、スレイターとタージャンは、覚えるのをやめて「いつも左右を入れ替える」だけにしても、ならせば同じ速さになることを示した。1 回だけ遅いことはあっても、続けて遅くはならない。",
  ],
  steps: [
    "2 つの根を比べ、小さい方を根にする",
    "残りを、その右の子と合わせる",
    "合わせた後、左右の子を入れ替える",
    "追加は 1 点のヒープと合わせる。取り出しは、根の左右を合わせる",
  ],
  traits: [
    "長所: 書くのがとても短い",
    "弱点: 1 回の操作は、いちばん悪いと O(n)",
  ],
  legend: { c: "いま入れた値", d: "いちばん小さい値", p: "入れ替えた道" },
  input: () => [[7, 3, 9, 1, 8, 5, 2]],
  main: skewHeap,
  check: (out: int[]) => eq(out, sorted([7, 3, 9, 1, 8, 5, 2]).slice(0, 3)),
};

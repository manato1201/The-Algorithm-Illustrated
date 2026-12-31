import { $, Cells, Graph, eq, fill, range, type Card, type int, type Marks } from "../kit.ts";

function write(left: int[], right: int[], value: int[], v: int, lo: int, hi: int, at: int, x: int): int {
  const id = left.length;
  left.push(-1);
  right.push(-1);
  value.push(x);
  if (hi - lo === 1) return id;
  const mid = Math.floor((lo + hi) / 2);
  if (at < mid) {
    left[id] = write(left, right, value, left[v], lo, mid, at, x);
    right[id] = right[v];
  } else {
    left[id] = left[v];
    right[id] = write(left, right, value, right[v], mid, hi, at, x);
  }
  value[id] = 0;
  return id;
}
function persistent(a: int[], edits: int[][], reads: int[][]): int[] {
  const left: int[] = [1, 3, 5, -1, -1, -1, -1], right: int[] = [2, 4, 6, -1, -1, -1, -1];
  const value = fill(3, 0);
  for (const x of a) value.push(x);
  const roots: int[] = [0], out: int[] = [];
  const $xy: [number, number][] = [[0.2, 0], [0.07, 0.5], [0.33, 0.5], [0, 1], [0.15, 1], [0.3, 1], [0.45, 1], [0.6, 0], [0.62, 0.5], [0.62, 1], [1, 0], [0.88, 0.5], [0.82, 1]];
  const $see = (m: Marks) => Graph("版ごとの木", left.length, range(left.length).flatMap((v) => [left[v], right[v]].filter((u) => u >= 0).map((u) => [v, u])), m, undefined, { dir: true, names: range(left.length).map((v) => (left[v] < 0 ? value[v] : roots.includes(v) ? `版${roots.indexOf(v)}` : "")), xy: $xy.slice(0, left.length) });
  $("版 0。葉が配列の中身。", $see({}));
  for (const [from, at, x] of edits) {
    const $n = left.length;
    const r = write(left, right, value, roots[from], 0, a.length, at, x);
    roots.push(r);
    $(`版 ${from} の ${at} 番を ${x} に変えて、版 ${roots.length - 1} を作った。新しい点は ${left.length - $n} 個だけ。`, $see({ s: range(left.length).filter((v) => v >= $n) }));
  }
  for (const [ver, at] of reads) {
    let v = roots[ver], lo = 0, hi = a.length;
    const $path = [v];
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      if (at < mid) {
        v = left[v];
        hi = mid;
      } else {
        v = right[v];
        lo = mid;
      }
      $path.push(v);
    }
    out.push(value[v]);
    $(`版 ${ver} の ${at} 番を読むと ${value[v]}。`, $see({ c: $path.slice(0, -1), d: v }), Cells("読んだ値", out));
  }
  return out;
}

export const card: Card = {
  id: "persistent-array",
  name: "永続配列",
  category: "データ構造",
  sub: "区間・累積クエリ構造",
  cost: "O(log n)",
  summary: "書きかえても前の版が残り、どの時点の中身も読める配列。",
  about: [
    "「元に戻す」や、途中で枝分かれする編集の歴史を持ちたいとき、毎回配列を丸ごと写すのは無駄が多い。木で持てば、書きかえる場所から根までの点だけを新しく作り、残りは前の版と共有できる。",
  ],
  steps: [
    "配列を、葉に値を持つ木にする",
    "書きかえるときは、根から葉までの点だけを新しく作る",
    "新しい根が新しい版。前の根をたどれば、前の版が読める",
  ],
  traits: [
    "計算量: 読み書きが O(log n)。増える点も 1 回に log n 個",
    "共有: 変わらない枝は、版どうしで同じものを指す",
    "使いどころ: 取り消し、関数型の言語の配列",
  ],
  legend: { s: "新しく作った点", c: "読んだ道", d: "読んだ値" },
  input: () => [[7, 3, 5, 1], [[0, 2, 9], [1, 0, 4]], [[0, 2], [1, 2], [2, 0], [1, 0]]],
  main: persistent,
  check: (out: int[]) => eq(out, [5, 9, 4, 7]),
};

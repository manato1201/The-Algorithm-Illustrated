import { $, Cells, Tree, eq, fill, range, sorted, type Card, type int } from "../kit.ts";

function cartesianSort(a: int[]): int[] {
  const n = a.length;
  const left = fill(n, -1), right = fill(n, -1);
  const stack: int[] = [];
  const $par = fill(n, -1);
  for (let i = 0; i < n; i++) {
    let last = -1;
    while (stack.length > 0 && a[stack[stack.length - 1]] > a[i]) last = stack.pop()!;
    left[i] = last;
    if (last >= 0) $par[last] = i;
    if (stack.length > 0) $par[i] = stack[stack.length - 1];
    if (stack.length > 0) right[stack[stack.length - 1]] = i;
    stack.push(i);
    $(`${a[i]} を付けた。${last >= 0 ? "自分より大きい枝を、左の子に引き取る" : "右端の枝の先に付く"}。`, Cells("入力", a, { c: i }), Tree("デカルト木", $par.map((p, k) => (k > i ? -1 : p)).slice(0, i + 1), { s: i, p: stack.slice(0, -1) }, { names: a }));
  }
  const ready: int[] = [stack[0]], out: int[] = [];
  while (ready.length > 0) {
    let best = 0;
    for (let k = 1; k < ready.length; k++) {
      if (a[ready[k]] < a[ready[best]]) best = k;
    }
    const v = ready[best];
    ready[best] = ready[ready.length - 1];
    ready.pop();
    out.push(a[v]);
    if (left[v] >= 0) ready.push(left[v]);
    if (right[v] >= 0) ready.push(right[v]);
    $(`候補の中の最小 ${a[v]} を取り出し、子を候補に入れた。`, Tree("デカルト木", $par, { d: range(n).filter((k) => out.includes(a[k])), s: v, c: ready }, { names: a }), Cells("取り出した順", out, { d: range(out.length) }));
  }
  return out;
}

export const card: Card = {
  id: "cartesian-tree-sort",
  name: "デカルト木ソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(n log n)(ほぼ整列済みなら O(n) に近い)",
  summary: "入力の順番を保った最小の木を作り、根から優先度つきで取り出すソート。",
  about: [
    "デカルト木は「左から右へたどると元の順番、親は子より小さい」木。入力の中の整列している所が、そのまま 1 本の枝になる。取り出しの候補を少なく保てるので、ほぼ整列した入力に強い。",
  ],
  steps: [
    "左から順に、スタックを使ってデカルト木を O(n) で作る",
    "候補に根だけを入れる",
    "候補の中の最小を取り出し、その子を候補に加える",
    "候補がなくなるまで続ける",
  ],
  traits: [
    "計算量: 候補の数を k とすると O(n log k)。整列済みなら k は 1 のまま",
    "ヒープソートとの差: ヒープ全体でなく、いま必要な所だけを候補にする",
    "木の作り方: スタックには右端の枝だけが残る",
  ],
  input: () => [[3, 6, 8, 2, 5, 9, 1, 7]],
  main: cartesianSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};

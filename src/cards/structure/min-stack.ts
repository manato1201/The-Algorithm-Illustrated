import { $, Cells, INF, eq, type Card, type int } from "../kit.ts";

function minStack(ops: int[]): int[] {
  // 0 は取り出し、ほかは積む値
  const val: int[] = [], low: int[] = [], out: int[] = [];
  for (const v of ops) {
    if (v === 0) {
      val.pop();
      low.pop();
    } else {
      const old = low.length > 0 ? low[low.length - 1] : INF;
      val.push(v);
      low.push(Math.min(v, old));
    }
    out.push(low[low.length - 1]);
    const $k = val.length - 1;
    $(v === 0 ? `取り出す。前の最小 ${low[$k]} に、すぐ戻る。` : `${v} を積む。ここまでの最小 ${low[$k]} も一緒に積む。`, Cells("値", val, { [v === 0 ? "p" : "c"]: $k }), Cells("ここまでの最小", low, { d: $k }), { いまの最小: low[$k] });
  }
  return out;
}

export const card: Card = {
  id: "min-stack",
  name: "最小値つきスタック",
  category: "データ構造",
  sub: "区間・累積クエリ構造",
  cost: "O(1)",
  summary: "積む・取り出すに加えて、「いま入っている中の最小」をいつでもすぐに答えられるスタック。",
  about: [
    "最小を 1 つだけ覚えておく方法では、それが取り出されたときに、次の最小が分からなくなる。積むたびに「ここまでの最小」も一緒に積んでおけば、取り出しただけで前の最小に戻る。過去の答えを重ねて残すという、単純だが強い考え方の例になる。",
  ],
  steps: [
    "値を積むとき、いままでの最小と比べた小さい方も積む",
    "取り出すときは、両方を取り出す",
    "最小は、もう 1 つの列のいちばん上",
  ],
  traits: [
    "省メモリー: 最小が変わったときだけ積む方法もある",
    "応用: 2 つ使えば、最小の分かるキューになる",
  ],
  legend: { c: "いま動かした値", d: "いまの最小", p: "積んである値" },
  input: () => [[5, 3, 7, 0, 2, 0, 0, 6, 1, 0]],
  main: minStack,
  check: (out: int[]) => eq(out, [5, 3, 3, 3, 2, 3, 5, 5, 1, 5]),
};

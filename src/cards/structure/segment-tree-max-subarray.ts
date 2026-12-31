import { $, Cells, Tree, eq, lists, range, sum, type Card, type int, type Marks } from "../kit.ts";

function join(x: int[], y: int[]): int[] {
  return [x[0] + y[0], Math.max(x[1], x[0] + y[1]), Math.max(y[2], y[0] + x[2]), Math.max(x[3], y[3], x[2] + y[1])];
}
function maxSubarray(a: int[], changes: int[][]): int[] {
  const n = a.length, node: int[][] = lists(2 * n), out: int[] = [];
  for (let i = 0; i < n; i++) node[n + i] = [a[i], a[i], a[i], a[i]];
  const $par = range(2 * n - 1).map((i) => (i ? Math.floor((i + 1) / 2) - 1 : -1)), $see = (m: Marks) => Tree("中の最大(下は合計)", $par, m, { names: node.slice(1).map((x) => x[3] ?? ""), sub: node.slice(1).map((x) => x[0] ?? "") });
  for (let v = n - 1; v > 0; v--) node[v] = join(node[2 * v], node[2 * v + 1]);
  out.push(node[1][3]);
  $(`葉から順に合わせた。最大の部分和は ${node[1][3]}。`, $see({ d: 0 }), Cells("配列", a));
  for (const [i, x] of changes) {
    a[i] = x;
    let v = n + i;
    node[v] = [x, x, x, x];
    $(`${i} 番を ${x} に変えた。`, $see({ c: v - 1 }), Cells("配列", a, { c: i }));
    while (v > 1) {
      v = Math.floor(v / 2);
      node[v] = join(node[2 * v], node[2 * v + 1]);
      $(`左右から作り直す。合計 ${node[v][0]}、左端から ${node[v][1]}、右端から ${node[v][2]}、中の最大 ${node[v][3]}。`, $see(v > 1 ? { c: v - 1 } : { d: 0 }));
    }
    out.push(node[1][3]);
  }
  return out;
}

export const card: Card = {
  id: "segment-tree-max-subarray",
  name: "最大部分和のセグメント木",
  category: "データ構造",
  sub: "区間・累積クエリ構造",
  cost: "O(log n)",
  summary: "値を変えながら、最大の部分和を何度でもすぐに答える。",
  about: [
    "カダンの方法は速いが、値が 1 つ変わるたびに最初からやり直しになる。区間ごとに「合計・左端からの最大・右端からの最大・中の最大」の 4 つを持てば、左右の区間からその 4 つを作れる。何を持てば合わせられるかを考える、よい例題。",
  ],
  steps: [
    "葉では、4 つとも自分の値",
    "左右を合わせる: 中の最大 = max(左の中, 右の中, 左の右端 + 右の左端)",
    "値を変えたら、葉から根までだけ計算し直す",
  ],
  traits: [
    "計算量: 更新 O(log n)、答えは根を見るだけ",
    "持つもの: 答えだけでは合わせられない。境目をまたぐ分の情報がいる",
  ],
  legend: { c: "計算し直した点", d: "根の答え" },
  input: () => [[2, -4, 3, -1, 2, -5, 4, 1], [[5, 1], [3, -9]]],
  main: maxSubarray,
  check: (out: int[], a: int[], changes: int[][]) => eq(out, (() => { const b = [...a], best = () => Math.max(...range(8).flatMap((i) => range(9).filter((j) => j > i).map((j) => sum(b.slice(i, j))))), r = [best()]; for (const [i, v] of changes) { b[i] = v; r.push(best()); } return r; })()),
};

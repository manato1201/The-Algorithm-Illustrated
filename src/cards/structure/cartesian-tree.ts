import { $, Bars, Tree, fill, range, type Card, type int } from "../kit.ts";

function cartesian(a: int[]): int[] {
  const n = a.length, parent = fill(n, -1), stack: int[] = [];
  for (let i = 0; i < n; i++) {
    let last = -1;
    while (stack.length > 0 && a[stack[stack.length - 1]] > a[i]) last = stack.pop()!;
    if (last >= 0) parent[last] = i;
    if (stack.length > 0) parent[i] = stack[stack.length - 1];
    stack.push(i);
    $(`${a[i]} を入れた。${last >= 0 ? `大きかった ${a[last]} は、その左の子になる。` : "右の端につながる。"}`, Bars("配列", a, { c: i }), Tree("デカルト木", parent.slice(0, i + 1), { c: i, p: stack.slice(0, -1) }, { names: a.slice(0, i + 1), xy: range(i + 1).map((v) => { let d = 0, u = v; while (parent[u] >= 0) { u = parent[u]; d++; } return [(v + 0.5) / n, d / 4]; }) }));
  }
  return parent;
}

export const card: Card = {
  id: "cartesian-tree",
  name: "デカルト木",
  category: "データ構造",
  sub: "木構造",
  cost: "O(n)",
  summary: "配列の順番を保ったまま、値の小さいものほど上に来る木を作る。",
  about: [
    "配列の区間の最小値は、この木では「2 つの点が最初に出会う親」になる。区間の問題が木の問題に変わるので、多くの速い方法の土台になっている。スタックを使うと、左から 1 回なぞるだけで作れる。",
  ],
  steps: [
    "値を左から見て、右の端の道をスタックに持つ",
    "新しい値より大きいものをスタックから下ろし、新しい値の左の子にする",
    "残ったスタックの一番上の、右の子になる",
  ],
  traits: [
    "計算量: どの値も 1 回積まれて 1 回下りるだけの O(n)",
    "性質: 左から順に読むと、もとの配列に戻る",
    "使いどころ: 区間の最小値、ヒストグラムの最大長方形、Treap の一括作成",
  ],
  legend: { c: "新しい値", p: "スタックの中(右端の道)", d: "根" },
  input: () => [[5, 2, 6, 1, 4, 3, 7]],
  main: cartesian,
  check: (out: int[], a: int[]) => out.every((p, i) => p < 0 ? a[i] === Math.min(...a) : a[p] < a[i]),
};

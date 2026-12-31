import { $, Plot, Table, curve, f, range, type Card, type int, type float, type CellMarks } from "../kit.ts";

function evaluate(p: float[], x: float): float {
  let v = 0.0;
  for (const c of p) v = v * x + c;
  return v;
}
function changes(list: float[][], x: float): int {
  let last = 0.0, count = 0;
  for (const p of list) {
    const v = evaluate(p, x);
    if (v * last < 0) count++;
    if (v !== 0) last = v;
  }
  return count;
}
function sturm(coef: int[], lo: int, hi: int): int {
  const n = coef.length, list: float[][] = [[], []];
  for (let i = 0; i < n; i++) list[0].push(coef[i] + 0.0);
  for (let i = 0; i < n - 1; i++) list[1].push(coef[i] * (n - 1 - i) + 0.0);
  const $see = (m: CellMarks) => Table("スツルムの列(係数と両端の値)", list.map((p) => [...range(n - p.length).map(() => null), ...p.map((v) => f(v, 1)), f(evaluate(p, lo), 1), f(evaluate(p, hi), 1)]), m, list.map((_, i) => `p${i}`), [...range(n).map((i) => (n - 1 - i ? `x^${n - 1 - i}` : "定数")), "左端", "右端"]);
  $("もとの多項式と、その微分から始める。", $see({}));
  while (list[list.length - 1].length > 1) {
    const b = list[list.length - 1];
    let r = [...list[list.length - 2]];
    while (r.length >= b.length) {
      const t = r[0] / b[0], next: float[] = [];
      for (let i = 1; i < r.length; i++) next.push(i < b.length ? r[i] - t * b[i] : r[i]);
      r = next;
    }
    const neg: float[] = [];
    for (const v of r) neg.push(-v);
    list.push(neg);
    $("割った余りの符号を逆にして、列に加えた。", $see({ s: range(n + 2).map((c) => [list.length - 1, c]) }));
  }
  const a = changes(list, lo), b = changes(list, hi);
  $(`左端では符号が ${a} 回変わる。`, $see({ c: list.map((_, i) => [i, n]) }), { 左端: a });
  $(`右端では ${b} 回。差の ${a - b} が、間にある根の数。`, $see({ c: list.map((_, i) => [i, n]), p: list.map((_, i) => [i, n + 1]) }), { 左端: a, 右端: b });
  $(`グラフを描いても、確かに ${a - b} か所で軸を横切る。`, Plot("多項式", { line: { i: [curve((x) => evaluate(coef, x), lo, hi, 50)] }, pt: { d: [[-3, 0], [1, 0], [2, 0]] } }));
  return a - b;
}

export const card: Card = {
  id: "sturm-sequence",
  name: "スツルムの定理",
  category: "数値計算",
  sub: "求根アルゴリズム",
  cost: "O(n²)",
  summary: "根を求めずに、「この範囲に実数の根がいくつあるか」を正確に数える。",
  about: [
    "ニュートン法は根を見つけてくれるが、見落としがないかは教えてくれない。1829 年にスツルムが、多項式から割り算で作った列の「符号の変わる回数」が、範囲の両端でどれだけ減るかを見れば、間にある根の数と一致することを示した。",
  ],
  steps: [
    "多項式と、その微分から始める",
    "割った余りに −1 を掛けたものを、次々に列に加える",
    "範囲の左端と右端で符号の変わる回数を数え、引く",
  ],
  traits: [
    "計算量: 割り算が n 回",
    "使いどころ: 根を 1 つずつの区間に分ける。固有値の数え上げ",
  ],
  legend: { c: "左端での符号", p: "右端での符号", d: "根の数" },
  input: () => [[1, 0, -7, 6], -4, 4],
  main: sturm,
  check: (out: int) => out === 3,
};

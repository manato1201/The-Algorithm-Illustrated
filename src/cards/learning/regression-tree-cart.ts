import { $, Plot, f, near, range, sum, type Card, type int, type float } from "../kit.ts";

function spread(y: int[], a: int, b: int): float {
  let total = 0, square = 0;
  for (let i = a; i < b; i++) {
    total += y[i];
    square += y[i] * y[i];
  }
  return square - (total * total) / (b - a);
}
function regressionTree(y: int[], depth: int): float[] {
  const n = y.length;
  let part = [[0, n]];
  const $cut: number[] = [], $done: number[][] = [], $draw = (say: string, c: number[], h: number[][], parts = part) => { const st: number[][] = []; parts.forEach(([a, b]) => { const m = sum(y.slice(a, b)) / (b - a); st.push([a - 0.5, m], [b - 0.5, m]); }); $(say, Plot("データと予測(横は x)", { line: { d: [st], p: $cut.map((q) => [[q - 0.5, 0], [q - 0.5, 9]]), c: c.map((q) => [[q - 0.5, 0], [q - 0.5, 9]]) }, pt: { i: y.map((v, i) => [i, v]) } }), Plot("分ける場所ごとの、ずれの合計", { line: { i: [[[0, 0], [n, 0]]], c: [h] } })); };
  $draw("初めは、全体の平均だけで答える。", [], []);
  for (let d = 0; d < depth; d++) {
    const next: int[][] = [];
    for (const [a, b] of part) {
      let best: float = 1e9, at = a;
      const $h: number[][] = [];
      for (let k = a + 1; k < b; k++) {
        const v = spread(y, a, k) + spread(y, k, b);
        $h.push([k, v]);
        if (v < best - 1e-9) {
          best = v;
          at = k;
        }
      }
      $draw(`${a} から ${b - 1} の間で、分ける場所を全部試す。`, range(b - a - 1).map((k) => a + 1 + k), $h);
      next.push([a, at]);
      next.push([at, b]);
      $cut.push(at);
      const $z = $done.push([a, at], [at, b]), $w = [...$done.filter((q) => !$done.some((r) => r !== q && q[0] <= r[0] && r[1] <= q[1])), ...part.filter((q) => !$done.some((r) => q[0] <= r[0] && r[1] <= q[1]))].sort((p, q) => p[0] - q[0]);
      $draw(`x = ${at} で分けると、ずれの合計が ${f(best, 1)} でいちばん小さい。`, [], $h, $w);
    }
    part = next;
  }
  const out: float[] = [];
  for (const [a, b] of part) {
    let total = 0;
    for (let i = a; i < b; i++) total += y[i];
    for (let i = a; i < b; i++) out.push(total / (b - a));
  }
  return out;
}

export const card: Card = {
  id: "regression-tree-cart",
  name: "回帰木(CART)",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "O(特徴 × 数 log 数)",
  summary: "「どこで 2 つに分ければ、両側の値がいちばんそろうか」をくり返し、質問の木で数を予測する。",
  about: [
    "1984 年、ブライマンたちは、種類を当てる木と数を当てる木を 1 つの考えでまとめた本(CART)を出した。分けた後の値を平均とのずれで測るだけなので、式の形を決めなくても、折れ曲がった関係や急な段差に合わせられる。勾配ブースティングの部品としても使われる。",
  ],
  steps: [
    "分ける場所を全部試し、両側の「平均とのずれの 2 乗」の合計を比べる",
    "いちばん小さい所で分ける",
    "両側で同じことをくり返す",
    "葉では、入った値の平均を答える",
  ],
  traits: [
    "長所: 質問の形なので、人が読める",
    "弱点: 深くしすぎると、でたらめな揺れまで覚えてしまう",
  ],
  legend: { i: "データ", c: "試した分け方", d: "予測(階段)", p: "決めた分け目" },
  input: () => [[2, 3, 2, 3, 7, 8, 7, 8, 8, 4, 5, 4, 1, 1, 2, 1], 2],
  main: regressionTree,
  check: (out: float[], y: int[]) => near(out[0], 2.5) && near(out[5], 6.375) && near(sum(out), sum(y)) && new Set(out).size === 4,
};

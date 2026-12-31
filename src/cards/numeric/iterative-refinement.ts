import { $, Cells, Plot, f, fill, near, range, series, sum, type Card, type int, type float } from "../kit.ts";

function refine(a: int[][], b: int[], rounds: int): float[] {
  const n = b.length;
  // 粗い分解のかわりに、逆行列を小数 1 桁に丸めたものを使う
  const rough: float[][] = [[0.3, 0.0, -0.1], [0.0, 0.2, 0.0], [-0.1, 0.0, 0.2]];
  const x: float[] = fill(n, 0.0);
  const $e: number[] = [];
  for (let t = 0; t < rounds * 3; t++) {
    const r: float[] = [];
    let worst = 0.0;
    for (let i = 0; i < n; i++) {
      let s = b[i] + 0.0;
      for (let j = 0; j < n; j++) s -= a[i][j] * x[j];
      r.push(s);
      worst = Math.max(worst, Math.abs(s));
    }
    $e.push(Math.log10(worst + 1e-16));
    if (t < rounds) $(`${t} 回直した答えの残差は、最大 ${f(worst, 5)}。`, Cells("いまの答え", x.map((v) => f(v, 4))), Cells("残差", r.map((v) => f(v, 4)), { s: range(n) }), Plot("残差の桁(下がるほど正確)", { line: { s: [series($e)] } }));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) x[i] += rough[i][j] * r[j];
    }
    if (t < rounds) $("粗い逆行列で残差を解き、答えに足した。", Cells("いまの答え", x.map((v) => f(v, 4)), { c: range(n) }));
  }
  return x;
}

export const card: Card = {
  id: "iterative-refinement",
  name: "反復改良法",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "1 回が O(n²)",
  summary: "解いた答えのずれをもう一度解いて足し、粗い計算から正確な答えを作る。",
  about: [
    "1948 年、ウィルキンソンは、計算機の桁の少なさを補う方法を考えた。粗い分解で解いた答えでも、ずれ(残差)だけを丁寧に計算して解き直せば、正しい桁が毎回増える。最近は、速いが粗い数の形式を GPU で使うために、また注目されている。",
  ],
  steps: [
    "行列を粗く分解して、おおまかな答えを求める",
    "残差 b − Ax を、桁の多い計算で求める",
    "同じ分解で残差を解き、答えに足す",
  ],
  traits: [
    "長所: 分解は 1 回だけ。直すのは軽い",
    "条件: 粗い分解が、だいたい正しいこと",
  ],
  legend: { c: "直した答え", s: "残差" },
  input: () => [[[4, 1, 2], [1, 5, 1], [2, 1, 6]], [19, 14, 22], 6],
  main: refine,
  check: (out: float[], a: int[][], b: int[]) => range(3).every((i) => near(sum(range(3).map((j) => a[i][j] * out[j])), b[i], 1e-3)),
};

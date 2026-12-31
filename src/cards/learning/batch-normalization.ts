import { $, Plot, Table, f, grid, near, range, sum, type Card, type float } from "../kit.ts";

function batchNorm(x: float[][], gamma: float[], beta: float[]): float[][] {
  const n = x.length, m = x[0].length, out = grid(n, m, 0.0);
  const $see = (say: string, j: number, how: string, r: Record<string, string>) => $(say, Table("入ってきた値(行 = 1 件、列 = 特徴)", x, { c: range(n).map((i) => [i, j]) }), Table("そろえた値", out.map((q) => q.map((v) => f(v))), { [how]: range(n).map((i) => [i, j]) }), Plot("値の散らばり(縦は特徴)", { box: [-3, -0.5, 7, 2.5], pt: { i: x.flatMap((q) => q.slice(0, 1).map((v) => [v, 0] as [number, number])), d: out.flatMap((q) => q.map((v, k) => [v, k] as [number, number])).filter(([, k]) => k <= j) } }), r);
  for (let j = 0; j < m; j++) {
    let mean = 0.0, wide = 0.0;
    for (let i = 0; i < n; i++) mean += x[i][j] / n;
    for (let i = 0; i < n; i++) wide += ((x[i][j] - mean) * (x[i][j] - mean)) / n;
    $see(`特徴 ${j}。平均は ${f(mean)}、広がりは ${f(Math.sqrt(wide))}。`, j, "p", {});
    for (let i = 0; i < n; i++) out[i][j] = (x[i][j] - mean) / Math.sqrt(wide + 1e-9);
    $see(`平均を引いて広がりで割る。平均 0、広がり 1 になった。`, j, "c", {});
    for (let i = 0; i < n; i++) out[i][j] = gamma[j] * out[i][j] + beta[j];
    $see(`学んだ倍率 ${gamma[j]} を掛け、${beta[j]} を足す。必要なら、元の形にも戻せる。`, j, "d", {});
  }
  return out;
}

export const card: Card = {
  id: "batch-normalization",
  name: "バッチ正規化",
  category: "機械学習",
  sub: "最適化基礎",
  cost: "O(値の数)",
  summary: "層に入る値を、まとまりごとに平均 0・広がり 1 にそろえ直してから、学んだ倍率とずらしを掛けて次へ渡す。",
  about: [
    "層を重ねると、前の層が変わるたびに入ってくる値の範囲が動き、学習が進みにくくなる。2015 年、ヨッフェとセゲディは、層の入り口で毎回そろえ直すと、学ぶ速さを大きくでき、初めの値の決め方にも強くなることを示した。深いネットワークを当たり前にした工夫の 1 つ。",
  ],
  steps: [
    "まとまりの中で、特徴ごとに平均と分散を出す",
    "(値 − 平均) ÷ √分散 にする",
    "学んだ倍率 γ とずらし β を掛けて足す",
  ],
  traits: [
    "使うとき: 1 件ずつの予測では、学習中にためた平均と分散を使う",
    "弱点: まとまりが小さいと、平均が揺れて不安定になる",
  ],
  legend: { i: "そろえる前", c: "いま計算している列", d: "そろえた値" },
  input: () => [[[1, 200, 0.1], [2, 260, 0.4], [3, 240, 0.2], [6, 300, 0.5]], [1, 2, 1], [0, 1, 0]],
  main: batchNorm,
  check: (out: float[][], _x: float[][], _gamma: float[], beta: float[]) => range(3).every((j) => near(sum(out.map((r) => r[j])) / 4, beta[j], 1e-6)),
};

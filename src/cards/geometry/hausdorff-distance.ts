import { $, INF, Plane, f, near, type Card, type int, type float } from "../kit.ts";

function hausdorff(a: int[][], b: int[][]): float {
  let worst = 0;
  let $w: number[] = [0, 0, 0, 0];
  for (let side = 0; side < 2; side++) {
    const from = side === 0 ? a : b, to = side === 0 ? b : a;
    for (const p of from) {
      let near2 = INF;
      let $q: number[] = [];
      for (const q of to) {
        const d = (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]);
        if (d < near2) $q = q;
        near2 = Math.min(near2, d);
      }
      if (near2 > worst) $w = [...p, ...$q];
      worst = Math.max(worst, near2);
      $(`${side ? "B" : "A"} の (${p[0]}, ${p[1]}) から、いちばん近い相手まで ${f(Math.sqrt(near2), 2)}。`, Plane("2 つの点の集まり(A は左の形、B は右の形)", { box: [0, 0, 10, 9], line: { i: [a, b] }, pt: { i: [...a, ...b], c: [p], p: [$q] }, seg: { c: [[...p, ...$q] as [number, number, number, number]], s: [$w as [number, number, number, number]] } }), { いちばん離れた距離: f(Math.sqrt(worst), 2) });
    }
  }
  return Math.sqrt(worst);
}

export const card: Card = {
  id: "hausdorff-distance",
  name: "ハウスドルフ距離",
  category: "計算幾何",
  sub: "分割統治・走査",
  cost: "O(nm)",
  summary: "2 つの点の集まりが、いちばん離れているところでどれだけ違うかを測る。",
  about: [
    "2 つの形が似ているかを 1 つの数で表したい。「A の点のうち、B から最も遠いもの」の距離と、その逆の、大きい方を取る。どちらか一方だけだと、片方にしかない飛び出しを見逃す。形の比較や、画像の型合わせに使われる。",
  ],
  steps: [
    "A の点ごとに、B のいちばん近い点までの距離を求める",
    "その中の最大が、A から B への距離",
    "逆向きも求め、大きい方を答えにする",
  ],
  traits: [
    "計算量: 素朴には O(nm)。空間の木を使えば速くなる",
    "弱点: 1 つの外れた点で大きくなる(平均や上位 k 番目を使う形もある)",
  ],
  legend: { c: "調べている点", p: "いちばん近い点", s: "最も離れた組" },
  input: () => [[[1, 1], [3, 6], [5, 2], [7, 5]], [[2, 2], [4, 5], [6, 3], [9, 8]]],
  main: hausdorff,
  check: (out: float, a: int[][], b: int[][]) => near(out, Math.sqrt(Math.max(...a.map((p) => Math.min(...b.map((q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2))), ...b.map((q) => Math.min(...a.map((p) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2)))))),
};

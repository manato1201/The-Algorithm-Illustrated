import { $, Plot, curve, f, grid, maxOf, near, range, type Card, type int, type float, type Pt } from "../kit.ts";

function remez(first: float[], rounds: int): float[] {
  const x = [...first], n = 4;
  let out = [0.0, 0.0, 0.0, 0.0];
  let $first: Pt[] = [];
  for (let t = 0; t < rounds; t++) {
    const a = grid(n, n + 1, 0.0);
    for (let i = 0; i < n; i++) {
      a[i][0] = 1;
      a[i][1] = x[i];
      a[i][2] = x[i] * x[i];
      a[i][3] = i % 2 === 0 ? 1 : -1;
      a[i][4] = Math.exp(x[i]);
    }
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) {
        if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
      }
      for (let k = 0; k <= n; k++) {
        const v = a[c][k];
        a[c][k] = a[p][k];
        a[p][k] = v;
      }
      for (let r = 0; r < n; r++) {
        if (r === c) continue;
        const q = a[r][c] / a[c][c];
        for (let k = c; k <= n; k++) a[r][k] -= q * a[c][k];
      }
    }
    out = [a[0][4] / a[0][0], a[1][4] / a[1][1], a[2][4] / a[2][2], a[3][4] / a[3][3]];
    const $e = (v: number) => 1000 * (Math.exp(v) - out[0] - out[1] * v - out[2] * v * v), $c = curve($e, 0, 1, 80), $h = 1000 * Math.abs(out[3]), $see = (say: string) => $(say, Plot("ずれ(1000 倍)", { line: { p: [[[0, $h], [1, $h]], [[0, -$h], [1, -$h]]], s: $first.length ? [$first] : [], d: [$c] }, pt: { c: x.map((v) => [v, $e(v)] as Pt) }, box: [0, -16, 1, 16] }), { そろえた高さ: f($h), いちばん大きなずれ: f(Math.max(...$c.map((v) => Math.abs(v[1])))) });
    if ($first.length === 0) $first = $c;
    $see(`${t + 1} 回目。4 つの点で、ずれが +・−・+・− と同じ高さになる 2 次式を解く。`);
    // 内側の 2 点を、ずれの山と谷へ動かす
    for (let m = 1; m <= 2; m++) {
      let best = x[m], high = -1.0;
      for (let k = 1; k < 1000; k++) {
        const v = k / 1000, e = Math.exp(v) - out[0] - out[1] * v - out[2] * v * v;
        const s = (m % 2 === 0 ? 1 : -1) * (out[3] > 0 ? 1 : -1);
        if (e * s > high) {
          high = e * s;
          best = v;
        }
      }
      x[m] = best;
    }
    if (t < 2) $see("ずれの山と谷の、本当の場所へ点を移す。");
  }
  return out;
}

export const card: Card = {
  id: "remez-minimax-approximation",
  name: "ルメズ法(最大のずれを最小にする)",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "1 回が O(次数³ + 探す点)",
  summary: "ずれの山と谷の高さが全部そろうまで点を動かし、いちばん大きなずれが最小になる多項式を作る。",
  about: [
    "最小二乗法は全体の平均を良くするが、どこか 1 か所で大きく外れることがある。計算機の sin や exp では、どこでも決めた桁まで合うことが大切。19 世紀にチェビシェフは、最良の式では、ずれが同じ高さで山と谷をくり返すことを見つけ、1934 年にルメズが、その式を求める手順を作った。",
  ],
  steps: [
    "次数 + 2 個の点を選ぶ",
    "その点で、ずれが +E, −E, +E … となる式を解く",
    "ずれの山と谷の、本当の場所を探して点を移す",
    "高さがそろったら終わり",
  ],
  traits: [
    "使い道: 数学関数のライブラリ、信号のふるいの設計",
  ],
  legend: { d: "作った式のずれ", c: "選んだ点", p: "そろえたい高さ", s: "初めの式のずれ" },
  input: () => [[0, 0.3, 0.8, 1], 4],
  main: remez,
  check: (out: float[]) => near(maxOf(range(501).map((i) => Math.abs(Math.exp(i / 500) - out[0] - out[1] * (i / 500) - out[2] * (i / 500) ** 2))), Math.abs(out[3]), 1e-4),
};

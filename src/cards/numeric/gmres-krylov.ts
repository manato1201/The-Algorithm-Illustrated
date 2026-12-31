import { $, Bars, Table, f, fill, near, range, sum, type Card, type float } from "../kit.ts";

function gmres(a: float[][], b: float[]): float[] {
  const n = b.length, q: float[][] = [], w: float[][] = [];
  let norm = 0.0;
  for (const v of b) norm += v * v;
  norm = Math.sqrt(norm);
  const x = fill(n, 0.0), left = [...b], dir: float[] = [];
  for (const v of b) dir.push(v / norm);
  const $r = [norm], $see = (say: string, c: number) => $(say, Table("作った向き(行)", range(n).map((k) => (q[k] ? q[k].map((v) => +v.toFixed(2)) : fill(n, "" as unknown as number))), { c: c < 0 ? [] : range(n).map((j) => [c, j]), p: range(Math.max(0, c)).flatMap((k) => range(n).map((j) => [k, j])) }), Bars("残りの大きさ", $r.map((v) => +v.toFixed(2)), { d: $r.length - 1 }), { 答え: x.map((v) => f(v)).join(", ") });
  let next = dir;
  for (let k = 0; k < n; k++) {
    // 前の向き(行列を掛けた後)と直角にそろえる
    const p = [...next];
    const ap: float[] = [];
    for (let i = 0; i < n; i++) {
      let s = 0.0;
      for (let j = 0; j < n; j++) s += a[i][j] * p[j];
      ap.push(s);
    }
    for (let m = 0; m < w.length; m++) {
      let s = 0.0;
      for (let i = 0; i < n; i++) s += ap[i] * w[m][i];
      for (let i = 0; i < n; i++) {
        ap[i] -= s * w[m][i];
        p[i] -= s * q[m][i];
      }
    }
    let len = 0.0;
    for (const v of ap) len += v * v;
    len = Math.sqrt(len);
    if (len < 1e-12) break;
    for (let i = 0; i < n; i++) {
      ap[i] /= len;
      p[i] /= len;
    }
    q.push(p);
    w.push(ap);
    let s = 0.0, rest = 0.0;
    for (let i = 0; i < n; i++) s += left[i] * ap[i];
    for (let i = 0; i < n; i++) {
      x[i] += s * p[i];
      left[i] -= s * ap[i];
      rest += left[i] * left[i];
    }
    const $a = $r.push(Math.sqrt(rest));
    $see(`${k + 1} 本目の向きを加え、残りが最小になるように混ぜる。残りは ${f(Math.sqrt(rest), 3)}。`, k);
    next = [...ap];
  }
  $see("残りがなくなった。答えが出た。", -1);
  return x;
}

export const card: Card = {
  id: "gmres-krylov",
  name: "GMRES(一般化最小残差法)",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "k 回で O(k × 行列の掛け算 + k²n)",
  summary: "行列を掛け続けてできる向きの中から、残りの大きさが最小になる組み合わせを選んで、連立方程式の答えに近づける。",
  about: [
    "共役勾配法はとても速いが、対称な行列にしか使えない。1986 年、サードとシュルツは、どんな行列でも使えて、残りの大きさが決して増えない方法を発表した。流れの計算のような、対称でない大きな方程式を解く標準の道具になっている。",
  ],
  steps: [
    "残りのベクトル r を、長さ 1 にして 1 本目の向きにする",
    "行列を掛け、前の向きと直角になるように直して、次の向きにする",
    "その向きの中で、残りが最小になる混ぜ方を求める",
    "残りが十分に小さくなるまで向きを増やす",
  ],
  traits: [
    "代わりの手間: 向きを全部覚える。多くなったら、いったん作り直す",
  ],
  legend: { d: "残りの大きさ", p: "作った向き", c: "新しい向き" },
  input: () => [[[4, 1, 0, 0, 1], [0, 5, 1, 0, 0], [2, 0, 6, 1, 0], [0, 1, 0, 3, 1], [1, 0, 0, 1, 4]], [6, 7, 15, 10, 9]],
  main: gmres,
  check: (out: float[], a: float[][], b: float[]) => a.every((r, i) => near(sum(r.map((v, j) => v * out[j])), b[i], 1e-6)),
};

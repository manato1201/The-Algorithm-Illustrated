import { $, Plot, Table, f, grid, near, range, series, sum, type Card, type int, type float } from "../kit.ts";

function newtonSchulz(a: float[][], rounds: int): float[][] {
  const n = a.length;
  let size = 0.0;
  for (const r of a) {
    for (const v of r) size += v * v;
  }
  const x = grid(n, n, 0.0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) x[i][j] = a[j][i] / size;
  }
  const $h: number[] = [];
  for (let t = 1; t <= rounds; t++) {
    const e = grid(n, n, 0.0), add = grid(n, n, 0.0);
    let big = 0.0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        let s = i === j ? 1.0 : 0.0;
        for (let k = 0; k < n; k++) s -= a[i][k] * x[k][j];
        e[i][j] = s;
        big += s * s;
      }
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        for (let k = 0; k < n; k++) add[i][j] += x[i][k] * e[k][j];
      }
    }
    const $a = $h.push(Math.log10(Math.sqrt(big) + 1e-17));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) x[i][j] += add[i][j];
    }
    const $all = range(n * n).map((k) => [Math.floor(k / n), k % n]);
    $(`${t} 回目。残りの大きさは ${Math.sqrt(big) < 0.001 ? Math.sqrt(big).toExponential(1) : f(Math.sqrt(big), 3)}。X に X E を足す。`, Table("残り E = I − A X", e.map((r) => r.map((v) => f(v, 4))), { c: $all }), Table("逆行列 X", x.map((r) => r.map((v) => f(v, 4))), { d: $all }), Plot("残りの桁(10 の何乗か)", { line: { i: $h.length > 1 ? [series($h, 1, 1)] : [] }, pt: { p: [[t, $h[t - 1]]] }, box: [0, -16, rounds, 1] }));
  }
  return x;
}

export const card: Card = {
  id: "newton-schulz-inverse",
  name: "ニュートン・シュルツ法(掛け算だけの逆行列)",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "1 回が行列の掛け算 2 回",
  summary: "X を X(2I − AX) に置きかえるだけで、逆行列に近づく。割り算がなく、正しい桁数が 1 回ごとに倍になる。",
  about: [
    "1933 年、シュルツは、割り算を掛け算だけで求めるニュートン法が、行列でもそのまま使えることに気づいた。掃き出し法は 1 列ずつ順番に進むので、同時に計算するのが苦手だが、行列の掛け算なら、たくさんの計算を同時にできる。GPU の時代になって、また使われるようになった。",
  ],
  steps: [
    "X を、A の転置を大きさで割った物で始める",
    "残り E = I − A X を計算する",
    "X に X E を足す",
    "残りが十分小さくなるまでくり返す",
  ],
  traits: [
    "始め方が大事: 残りの大きさが 1 より小さくないと、外れていく",
  ],
  legend: { c: "残り", d: "逆行列", p: "残りの大きさ" },
  input: () => [[[4, 1, 0], [1, 3, 1], [0, 1, 2]], 9],
  main: newtonSchulz,
  check: (out: float[][], a: float[][]) => a.every((r, i) => range(3).every((j) => near(sum(range(3).map((k) => r[k] * out[k][j])), i === j ? 1 : 0, 1e-6))),
};

import { $, Cells, Table, f, fill, grid, near, range, sum, type Card, type int, type float } from "../kit.ts";

function lanczos(a: float[][], m: int): float[][] {
  const n = a.length, t = grid(m, m, 0.0);
  let q = fill(n, 1 / Math.sqrt(n)), old = fill(n, 0.0);
  let beta = 0.0;
  const $see = (say: string, c: number[][], r: number[]) => $(say, Table("元の行列", a), Table("小さくなった行列", t.map((x) => x.map((v) => f(v))), { c, d: range(m * m).map((i) => [Math.floor(i / m), i % m]).filter(([y, x]) => t[y][x] !== 0 && !c.some(([i, j]) => i === y && j === x)) }), Cells("いまのベクトル q", r.map((v) => f(v)), {}));
  for (let k = 0; k < m; k++) {
    const w: float[] = [];
    let alpha = 0.0;
    for (let i = 0; i < n; i++) {
      let v = 0.0;
      for (let j = 0; j < n; j++) v += a[i][j] * q[j];
      w.push(v);
      alpha += v * q[i];
    }
    t[k][k] = alpha;
    $see(`行列を q に掛ける。q と同じ向きの分が α = ${f(alpha)}。対角に書く。`, [[k, k]], q);
    let size = 0.0;
    for (let i = 0; i < n; i++) {
      w[i] -= alpha * q[i] + beta * old[i];
      size += w[i] * w[i];
    }
    beta = Math.sqrt(size);
    if (k + 1 === m || beta < 1e-9) break;
    t[k][k + 1] = beta;
    t[k + 1][k] = beta;
    old = q;
    const next: float[] = [];
    for (const v of w) next.push(v / beta);
    q = next;
    $see(`前の 2 本の向きを引いた残りの長さが β = ${f(beta)}。長さ 1 にして次の q にする。`, [[k, k + 1], [k + 1, k]], q);
  }
  return t;
}

export const card: Card = {
  id: "lanczos-tridiagonalization",
  name: "ランチョス法(三重対角化)",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "1 回が行列とベクトルの掛け算 1 つ",
  summary: "行列を掛けては前の 2 本と直角に直し、大きな対称行列を、対角とその両どなりだけの小さな行列に縮める。",
  about: [
    "1950 年、ランチョスは、大きな行列の固有値を、行列を掛けることだけで求める方法を考えた。対称な行列なら、直角にする相手は直前の 2 本だけでよい。行列の中身を書きかえないので、0 の多い巨大な行列に向き、量子力学の計算や、文書の意味の分析で活躍してきた。",
  ],
  steps: [
    "長さ 1 のベクトル q から始める",
    "行列を掛け、q の成分(α)と、1 つ前の成分(β)を引く",
    "残りの長さが次の β。長さ 1 にして次の q にする",
    "α と β を並べると、三重対角行列になる",
  ],
  traits: [
    "分かること: 大きい固有値と小さい固有値から先に、正確に出る",
    "弱点: 丸め誤差で直角がくずれる。直し直す工夫が要る",
  ],
  legend: { c: "いま決めた数", d: "できた三重対角", p: "次のベクトル" },
  input: () => [[[4, 1, 0, 2, 1], [1, 3, 1, 0, 0], [0, 1, 5, 1, 2], [2, 0, 1, 2, 0], [1, 0, 2, 0, 6]], 5],
  main: lanczos,
  check: (out: float[][], a: float[][]) => near(sum(range(5).map((i) => out[i][i])), 20) && near(sum(out.flat().map((v) => v * v)), sum(a.flat().map((v) => v * v)), 1e-6),
};

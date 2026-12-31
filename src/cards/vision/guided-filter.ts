import { $, Bars, Plot, f, fill, range, series, type Card, type int, type float, type Pt } from "../kit.ts";

function guided(x: float[], r: int, eps: float): float[] {
  const n = x.length, a = fill(n, 0.0), b = fill(n, 0.0), out = fill(n, 0.0);
  const $see = (say: string, c: number[], d: number) => $(say, Plot("信号", { line: { i: [series(x, 0, 1)], d: d > 1 ? [series(out.slice(0, d), 0, 1)] : [] }, pt: { c: c.map((k) => [k, x[k]] as Pt) }, box: [0, 0, n - 1, 10] }), Bars("a の値(× 100)", a.map((v) => Math.round(v * 100)), d === 0 ? { c: c[Math.floor(c.length / 2)] } : { p: c }));
  for (let i = 0; i < n; i++) {
    let m = 0.0, v = 0.0, k = 0;
    for (let j = Math.max(0, i - r); j <= Math.min(n - 1, i + r); j++) {
      m += x[j];
      v += x[j] * x[j];
      k++;
    }
    m /= k;
    v = v / k - m * m;
    a[i] = v / (v + eps);
    b[i] = m * (1 - a[i]);
    const $w = range(n).filter((j) => Math.abs(j - i) <= r);
    if (i % 2 === 0 || i === 5) $see(`${i} 番の窓。散らばりは ${f(v)} で、a = ${f(a[i])}。${a[i] > 0.7 ? "境目なので、そのまま残す。" : "平らなので、平均に近づける。"}`, $w, 0);
  }
  for (let i = 0; i < n; i++) {
    let sa = 0.0, sb = 0.0, k = 0;
    for (let j = Math.max(0, i - r); j <= Math.min(n - 1, i + r); j++) {
      sa += a[j];
      sb += b[j];
      k++;
    }
    out[i] = (sa / k) * x[i] + sb / k;
    if (i % 4 === 0) $see(`${i} 番。まわりの窓の a と b を平均して、${f(x[i])} を ${f(out[i])} に直す。`, range(n).filter((j) => Math.abs(j - i) <= r), i + 1);
  }
  return out;
}

export const card: Card = {
  id: "guided-filter",
  name: "ガイド付きのふるい",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(画素数)",
  summary: "小さな窓ごとに「お手本 × a + b」の直線で当てはめ、その a と b を平均して使う。境目を残したまま、ざらつきだけを消せる。",
  about: [
    "境目を残してならすバイラテラルフィルタは、窓が大きいほど遅く、境目の横に変な縁が出ることがあった。2010 年、何愷明たちは、窓の中を直線の式で表すと、足し算だけで窓の大きさに関係なく速く計算でき、縁も出ないことを示した。髪の毛の切り抜きや、霧を消す処理の仕上げに使われている。",
  ],
  steps: [
    "窓の中の、平均と散らばりを求める",
    "a = 散らばり ÷ (散らばり + ε)、b = 平均 × (1 − a)",
    "画素ごとに、その画素を含む窓の a と b を平均する",
    "答えは a × もとの値 + b",
  ],
  traits: [
    "読み方: 境目の窓は a ≒ 1 でそのまま、平らな窓は a ≒ 0 で平均になる",
  ],
  legend: { i: "もとの信号", c: "いまの窓", d: "ならした信号", p: "a の値" },
  model: "横 1 列の信号で、お手本はもとの信号自身。",
  input: () => [[2, 2.6, 1.7, 2.3, 1.8, 2.5, 8.2, 7.6, 8.4, 7.8, 8.3, 7.7, 8.1], 1, 0.6],
  main: guided,
  check: (out: float[]) => Math.abs(out[6] - out[5]) > 4 && Math.abs(out[1] - out[2]) < 0.4,
};

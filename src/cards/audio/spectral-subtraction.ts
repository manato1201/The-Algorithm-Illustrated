import { $, Plot, fill, series, type Card, type int, type float } from "../kit.ts";

function denoise(n: int): float[] {
  const x: float[] = [], noise: float[] = [], half = Math.floor(n / 2);
  for (let i = 0; i < n; i++) {
    const h = 0.4 * Math.sin((2 * Math.PI * 14 * i) / n) + 0.3 * Math.cos((2 * Math.PI * 19 * i) / n);
    noise.push(0.4 * Math.cos((2 * Math.PI * 14 * i) / n) + 0.3 * Math.sin((2 * Math.PI * 19 * i) / n));
    x.push(Math.sin((2 * Math.PI * 3 * i) / n) + h);
  }
  $("声に、高い雑音が混ざっている。", Plot("騒がしい声", { line: { i: [series(x)] } }), Plot("話していない間の音", { line: { s: [series(noise)] } }));
  const out = fill(n, 0.0);
  const $a: number[] = [], $b: number[] = [], $c: number[] = [];
  for (let k = 0; k < half; k++) {
    let c = 0.0, s = 0.0, nc = 0.0, ns = 0.0;
    for (let i = 0; i < n; i++) {
      const w = (2 * Math.PI * k * i) / n;
      c += (2 * x[i] * Math.cos(w)) / n;
      s += (2 * x[i] * Math.sin(w)) / n;
      nc += (2 * noise[i] * Math.cos(w)) / n;
      ns += (2 * noise[i] * Math.sin(w)) / n;
    }
    const a = Math.hypot(c, s), b = Math.hypot(nc, ns);
    const keep = a > 1e-9 ? Math.max(0.0, a - b) / a : 0.0;
    for (let i = 0; i < n; i++) {
      const w = (2 * Math.PI * k * i) / n;
      out[i] += keep * (c * Math.cos(w) + s * Math.sin(w));
    }
    $a.push(a);
    $b.push(b);
    $c.push(a * keep);
    if (k % 5 === 4 || k === half - 1) $(`高さ ${k} まで調べた。雑音と同じ高さは、引くと 0 になる。`, Plot("高さごとの大きさ", { line: { i: [series($a)], s: [series($b)], c: [series($c)] } }), Plot("取り出した声", { line: { d: [series(out)] } }));
  }
  return out;
}

export const card: Card = {
  id: "spectral-subtraction",
  name: "スペクトル減算",
  category: "音響・信号処理",
  sub: "音響効果・DSP",
  cost: "O(n log n)",
  summary: "音のない部分で雑音の高さごとの大きさを調べ、全体から引いて、声だけを残す。",
  about: [
    "1979 年、ボルは、飛行機の中のような騒がしい所の声を聞きやすくするため、話していない間の音から雑音の性質を覚え、高さごとに引き算する方法を示した。仕組みはとても単純で、今の雑音除去の出発点になった。引きすぎると、水の泡のような音が残る。",
  ],
  steps: [
    "話していない部分で、高さごとの雑音の大きさを測る",
    "声のある部分も、高さごとの大きさに分ける",
    "雑音の分を引き(負なら 0)、もとの波に戻す",
  ],
  traits: [
    "弱点: 引き残しがぽつぽつ残り、「音楽的雑音」と呼ばれる音になる",
    "発展: 引く代わりに割合を掛けるウィーナーフィルタ",
  ],
  legend: { s: "雑音", i: "騒がしい声", d: "取り出した声", c: "引いた後の大きさ" },
  input: () => [48],
  main: denoise,
  check: (out: float[]) => Math.max(...out.map((v, i) => Math.abs(v - Math.sin((2 * Math.PI * 3 * i) / 48)))) < 0.1,
};

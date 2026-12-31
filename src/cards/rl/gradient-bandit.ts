import { $, Bars, Cells, Plot, f, fill, near, nextRand, range, series, sum, type Card, type int, type float } from "../kit.ts";

function gradientBandit(win: float[], steps: int, seed: int): float[] {
  const n = win.length, like = fill(n, 0.0);
  let mean = 0.0, s = seed;
  let p = fill(n, 1 / n);
  const $h: number[][] = win.map(() => [1 / 3]);
  for (let t = 1; t <= steps; t++) {
    s = nextRand(s);
    let r = s / 2147483647, k = 0;
    while (k < n - 1 && r >= p[k]) {
      r -= p[k];
      k++;
    }
    s = nextRand(s);
    const gain = s / 2147483647 < win[k] ? 1.0 : 0.0;
    const d = gain - mean;
    mean += d / t;
    for (let i = 0; i < n; i++) like[i] += 0.4 * d * ((i === k ? 1.0 : 0.0) - p[i]);
    let total = 0.0;
    const e: float[] = [];
    for (let i = 0; i < n; i++) {
      e.push(Math.exp(like[i]));
      total += e[i];
    }
    for (let i = 0; i < n; i++) e[i] /= total;
    p = e;
    $h.forEach((a, i) => a.push(p[i]));
    if (t < 5 || t % 9 === 0) $(`腕 ${k} を引いて${gain ? "当たり" : "はずれ"}。平均との差 ${f(d)} の分だけ、好みを${d >= 0 ? "上げる" : "下げる"}。`, Bars("選ぶ確率(%)", p.map((v) => Math.round(v * 100)), { c: k, d: range(n).filter((i) => i !== k) }), Cells("好み", like.map((v) => f(v)), { p: range(n) }), Plot("確率の動き", { line: { i: [series($h[0])], p: [series($h[1])], d: [series($h[2])] } }), { 回数: t, 平均の得: f(mean) });
  }
  return p;
}

export const card: Card = {
  id: "gradient-bandit",
  name: "勾配バンディット",
  category: "強化学習",
  sub: "モデルベース・探索",
  cost: "1 回が O(腕の数)",
  summary: "腕ごとの「好み」をソフトマックスで確率に変え、平均よりよければ選んだ腕の好みを上げ、ほかを下げる。",
  about: [
    "それぞれの腕の点を正確に知らなくても、「どれがほかよりよいか」だけ分かれば選べる。好みを直接動かすこの方法は、確率の上り坂をのぼっていることが数学で示せる。方策勾配法の最も単純な形で、強化学習の教科書では、難しい方法に入る前の入口になっている。",
  ],
  steps: [
    "好みをソフトマックスで確率に変え、くじで腕を選ぶ",
    "得が平均よりよければ、選んだ腕の好みを上げる",
    "ほかの腕の好みを、確率に合わせて下げる",
  ],
  traits: [
    "平均を引く理由: 全部の得が大きくても、差だけを学べる",
    "計算量: 1 回に腕の数だけの足し算",
  ],
  legend: { c: "選んだ腕", d: "確率", p: "好み" },
  big: true,
  input: () => [[0.2, 0.5, 0.8], 90, 12],
  main: gradientBandit,
  check: (out: float[]) => out[2] > 0.5 && near(sum(out), 1, 1e-6),
};

import { $, Plot, curve, f, maxOf, type Card, type int, type float, type Pt } from "../kit.ts";

function bdf2(lam: float, h: float, steps: int): float[] {
  const out = [0.0];
  let bad = 0.0;
  const $d: Pt[] = [[0, 0]], $s: Pt[] = [[0, 0]];
  for (let k = 1; k <= steps; k++) {
    const t = k * h, c = lam * Math.cos(t);
    if (k === 1) out.push((out[0] + h * c) / (1 + h * lam));
    else out.push((4 * out[k - 1] - out[k - 2] + 2 * h * c) / (3 + 2 * h * lam));
    bad += h * -lam * (bad - Math.cos(t - h));
    const $a = $d.push([t, out[k]]), $b = Math.abs($s[$s.length - 1][1]) < 2 ? $s.push([t, Math.max(-2.4, Math.min(2.4, bad))]) : 0;
    if (k < 4 || k % 3 === 0) $(k === 1 ? "初めの 1 歩は、後退オイラー法。" : `時刻 ${f(t, 1)}。前の 2 点と、次の点の傾きから ${f(out[k], 3)} に進む。${Math.abs(bad) > 2 ? "前向きの方法は、もう暴れて飛び出した。" : ""}`, Plot("y の動き", { line: { i: [curve((x) => (2500 * Math.cos(x) + 50 * Math.sin(x)) / 2501, 0, 3, 60)], d: [$d.slice()], s: [$s.slice()] }, pt: { c: [[t, out[k]]] }, box: [0, -2.4, 3, 2.4] }));
  }
  return out;
}

export const card: Card = {
  id: "bdf2-stiff-solver",
  name: "後退差分公式(硬い方程式向き)",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "1 歩に方程式 1 つ",
  summary: "前の 2 点と「これから行く点の傾き」を使って進む。急に落ち着く動きが混ざっていても、大きな歩幅で壊れない。",
  about: [
    "化学反応や電気の回路では、一瞬で終わる動きと、ゆっくりした動きが混ざる。ふつうの方法では、一瞬の動きがとっくに終わった後も、小さな歩幅を強いられる。1952 年、カーティスとハーシュフェルダーがこの難しさを「硬い」と名づけ、後ろ向きの差分で越えられることを示した。",
  ],
  steps: [
    "初めの 1 歩は、後退オイラー法で進む",
    "次からは y₊ = (4y − y₋ + 2h f(t₊, y₊)) ÷ 3",
    "右辺にも y₊ があるので、式を解いて求める",
    "くり返す",
  ],
  traits: [
    "得意: 速い動きが混ざった問題",
    "代わりの手間: 1 歩ごとに方程式を解く",
  ],
  legend: { i: "本当の答え", d: "この方法", s: "前向きのオイラー法", c: "いまの点" },
  model: "傾きが −λ(y − cos t) の式で、解くところは割り算 1 回で済む。",
  input: () => [50, 0.1, 30],
  main: bdf2,
  check: (out: float[]) => maxOf(out.slice(5).map((v, k) => { const t = (k + 5) * 0.1; return Math.abs(v - (2500 * Math.cos(t) + 50 * Math.sin(t)) / 2501); })) < 0.01,
};

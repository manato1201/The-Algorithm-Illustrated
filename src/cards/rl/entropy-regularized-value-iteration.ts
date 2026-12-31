import { $, Bars, Cells, fill, near, range, type Card, type int, type float } from "../kit.ts";

function softValue(n: int, gamma: float, tau: float, rounds: int): float[] {
  // 横 1 列。両端がゴールで、得は 1 ずつ
  let v = fill(n, 0.0);
  const $p = (x: number) => { const a = Math.exp((gamma * v[x - 1]) / tau), b = Math.exp((gamma * v[x + 1]) / tau); return Math.round((100 * a) / (a + b)); };
  v[0] = 1.0;
  v[n - 1] = 1.0;
  for (let t = 0; t < rounds; t++) {
    const next = [...v];
    for (let x = 1; x < n - 1; x++) {
      const a = gamma * v[x - 1] - 0.2, b = gamma * v[x + 1] - 0.2;
      const m = Math.max(a, b);
      next[x] = m + tau * Math.log(Math.exp((a - m) / tau) + Math.exp((b - m) / tau));
    }
    v = next;
    $(t < 4 ? `${t + 1} 回目。両端の価値が内側へ伝わる。` : `${t + 1} 回目。真ん中では、左右をちょうど半分ずつ選ぶ。`, Bars("場所の価値(×100)", v.map((q) => Math.round(q * 100)), { p: [0, n - 1], d: range(1, n - 1) }), Cells("左へ行く割合(%)", range(n).map((x) => (x && x < n - 1 ? $p(x) : "終")), { c: Math.floor(n / 2) }));
  }
  return v;
}

export const card: Card = {
  id: "entropy-regularized-value-iteration",
  name: "エントロピー正則化つき価値反復",
  category: "強化学習",
  sub: "価値ベース手法",
  cost: "1 回が O(場所 × 行動)",
  summary: "いちばんよい行動の値ではなく「指数の和の対数」で価値を計算し、よい行動が 2 つあれば両方を残す。",
  about: [
    "最大値だけを見て学ぶと、同じくらいよい道が 2 つあっても 1 つに決めつけ、その道がふさがったら何もできない。最大をなめらかな関数に替えると、「得の大きさ」と「選び方の幅」の両方を大切にするようになる。いまのロボットの学習で広く使われる方法の、計算の中身。",
  ],
  steps: [
    "行動の値 Q = 得 + γ × 次の価値 を求める",
    "価値 = τ × log Σ exp(Q ÷ τ) とする",
    "行動は exp(Q ÷ τ) の割合で選ぶ",
  ],
  traits: [
    "τ を 0 に近づけると: ふつうの価値反復と同じになる",
    "長所: 途中で道が変わっても、別のやり方が残っている",
  ],
  legend: { c: "直したマス", d: "価値", p: "ゴール" },
  input: () => [9, 0.9, 0.3, 14],
  main: softValue,
  check: (out: float[]) => near(out[3], out[5], 1e-6) && out[1] > out[3] && out[4] > 0,
};

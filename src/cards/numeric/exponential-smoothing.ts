import { $, Plot, f, near, series, type Card, type int, type float } from "../kit.ts";

function smoothing(a: int[], alpha: float[]): float[] {
  let slow: float = a[0], fast: float = a[0];
  const $s = [slow], $q = [fast];
  for (let i = 1; i < a.length; i++) {
    slow = alpha[0] * a[i] + (1 - alpha[0]) * slow;
    fast = alpha[1] * a[i] + (1 - alpha[1]) * fast;
    $s.push(slow);
    $q.push(fast);
    $(i === 7 ? `値が急に ${a[i]} へ上がった。α の大きい方が、先に付いていく。` : `新しい値は ${a[i]}。前の答えと混ぜて、${f(slow, 1)} と ${f(fast, 1)}。`, Plot("値(横は時間)", { line: { i: [series(a)], s: [series($s)], d: [series($q)] }, pt: { c: [[i, a[i]]] } }));
  }
  return [slow, fast];
}

export const card: Card = {
  id: "exponential-smoothing",
  name: "指数平滑法",
  category: "数値計算",
  sub: "信号処理",
  cost: "1 件が O(1)",
  summary: "新しい値を α、これまでの答えを 1 − α の割合で混ぜるだけで、過去を全部覚えずに、なめらかな値を出す。",
  about: [
    "1950 年代、海軍の在庫の予測をしていたブラウンは、過去の記録を大量に残さずに予測する方法を求めた。覚えるのは数字 1 つだけで、古い値の重みは自然に (1 − α) 倍ずつ小さくなる。売れ行きの予測から、通信の待ち時間の見積もりまで広く使われている。",
  ],
  steps: [
    "初めの値を、答えの始まりにする",
    "答え ← α × 新しい値 + (1 − α) × 前の答え",
    "値が来るたびにくり返す",
  ],
  traits: [
    "α が大きい: 変化にすぐ付いていくが、揺れも残る",
    "弱点: ずっと増え続ける値には遅れる。傾きも追う方法で直せる",
  ],
  legend: { i: "元の値", s: "α ", d: "α ", c: "新しい値" },
  input: () => [[10, 12, 9, 11, 10, 13, 11, 24, 25, 23, 26, 24, 25, 27, 24, 26], [0.2, 0.6]],
  main: smoothing,
  check: (out: float[], a: int[]) => near(out[0], a.reduce((p, v, i) => (i ? 0.2 * v + 0.8 * p : v), 0)) && out[1] > out[0],
};

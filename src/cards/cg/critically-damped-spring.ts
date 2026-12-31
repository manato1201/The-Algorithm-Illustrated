import { $, Cells, Plot, f, series, type Card, type int, type float } from "../kit.ts";

function spring(steps: int, dt: float, power: float): float[] {
  const x = [0.0, 0.0, 0.0], v = [0.0, 0.0, 0.0], drag = [2.0, 0.4, 5.0], out: float[] = [];
  const $h: number[][] = [[0], [0], [0]], $g = [4];
  for (let i = 0; i < steps; i++) {
    const goal = i < 25 ? 4.0 : 1.0;
    for (let k = 0; k < 3; k++) {
      v[k] += (power * power * (goal - x[k]) - drag[k] * power * v[k]) * dt;
      x[k] += v[k] * dt;
      $h[k].push(x[k]);
    }
    out.push(x[0]);
    $g.push(goal);
    if (i % 3 === 2) $(i < 25 ? `目標 ${goal} へ向かう。ちょうどよい抵抗なら、行きすぎずに ${f(x[0])} まで来た。` : `目標が ${goal} に変わった。速さを保ったまま、なめらかに向きを変える。`, Plot("場所(横は時間)", { line: { p: [series($g)], d: [series($h[0])], s: [series($h[1])], i: [series($h[2]), [[0, 0], [steps, 0]], [[0, 6.5], [steps, 6.5]]] } }), Cells("いまの速さ(ちょうど・弱い・強い)", v.map((q) => f(q)), { d: 0, s: 1 }));
  }
  return out;
}

export const card: Card = {
  id: "critically-damped-spring",
  name: "臨界減衰ばね(なめらかな追従)",
  category: "CG・3Dレンダリング",
  sub: "アニメーション",
  cost: "1 コマが O(1)",
  summary: "行きすぎずに最も早く止まる「ちょうどよい強さの抵抗」を付けたばねで、カメラや画面の部品を目標へ追いつかせる。",
  about: [
    "「毎コマ、残りの 1 割だけ進む」という簡単な追従は、目標が動いた瞬間に急に飛び出す。ばねなら速さも覚えているので、途中で目標が変わってもなめらかにつながる。抵抗が弱いと揺れ、強いと遅い。その境目が、行きすぎないで最も早い。",
  ],
  steps: [
    "目標との差と、いまの速さを使う",
    "加速 = 強さ² × 差 − 2 × 強さ × 速さ",
    "速さ、場所の順に更新する",
  ],
  traits: [
    "抵抗が 2 × 強さ のとき: 揺れずに最も早く着く",
    "長所: 途中で目標が変わっても、がくっとならない",
  ],
  legend: { p: "目標", d: "ちょうどよい抵抗", s: "弱い抵抗(揺れる)", i: "強い抵抗(遅い)" },
  input: () => [50, 0.1, 3],
  main: spring,
  check: (out: float[]) => Math.abs(out[24] - 4) < 0.2 && Math.max(...out.slice(0, 25)) <= 4.001,
};

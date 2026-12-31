import { $, Plot, f, fill, series, type Card, type int, type float } from "../kit.ts";

function learning(steps: int, times: int): float[] {
  const goal: float[] = [], out: float[] = [];
  for (let t = 0; t < steps; t++) goal.push(Math.sin((t * Math.PI * 2) / steps) + 0.4 * Math.sin((t * Math.PI * 6) / steps));
  const u = fill(steps, 0.0);
  for (let k = 0; k < times; k++) {
    let x = 0.0, bad = 0.0;
    const err: float[] = [];
    const $path: number[] = [];
    for (let t = 0; t < steps; t++) {
      x += 0.5 * (u[t] - x);
      err.push(goal[t] - x);
      bad += Math.abs(goal[t] - x) / steps;
      $path.push(x);
    }
    for (let t = 0; t < steps; t++) u[t] += 1.2 * err[t];
    out.push(bad);
    $(`${k + 1} 回目。${k ? "前回のずれを足したので、お手本に近づいた。" : "まだ何も知らないので、動かない。"}`, Plot("動き(横は時間)", { line: { i: [series(goal)], c: [series($path)] } }), Plot("ずれの大きさ(横は回数)", { line: { d: [series(out)] }, pt: { d: [[k, bad]] } }), { "ずれの平均": f(bad, 3) });
  }
  return out;
}

export const card: Card = {
  id: "iterative-learning-control",
  name: "反復学習制御",
  category: "制御・ロボティクス",
  sub: "フィードバック制御",
  cost: "1 回の動作が O(時間の長さ)",
  summary: "同じ動きを何度もくり返しながら、前回のずれを次の動きに足し、回を重ねるほど正確にする。",
  about: [
    "工場のロボットは、毎日同じ動きを何万回もくり返す。ふつうの制御では、同じ所で同じずれを毎回起こす。1984 年、有本卓たちは「前回のずれを覚えておき、次の回に先回りで足す」方法を示し、相手の細かい性質を知らなくても正確になることを証明した。",
  ],
  steps: [
    "動きを 1 回行い、時刻ごとのずれを記録する",
    "ずれを、次の回の同じ時刻(少し前)の力に足す",
    "ずれが十分小さくなるまでくり返す",
  ],
  traits: [
    "条件: 毎回同じ所から始め、同じ動きをすること",
    "長所: 相手の性質を正確に知らなくてよい",
  ],
  legend: { i: "お手本", c: "今回の動き", d: "ずれの大きさ" },
  input: () => [30, 8],
  main: learning,
  check: (out: float[]) => out[7] < out[0] * 0.2,
};

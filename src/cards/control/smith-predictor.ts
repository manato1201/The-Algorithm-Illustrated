import { $, Plot, f, fill, series, type Card, type int, type float, type bool } from "../kit.ts";

function delayed(goal: int, steps: int, delay: int, predict: bool): float[] {
  let x = 0.0, model = 0.0, sum = 0.0;
  const force = fill(delay, 0.0), old = fill(delay, 0.0), out: float[] = [];
  for (let t = 0; t < steps; t++) {
    const seen = predict ? model + (x - old[0]) : x;
    const e = goal - seen;
    sum += e * 0.12;
    const u = 1.5 * e + sum;
    old.push(model);
    old.shift();
    model += 0.12 * (u - model);
    force.push(u);
    const late = force.shift()!;
    x += 0.12 * (late - x);
    out.push(x);
  }
  return out;
}
function smithPredictor(goal: int, steps: int, delay: int): float[][] {
  const a = delayed(goal, steps, delay, false), b = delayed(goal, steps, delay, true);
  for (let $t = 5; $t <= steps; $t += 5) $($t <= delay ? "力を加えても、まだ何も起こらない。" : $t < 40 ? "遅れを考えない方は、待ちきれずに力を足しすぎて、行きすぎる。" : "模型で先を見る方は、落ち着いて目標に合う。", Plot("値(横は時間)", { line: { i: [[[0, goal], [steps, goal]]], s: [series(a.slice(0, $t))], d: [series(b.slice(0, $t))] } }), { "遅れを考えない": f(a[$t - 1]), 予測器: f(b[$t - 1]) });
  return [a, b];
}

export const card: Card = {
  id: "smith-predictor",
  name: "スミス予測器",
  category: "制御・ロボティクス",
  sub: "フィードバック制御",
  cost: "1 回が O(1)",
  summary: "動かしてから効くまでに時間がかかる相手を、頭の中の模型で先に見て、揺れずに合わせる。",
  about: [
    "長い管の先でシャワーの温度を変えるように、効くまでに時間がかかる相手は、待ちきれずに動かしすぎて揺れてしまう。1957 年、スミスは「遅れのない模型」を手元に持ち、その答えを見ながら動かせばよいと示した。模型とのずれだけを、本物から直す。",
  ],
  steps: [
    "手元の模型(遅れなし)と、本物(遅れあり)の両方に同じ力を加える",
    "模型の今の値と、「本物 − 遅らせた模型」のずれを足して、今の値とみなす",
    "それを見て、次の力を決める",
  ],
  traits: [
    "条件: 遅れの長さと、相手の動き方がおおよそ分かっていること",
    "使いどころ: 化学工場、遠くの機械、通信の遅れるゲーム",
  ],
  legend: { i: "目標", s: "遅れを考えない", d: "スミス予測器" },
  input: () => [1, 80, 6],
  main: smithPredictor,
  check: (out: float[][]) => Math.max(...out[1]) < 1.15 && Math.max(...out[0]) > 1.3,
};

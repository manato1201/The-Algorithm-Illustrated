import { $, Plot, f, series, type Card, type int, type float, type bool } from "../kit.ts";

function run(goal: int, steps: int, stop: bool): float[] {
  let x = 0.0, v = 0.0, sum = 0.0;
  const out: float[] = [];
  for (let t = 0; t < steps; t++) {
    const e = goal - x;
    const want = 1.2 * e + 0.5 * sum - 1.5 * v;
    const u = Math.max(-2.0, Math.min(2.0, want));
    if (!stop || want === u) sum += e * 0.2;
    v += (u - 0.3 * v) * 0.2;
    x += v * 0.2;
    out.push(x);
  }
  return out;
}
function antiWindup(goal: int, steps: int): float[][] {
  const plain = run(goal, steps, false), good = run(goal, steps, true);
  for (let $t = 4; $t <= steps; $t += 4) $($t < 16 ? "目標が遠いので、力は上限に張り付いている。" : plain[$t - 1] > goal + 0.3 ? "ため続けた方は、目標を大きく行きすぎた。止めた方は行きすぎが小さい。" : "目標へ近づいていく。", Plot("位置(横は時間)", { line: { i: [[[0, goal], [steps, goal]]], s: [series(plain.slice(0, $t))], d: [series(good.slice(0, $t))] } }), { "ため続けた方": f(plain[$t - 1]), "止めた方": f(good[$t - 1]) });
  return [plain, good];
}

export const card: Card = {
  id: "anti-windup-integral-clamp",
  name: "アンチワインドアップ",
  category: "制御・ロボティクス",
  sub: "フィードバック制御",
  cost: "1 回が O(1)",
  summary: "出せる力の限界に達している間は、ずれのため込みを止めて、行きすぎを防ぐ。",
  about: [
    "PID 制御は、ずれを足し続けて残りを消す。ところがモーターの力には上限があり、限界に張り付いている間もため込みが続くと、目標に着いたあとも大きく行きすぎる。限界に達したらため込みを止めるだけの工夫が、実際の機械では欠かせない。",
  ],
  steps: [
    "ずれをためた分も入れて、出したい力を計算する",
    "上限を超えたら、上限に切り詰める",
    "切り詰めた間は、ずれをためない",
  ],
  traits: [
    "別の方法: 切り詰めた分だけ、ためた値を戻す(逆算法)",
    "起こりやすい場面: 目標が急に大きく変わったとき",
  ],
  legend: { s: "そのまま、ため続けた", d: "ため込みを止めた", i: "目標" },
  input: () => [5, 60],
  main: antiWindup,
  check: (out: float[][]) => Math.max(...out[1]) < Math.max(...out[0]) && Math.abs(out[1][59] - 5) < 0.5,
};

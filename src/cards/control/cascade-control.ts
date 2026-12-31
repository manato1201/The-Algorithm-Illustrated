import { $, Plot, f, series, type Card, type int, type float, type bool } from "../kit.ts";

function hold(goal: int, steps: int, wind: int, inner: bool): float[] {
  let x = 0.0, v = 0.0;
  const out: float[] = [];
  for (let t = 0; t < steps; t++) {
    const push = t >= wind ? -1.5 : 0.0;
    const want = 1.0 * (goal - x);
    // 内側の輪は、1 回の間に 5 回動く
    for (let k = 0; k < 5; k++) {
      const u = inner ? 6.0 * (want - v) : 1.0 * (goal - x) - 1.2 * v;
      v += (u + push) * 0.04;
      x += v * 0.04;
    }
    out.push(x);
  }
  return out;
}
function cascade(goal: int, steps: int, wind: int): float[][] {
  const one = hold(goal, steps, wind, false), two = hold(goal, steps, wind, true);
  for (let $t = 5; $t <= steps; $t += 5) $($t <= wind ? "どちらも目標へ向かう。" : "風に押された。速さを守る輪がある方は、ほとんど動かない。", Plot("位置(横は時間)", { line: { i: [[[0, goal], [steps, goal]]], s: $t > wind ? [[[wind, 0], [wind, goal + 0.5]]] : [], c: [series(one.slice(0, $t))], d: [series(two.slice(0, $t))] } }), { "1 つの輪": f(one[$t - 1]), "二重の輪": f(two[$t - 1]) });
  return [one, two];
}

export const card: Card = {
  id: "cascade-control",
  name: "カスケード制御",
  category: "制御・ロボティクス",
  sub: "フィードバック制御",
  cost: "1 回が O(1)",
  summary: "外側の制御が「出したい速さ」を決め、内側の制御がその速さを守る、二重の輪で素早く正確に動かす。",
  about: [
    "位置だけを見て力を決めると、風や重さの変化に気づくのは、位置がずれたあとになる。内側に速さを守る輪を置けば、位置がずれる前に直せる。ドローンやロボットの関節、化学工場の温度など、ほとんどの機械がこの形で動いている。",
  ],
  steps: [
    "外側: 位置のずれから、出したい速さを決める",
    "内側: 速さのずれから、力を決める",
    "内側を、外側の何倍も速くくり返す",
  ],
  traits: [
    "長所: 輪を 1 つずつ調整できる",
    "条件: 内側が外側より 3〜10 倍速いこと",
  ],
  legend: { i: "目標", c: "1 つの輪だけ", d: "二重の輪", s: "風が吹いた" },
  input: () => [4, 50, 25],
  main: cascade,
  check: (out: float[][]) => Math.abs(out[1][49] - 4) < Math.abs(out[0][49] - 4) + 0.01,
};

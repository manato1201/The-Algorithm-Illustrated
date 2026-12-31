import { $, Plot, f, range, series, type Card, type int, type float, type bool } from "../kit.ts";

function fly(steps: int, adapt: bool): float[] {
  let angle = 0.0, rate = 0.0;
  const out: float[] = [];
  for (let t = 0; t < steps; t++) {
    // だんだん速くなり、かじの効きは速さの 2 乗で強くなる
    const speed = 1.0 + t * 0.05;
    const goal = Math.floor(t / 15) % 2 === 0 ? 1.0 : 0.0;
    const scale = adapt ? 1.0 / (speed * speed) : 1.0;
    const u = Math.max(-3.0, Math.min(3.0, scale * (6.0 * (goal - angle) - 4.0 * rate)));
    rate += speed * speed * u * 0.1;
    rate *= 0.95;
    angle += rate * 0.1;
    out.push(angle);
  }
  return out;
}
function gainSchedule(steps: int): float[][] {
  const a = fly(steps, false), b = fly(steps, true);
  for (let $t = 5; $t <= steps; $t += 5) $($t <= 20 ? "ゆっくり飛んでいる間は、どちらも同じように動く。" : "速くなると、強さが一定の方は効きすぎて揺れ始める。", Plot("機体の角度(横は時間)", { line: { i: [range($t).map((k) => [k, Math.floor(k / 15) % 2 === 0 ? 1 : 0])], s: [series(a.slice(0, $t))], d: [series(b.slice(0, $t))] } }), { 飛ぶ速さ: f(1 + $t * 0.05), "かじの効き": f((1 + $t * 0.05) ** 2, 1) });
  return [a, b];
}

export const card: Card = {
  id: "gain-scheduling",
  name: "ゲインスケジューリング",
  category: "制御・ロボティクス",
  sub: "フィードバック制御",
  cost: "1 回が O(1)",
  summary: "状態に合わせて制御の強さの設定を切り替え、性質の変わる相手をいつも同じように動かす。",
  about: [
    "飛行機のかじは、速く飛ぶほどよく効く。遅いときに合わせた強さのまま速く飛ぶと、効きすぎて揺れてしまう。1950 年代の飛行機で、速さごとに合う設定を表にしておき、飛びながら切り替える方法が使われ始めた。仕組みが分かりやすく、今も広く使われる。",
  ],
  steps: [
    "いくつかの状態で、よい設定を調べて表にする",
    "動かしながら今の状態を測る",
    "表の間を補って、設定を決める",
  ],
  traits: [
    "長所: 作りが単純で、確かめやすい",
    "弱点: 状態が急に変わると、保証がなくなる",
  ],
  legend: { i: "目標", s: "強さが一定", d: "速さに合わせて変える" },
  input: () => [60],
  main: gainSchedule,
  check: (out: float[][]) => Math.max(...out[1].map(Math.abs)) <= Math.max(...out[0].map(Math.abs)),
};

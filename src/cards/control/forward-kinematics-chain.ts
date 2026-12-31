import { $, Plane, f, near, type Card, type int, type float } from "../kit.ts";

function forward(len: int[], angle: int[], poses: int): float[] {
  let out: float[] = [];
  for (let k = 1; k <= poses; k++) {
    let x = 0.0, y = 0.0, dir = 0.0;
    const way: float[] = [];
    const $p = [[0, 0]];
    for (let i = 0; i < len.length; i++) {
      dir += (angle[i] * k) / poses;
      way.push(dir);
      x += len[i] * Math.cos((dir * Math.PI) / 180);
      y += len[i] * Math.sin((dir * Math.PI) / 180);
      $p.push([x, y]);
      $(`関節 ${i} を足して、向きは ${f(dir, 0)} 度。長さ ${len[i]} だけ進む。`, Plane("腕", { box: [-1, -1, 6.5, 5.5], line: { d: [$p.slice(0, -1)], c: [$p.slice(-2)] }, pt: { d: $p.slice(0, -1), [i === len.length - 1 ? "p" : "c"]: [[x, y]] } }), { 位置: `(${f(x)}, ${f(y)})` });
    }
    way.push(x);
    way.push(y);
    out = way;
  }
  return out;
}

export const card: Card = {
  id: "forward-kinematics-chain",
  name: "順運動学",
  category: "制御・ロボティクス",
  sub: "姿勢・軌道生成",
  cost: "O(関節の数)",
  summary: "根元から順に、関節の角度を足しながら腕をつなぎ、手先の位置を求める。",
  about: [
    "関節の角度が分かっているとき、手先はどこにあるか。根元から「向きを変えて、腕の長さだけ進む」をくり返せばよい。1955 年、デナヴィットとハーテンバーグは、どんな形の関節も 4 つの数で表す決まりを作り、行列の掛け算だけで求められるようにした。",
  ],
  steps: [
    "向きを 0 度、位置を根元にする",
    "関節の角度を向きに足し、その向きに腕の長さだけ進む",
    "最後の位置が手先",
  ],
  traits: [
    "計算量: 関節の数に比例",
    "逆の問題: 手先の位置から角度を求めるのは、ずっと難しい(逆運動学)",
  ],
  legend: { d: "つなぎ終わった腕", c: "いまつないだ腕", p: "手先" },
  input: () => [[3, 2, 1], [40, 35, -60], 4],
  main: forward,
  check: (out: float[]) => near(out[3], 3 * Math.cos((out[0] * Math.PI) / 180) + 2 * Math.cos((out[1] * Math.PI) / 180) + Math.cos((out[2] * Math.PI) / 180)),
};

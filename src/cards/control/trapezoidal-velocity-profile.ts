import { $, Plot, curve, f, near, type Card, type float } from "../kit.ts";

function trapezoid(dist: float, top: float, acc: float): float {
  let up = top / acc, high = top;
  if (acc * up * up > dist) {
    up = Math.sqrt(dist / acc);
    high = acc * up;
  }
  const flat = (dist - acc * up * up) / high, total = 2 * up + flat;
  const $v = (t: number) => (t < up ? acc * t : t < up + flat ? high : Math.max(0, acc * (total - t))), $x = (t: number) => (t < up ? (acc * t * t) / 2 : t < up + flat ? (acc * up * up) / 2 + high * (t - up) : dist - (acc * (total - t) ** 2) / 2);
  for (let $k = 1; $k <= 10; $k++) { const $t = (total * $k) / 10; $($t <= up ? "上限の速さになるまで、限界まで加速する。" : $t <= up + flat + 1e-9 ? "上限の速さで進む。" : $k === 10 ? `ちょうど ${dist} の所で止まった。${f(total)} 秒かかった。` : "目標にちょうど止まれるように、減速する。", Plot("速さ(横は時間)", { line: { c: [curve($v, 0, $t, 60)], i: [[[$t, 0], [total, 0]]] }, pt: { p: [[$t, $v($t)]] } }), Plot("位置(横は時間)", { line: { d: [curve($x, 0, $t, 60)], i: [[[0, dist], [total, dist]]] }, pt: { p: [[$t, $x($t)]] } }), { 時刻: f($t), 位置: f($x($t)) }); }
  return total;
}

export const card: Card = {
  id: "trapezoidal-velocity-profile",
  name: "台形速度プロファイル",
  category: "制御・ロボティクス",
  sub: "姿勢・軌道生成",
  cost: "O(1)",
  summary: "一定の加速・一定の速さ・一定の減速の 3 つに分け、上限を守りながら最も早く目標に着く。",
  about: [
    "機械には、出せる速さと加速の上限がある。最も早く着くには、限界まで加速し、上限の速さで進み、限界で減速すればよい。速さのグラフが台形になるので、この名がある。距離が短いと上限に届かず、三角形になる。工作機械や 3D プリンタの動きの基本。",
  ],
  steps: [
    "上限の速さまで加速するのに必要な距離を求める",
    "加速と減速だけで距離を超えるなら、三角形にする",
    "残りの距離を、上限の速さで進む",
  ],
  traits: [
    "計算量: 式を計算するだけ",
    "発展: 加速の変わり方もなめらかにした S 字形",
  ],
  legend: { c: "速さ", d: "位置", p: "いまの時刻" },
  input: () => [10, 2, 1],
  main: trapezoid,
  check: (out: float) => near(out, 7),
};

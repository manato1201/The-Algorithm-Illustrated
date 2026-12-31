import { $, Plane, f, near, range, type Card, type int, type float } from "../kit.ts";

function cordic(angle: float, n: int): float[] {
  let x = 0.6072529350, y = 0.0, left = angle, step = 1.0;
  const $h: number[][] = [[0, 0, x, 0]];
  for (let i = 0; i < n; i++) {
    const d = left >= 0 ? 1.0 : -1.0;
    const nx = x - d * step * y;
    y = y + d * step * x;
    x = nx;
    left -= d * Math.atan(step);
    $h.push([0, 0, x, y]);
    $(`${d > 0 ? "左" : "右"}へ ${f((Math.atan(step) * 180) / Math.PI, 3)} 度回す。残りは ${f((left * 180) / Math.PI, 3)} 度。`, Plane("ベクトルの向き", { box: [-0.1, -0.1, 1.15, 1.05], line: { i: [range(31).map((k) => [Math.cos((k * Math.PI) / 60), Math.sin((k * Math.PI) / 60)])] }, seg: { i: $h.slice(-4, -1), d: [[0, 0, 1.1 * Math.cos(angle), 1.1 * Math.sin(angle)]], c: [[0, 0, x, y]] } }), { cos: f(x, 5), sin: f(y, 5) });
    step /= 2;
  }
  return [x, y];
}

export const card: Card = {
  id: "cordic-rotation",
  name: "CORDIC(足し算とずらしで三角関数)",
  category: "数値計算",
  sub: "求根アルゴリズム",
  cost: "O(桁数)",
  summary: "tan が 1/2, 1/4, 1/8 … になる決まった角度だけ回すことをくり返し、掛け算なしで sin と cos を求める。",
  about: [
    "1959 年、ヴォルダーは、爆撃機の航法の計算を機械の歯車から電子回路に替えるため、掛け算の回路がなくても角度を計算できる方法を考えた。2 で割るのは桁をずらすだけなので、足し算の回路だけで済む。初めの関数電卓にも使われ、いまも小さなチップで働いている。",
  ],
  steps: [
    "長さを前もって縮めたベクトル (0.6073, 0) から始める",
    "目標の角度より足りなければ左へ、過ぎていれば右へ回す",
    "回す角度は atan(1), atan(1/2), atan(1/4) … と小さくなる",
  ],
  traits: [
    "精度: 1 回ごとに、2 進でおよそ 1 桁ずつ正確になる",
    "応用: 向きを変えれば、角度や長さも同じ回路で求まる",
  ],
  legend: { c: "いまのベクトル", i: "前のベクトル", d: "目標の向き" },
  input: () => [0.96, 14],
  main: cordic,
  check: (out: float[]) => near(out[0], Math.cos(0.96), 1e-3) && near(out[1], Math.sin(0.96), 1e-3),
};

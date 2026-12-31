import { $, Plane, f, near, range, type Card, type int, type float } from "../kit.ts";

function bounce(steps: int, dt: float): float[] {
  let y = 5.0, v = 0.0, press = 0.0;
  const out: float[] = [], $h: number[] = [];
  for (let t = 0; t < steps; t++) {
    v -= 9 * dt;
    y += v * dt;
    if (y < 0.6 && v < 0) {
      y = 0.6;
      press = Math.min(0.45, Math.abs(v) * 0.07);
      v = -v * 0.85;
    }
    const s = press > 0.02 ? 1 - press : 1 + Math.min(0.5, Math.abs(v) * 0.05);
    press *= 0.3;
    const w = 1 / Math.sqrt(s);
    out.push(s * w * w);
    $h.push(y);
    if (t % 2 === 0) $(s < 1 ? `地面に当たって、縦が ${f(s)} 倍につぶれる。横は ${f(w)} 倍に広がる。` : `速さ ${f(Math.abs(v), 1)}。縦を ${f(s)} 倍に伸ばし、横を ${f(w)} 倍に縮める。`, Plane("はずむ球", { box: [-1, -0.3, 13, 6], line: { i: [$h.map((q, k) => [1 + k * 0.27, q])] }, poly: { c: [range(25).map((k) => [1 + t * 0.27 + 0.6 * w * Math.cos((k * Math.PI) / 12), y + 0.6 * s * Math.sin((k * Math.PI) / 12)])] }, seg: { p: [[-1, 0, 13, 0]] } }), { 体積: f(s * w * w) });
  }
  return out;
}

export const card: Card = {
  id: "squash-and-stretch",
  name: "つぶしと伸ばし(体積を保つ)",
  category: "CG・3Dレンダリング",
  sub: "アニメーション",
  cost: "1 コマが O(1)",
  summary: "縦に伸びた分だけ横を縮めて体積を一定に保ち、はずむ球にやわらかさと勢いを出す。",
  about: [
    "アニメの原則の 1 つ目として、1930 年代から使われてきた。硬い球がただ上下するより、当たる瞬間につぶれ、落ちるときに伸びると、生きているように見える。伸ばすだけでは大きくなったように見えるので、かならず「縦 × 横 × 奥行き」が変わらないようにする。",
  ],
  steps: [
    "速さから、縦の伸び s を決める",
    "横と奥行きを 1 ÷ √s にする",
    "地面に当たったら、s を 1 より小さくする",
  ],
  traits: [
    "体積: s × (1/√s) × (1/√s) = 1",
    "加減: 重い物は小さく、やわらかい物は大きく",
  ],
  legend: { c: "球", p: "地面", i: "通った道" },
  input: () => [40, 0.12],
  main: bounce,
  check: (out: float[]) => out.every((v) => near(v, 1, 1e-9)),
};

import { $, Plane, f, nextRand, range, type Card, type int, type float, type Pt } from "../kit.ts";

function hmc(samples: int, leaps: int, dt: float, seed: int): float {
  // 谷の形: (x² + (y / 0.5)²) / 2 を斜めにした物
  let x = -2.4, y = -1.6, s = seed, kept = 0;
  const $pts: Pt[] = [], $e = [1, 2].map((r) => range(41).map((k) => { const t = (k / 20) * Math.PI, u = r * Math.cos(t) * 1.2, v = r * Math.sin(t) * 0.45; return [0.8 * u - 0.6 * v, 0.6 * u + 0.8 * v] as Pt; }));
  for (let t = 1; t <= samples; t++) {
    const v: float[] = [];
    for (let k = 0; k < 2; k++) {
      s = nextRand(s);
      const u = s / 2147483647;
      s = nextRand(s);
      v.push(Math.sqrt(-2 * Math.log(u)) * Math.cos((2 * Math.PI * s) / 2147483647));
    }
    let a = x, b = y, p = v[0], q = v[1];
    const $road: Pt[] = [[a, b]];
    const u0 = 0.8 * a + 0.6 * b, w0 = -0.6 * a + 0.8 * b;
    const before = (u0 * u0) / 1.44 / 2 + (w0 * w0) / 0.2025 / 2 + (p * p + q * q) / 2;
    for (let k = 0; k <= leaps; k++) {
      // 半分だけ押す → 進む → … → 半分だけ押す
      const g = (0.8 * a + 0.6 * b) / 1.44, h = (-0.6 * a + 0.8 * b) / 0.2025;
      const half = k === 0 || k === leaps ? 0.5 : 1.0;
      p -= half * dt * (0.8 * g - 0.6 * h);
      q -= half * dt * (0.6 * g + 0.8 * h);
      if (k < leaps) {
        a += dt * p;
        b += dt * q;
        const $r = $road.push([a, b]);
      }
    }
    const u1 = 0.8 * a + 0.6 * b, w1 = -0.6 * a + 0.8 * b;
    const after = (u1 * u1) / 1.44 / 2 + (w1 * w1) / 0.2025 / 2 + (p * p + q * q) / 2;
    s = nextRand(s);
    const ok = s / 2147483647 < Math.exp(before - after);
    if (ok) {
      x = a;
      y = b;
      kept++;
    }
    const $q = $pts.push([x, y]);
    $(`${t} 回目。勢い (${f(v[0], 1)}, ${f(v[1], 1)}) で転がす。エネルギーの差は ${f(after - before)}。${ok ? "受け入れる。" : "大きすぎるので、元の所に残る。"}`, Plane("玉の道と、集めた点", { box: [-3.2, -2.6, 3.2, 2.6], line: { i: $e, p: [$road] }, pt: { d: $pts.slice(0, -1), c: [[x, y]] } }), { 受け入れた割合: f(kept / t) });
  }
  return kept / samples;
}

export const card: Card = {
  id: "hamiltonian-monte-carlo",
  name: "ハミルトニアンモンテカルロ",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "1 歩に傾きを L 回",
  summary: "分布を谷の形に見立てて玉を転がし、勢いのままに遠くまで進んだ所を、次の標本にする。",
  about: [
    "でたらめに少しずつ動く方法では、次元が多いとなかなか先へ進まない。1987 年、デュアンたちは、素粒子の計算のために、玉の運動の式を使って一気に遠くへ動く方法を考えた。エネルギーが変わらない性質のおかげで、遠くへ動いてもほとんど受け入れられる。いまの統計の計算の中心になっている。",
  ],
  steps: [
    "玉に、でたらめな勢いを付ける",
    "谷の傾きに従って、小さな時間ずつ転がす",
    "着いた所のエネルギーの差で、受け入れるか決める",
    "勢いを捨てて、また付け直す",
  ],
  traits: [
    "長所: 遠くまで動けるので、標本どうしが似ない",
    "決めること: 時間の刻みと、転がす長さ",
  ],
  legend: { c: "いまの点", p: "玉の通った道", d: "集めた点", i: "本当の分布" },
  big: true,
  input: () => [30, 14, 0.22, 5],
  main: hmc,
  check: (out: float) => out > 0.7,
};

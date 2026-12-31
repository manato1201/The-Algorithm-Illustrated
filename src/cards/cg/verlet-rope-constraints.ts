import { $, Plane, f, type Card, type int, type float } from "../kit.ts";

function rope(n: int, steps: int, times: int): float[][] {
  const now: float[][] = [], old: float[][] = [];
  for (let i = 0; i < n; i++) {
    now.push([i + 0.0, 0.0]);
    old.push([i + 0.0, 0.0]);
  }
  const $h: number[][][] = [];
  for (let t = 0; t < steps; t++) {
    for (let i = 1; i < n; i++) {
      const vx = (now[i][0] - old[i][0]) * 0.99, vy = (now[i][1] - old[i][1]) * 0.99;
      old[i][0] = now[i][0];
      old[i][1] = now[i][1];
      now[i][0] += vx;
      now[i][1] += vy - 0.03;
    }
    for (let k = 0; k < times; k++) {
      for (let i = 0; i + 1 < n; i++) {
        const dx = now[i + 1][0] - now[i][0], dy = now[i + 1][1] - now[i][1];
        const d = Math.hypot(dx, dy);
        const s = ((d - 1) / d) * (i === 0 ? 1.0 : 0.5);
        if (i > 0) {
          now[i][0] += dx * s;
          now[i][1] += dy * s;
        }
        now[i + 1][0] -= dx * s;
        now[i + 1][1] -= dy * s;
      }
    }
    $h.push(now.map((p) => [...p]));
    if (t % 3 === 2) $(`${t + 1} コマ目。重力で落ちた点を、となりとの長さが 1 になるように引き戻す。`, Plane("左の端を止めたひも", { box: [-7.5, -7.6, 7.5, 1], line: { i: $h.slice(-7, -1).filter((_, k) => k % 3 === 0), c: [$h.at(-1)!] }, pt: { c: now.slice(1), p: [now[0]] } }), { 先端の高さ: f(now[n - 1][1], 1) });
  }
  return now;
}

export const card: Card = {
  id: "verlet-rope-constraints",
  name: "ベルレ法のひも(長さの直し)",
  category: "CG・3Dレンダリング",
  sub: "アニメーション",
  cost: "1 コマが O(点の数 × くり返し)",
  summary: "点を自由に動かしてから、となりとの長さが合うように引き戻すことをくり返し、ひもや布を安定して揺らす。",
  about: [
    "ばねで布を作ると、強いばねほど計算が飛び散りやすい。2001 年、ヤコブセンは、あるゲームの倒れる人形で使った方法を発表した。速さを持たず「前の場所との差」で動かし、長さは位置を直接直してしまう。物理としてはおおざっぱだが、決して爆発しない。",
  ],
  steps: [
    "前の場所との差で次の場所を決め、重力を足す",
    "となりとの距離が長ければ、2 点を半分ずつ寄せる",
    "止めた点を戻し、何回かくり返す",
  ],
  traits: [
    "計算量: くり返しを増やすほど、伸びにくくなる",
    "長所: 止める・つかむ・ぶつかるを、位置を書きかえるだけで扱える",
  ],
  legend: { c: "ひもの点", p: "止めた点", i: "前のコマ" },
  input: () => [8, 36, 8],
  main: rope,
  check: (out: float[][]) => Math.abs(Math.hypot(out[7][0] - out[6][0], out[7][1] - out[6][1]) - 1) < 0.15,
};

import { $, Plane, f, nextRand, type Card, type int, type float } from "../kit.ts";

function shepherd(n: int, steps: int, seed: int): float {
  const p: float[][] = [];
  let s = seed, far = 0.0;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    const x = 9 + (s / 2147483647) * 6;
    s = nextRand(s);
    p.push([x, 8 + (s / 2147483647) * 6]);
  }
  let dx = 17.0, dy = 4.0;
  for (let t = 0; t < steps; t++) {
    let cx = 0.0, cy = 0.0;
    for (const q of p) {
      cx += q[0] / n;
      cy += q[1] / n;
    }
    far = Math.hypot(cx - 2, cy - 2);
    let k = 0;
    for (let i = 1; i < n; i++) {
      if (Math.hypot(p[i][0] - cx, p[i][1] - cy) > Math.hypot(p[k][0] - cx, p[k][1] - cy)) k = i;
    }
    const out = Math.hypot(p[k][0] - cx, p[k][1] - cy);
    // 集める: 外れた羊の外側へ。押す: 目的地の反対側へ
    let gx = cx + ((cx - 2) / (far + 0.01)) * 3, gy = cy + ((cy - 2) / (far + 0.01)) * 3;
    if (out > 2.6) {
      gx = p[k][0] + ((p[k][0] - cx) / out) * 1.2;
      gy = p[k][1] + ((p[k][1] - cy) / out) * 1.2;
    }
    if (t % 13 === 0) $(out > 2.6 ? `外れた羊がいる。犬は、その外側へ回りこむ。` : "群れがまとまっている。犬は後ろから、目的地へ押す。", Plane("牧場", { box: [0, 0, 18, 15], circ: { d: [[2, 2, 1.5]] }, pt: { i: p, c: [[dx, dy]], p: [[gx, gy]] }, seg: { p: [[dx, dy, gx, gy]] } }), { "目的地まで": f(far, 1) });
    if (far < 1.2) break;
    const d = Math.hypot(gx - dx, gy - dy) + 0.0001;
    dx += (Math.min(0.42, d) * (gx - dx)) / d;
    dy += (Math.min(0.42, d) * (gy - dy)) / d;
    const next: float[][] = [];
    for (let i = 0; i < n; i++) {
      let vx = 0.0, vy = 0.0;
      const e = Math.hypot(p[i][0] - dx, p[i][1] - dy) + 0.01;
      if (e < 5) {
        vx += (p[i][0] - dx) / e + ((cx - p[i][0]) / (out + 0.5)) * 0.9;
        vy += (p[i][1] - dy) / e + ((cy - p[i][1]) / (out + 0.5)) * 0.9;
      }
      for (let j = 0; j < n; j++) {
        const r = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) + 0.01;
        if (j !== i && r < 0.8) {
          vx += (p[i][0] - p[j][0]) / r;
          vy += (p[i][1] - p[j][1]) / r;
        }
      }
      const v = Math.max(1.0, Math.hypot(vx, vy));
      next.push([p[i][0] + (0.25 * vx) / v, p[i][1] + (0.25 * vy) / v]);
    }
    for (let i = 0; i < n; i++) p[i] = next[i];
  }
  return far;
}

export const card: Card = {
  id: "shepherding-model",
  name: "羊飼いモデル",
  category: "シミュレーション・群知能",
  sub: "群れ行動シミュレーション",
  cost: "1 歩が O(羊の数²)",
  summary: "群れがばらけたら遠い羊を集め、まとまったら後ろから押す。この 2 つの切り替えだけで、1 匹の犬が群れを運ぶ。",
  about: [
    "1 匹の犬が何十頭もの羊を動かせるのはなぜか。2014 年、ストレームボムたちは、本物の犬と羊の動きを記録し、2 つの決まりで説明できることを見つけた。人の群れの誘導や、流れ出た油を集めるロボットの群れにも、同じ考えが使える。",
  ],
  steps: [
    "羊は、犬から逃げ、仲間に寄り、近すぎれば離れる",
    "遠く離れた羊がいれば、犬はその外側へ回って集める",
    "まとまっていれば、目的地の反対側から押す",
  ],
  traits: [
    "切り替えの目安: 群れの中心からの距離",
    "計算量: 羊どうしの組を見るので O(数²)",
  ],
  legend: { c: "犬", i: "羊", p: "犬の行き先", d: "目的地" },
  big: true,
  input: () => [12, 260, 4],
  main: shepherd,
  check: (out: float) => out < 3,
};

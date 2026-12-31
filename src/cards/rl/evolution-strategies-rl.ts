import { $, Plane, f, nextRand, range, type Card, type int, type float } from "../kit.ts";

function score(x: float, y: float): float {
  return -(x - 1.5) * (x - 1.5) - 2 * (y + 0.5) * (y + 0.5);
}
function evolution(start: float[], rounds: int, pairs: int, seed: int): float[] {
  const p = [...start], sigma = 0.4;
  let s = seed;
  const $way = [[...p]], $ring = [0.6, 1.4, 2.4, 3.4].map((r) => range(41).map((i) => [1.5 + r * Math.cos((i * Math.PI) / 20), -0.5 + (r / 1.414) * Math.sin((i * Math.PI) / 20)]));
  for (let t = 0; t < rounds; t++) {
    let gx = 0.0, gy = 0.0;
    const $try: number[][] = [];
    for (let k = 0; k < pairs; k++) {
      s = nextRand(s);
      const a = (2 * Math.PI * s) / 2147483647;
      const ex = Math.cos(a) * 1.4, ey = Math.sin(a) * 1.4;
      const d = score(p[0] + sigma * ex, p[1] + sigma * ey) - score(p[0] - sigma * ex, p[1] - sigma * ey);
      gx += (d * ex) / (2 * sigma * pairs);
      gy += (d * ey) / (2 * sigma * pairs);
      $try.push([p[0] + sigma * ex, p[1] + sigma * ey], [p[0] - sigma * ex, p[1] - sigma * ey]);
    }
    const $old = [...p];
    p[0] += 0.12 * gx;
    p[1] += 0.12 * gy;
    $way.push([...p]);
    $(`${t + 1} 回目。${pairs * 2} 体の分身を試し、点のよい向きへ動かす。点は ${f(score(p[0], p[1]))}。`, Plane("2 つの重み(楕円の中心が最高点)", { box: [-3.5, -3.2, 5, 3.4], line: { i: $ring, p: [$way.map((q) => [...q])] }, pt: { c: $try, d: [[...p]] }, seg: { d: [[$old[0], $old[1], p[0], p[1]]] } }));
  }
  return p;
}

export const card: Card = {
  id: "evolution-strategies-rl",
  name: "進化戦略による方策の学習",
  category: "強化学習",
  sub: "方策勾配法",
  cost: "1 回が O(試す数 × 重みの数)",
  summary: "重みをわずかに揺らした分身をたくさん試し、点のよかった揺れの向きへ少しずつ動かす。",
  about: [
    "2017 年、ある研究所が、逆向きに傾きを計算しなくても、1000 台の計算機で分身を試すだけで、歩く人形を 10 分で学ばせられると示した。計算機どうしが送り合うのは「乱数の種」と点だけなので、台数を増やすほど速くなる。もとの考えは 1960 年代のドイツの研究にさかのぼる。",
  ],
  steps: [
    "重みに、小さな揺れを足した分身と、反対向きの分身を作る",
    "それぞれを試して、点の差を求める",
    "点の差 × 揺れの平均の向きへ、重みを動かす",
  ],
  traits: [
    "反対向きも試す理由: 揺れの当たり外れを打ち消せる",
    "長所: 途中の計算が微分できなくてもよい",
  ],
  legend: { c: "分身", d: "いまの重み", p: "動いた道", i: "点の等しい線" },
  big: true,
  input: () => [[-2, 2.2], 14, 6, 3],
  main: evolution,
  check: (out: float[]) => Math.hypot(out[0] - 1.5, out[1] + 0.5) < 0.6,
};

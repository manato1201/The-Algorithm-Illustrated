import { $, Plane, f, nextRand, range, type Card, type int, type float, type Pt } from "../kit.ts";

function spsa(start: float[], steps: int, seed: int): float[] {
  let x = start[0], y = start[1], s = seed;
  const $p: Pt[] = [[x, y]];
  for (let t = 1; t <= steps; t++) {
    s = nextRand(s);
    const u = Math.floor(s / 64) % 2 === 0 ? 1 : -1;
    s = nextRand(s);
    const v = Math.floor(s / 64) % 2 === 0 ? 1 : -1;
    const c = 0.4 / Math.pow(t, 0.1), a = 0.9 / Math.pow(t + 5, 0.6);
    const px = x + c * u, py = y + c * v, qx = x - c * u, qy = y - c * v;
    s = nextRand(s);
    const n1 = (s / 2147483647 - 0.5) * 0.2;
    s = nextRand(s);
    const n2 = (s / 2147483647 - 0.5) * 0.2;
    const hi = (px - 1) * (px - 1) + 1.6 * (py + 0.5) * (py + 0.5) + n1, lo = (qx - 1) * (qx - 1) + 1.6 * (qy + 0.5) * (qy + 0.5) + n2;
    const g = (hi - lo) / (2 * c);
    x -= a * g * u;
    y -= a * g * v;
    const $q = $p.push([x, y]);
    if (t <= 8 || t % 8 === 0) $(`${t} 歩目。くじは (${u > 0 ? "+" : "−"}, ${v > 0 ? "+" : "−"})。測った 2 つは ${f(hi)} と ${f(lo)}。低い方へ動く。`, Plane("2 つのつまみ", { box: [-2, -3, 5, 4.4], line: { i: [0.6, 1.4, 2.4, 3.6].map((r) => range(41).map((k) => [1 + r * Math.cos((k / 20) * Math.PI), -0.5 + (r / Math.sqrt(1.6)) * Math.sin((k / 20) * Math.PI)] as Pt)), c: [$p.slice()] }, pt: { p: [[px, py], [qx, qy]], c: [[x, y]], d: [[1, -0.5]] } }), { 測った回数: 2 * t });
  }
  return [x, y];
}

export const card: Card = {
  id: "spsa-stochastic-approximation",
  name: "SPSA(2 回だけ測る勾配)",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "1 歩に測定 2 回",
  summary: "つまみが何個あっても、全部を同時にでたらめに揺らした 2 回の測定だけで、下る向きを見積もる。",
  about: [
    "つまみが 100 個ある機械を調整するとき、1 つずつ動かして傾きを測ると、1 歩に 200 回も測らなければならない。1992 年、スポールは、全部を同時に ± に揺らして 2 回測るだけでも、平均すれば正しい向きに進むことを示した。測るのに時間やお金がかかる場面で、とても役に立つ。",
  ],
  steps: [
    "つまみごとに、+1 か −1 をくじで決める",
    "その向きに少し進んだ所と、逆の所の 2 回を測る",
    "差を、つまみごとの ± で割って傾きとする",
    "少し下る。歩幅と揺らす幅は、だんだん小さくする",
  ],
  traits: [
    "長所: つまみの数が増えても、測る回数が変わらない",
    "注意: 1 歩ごとの向きは、かなり大ざっぱ",
  ],
  legend: { c: "いまの所", p: "測った 2 か所", d: "谷の底", i: "等高線" },
  big: true,
  input: () => [[4.2, 3.4], 60, 8],
  main: spsa,
  check: (out: float[]) => Math.hypot(out[0] - 1, out[1] + 0.5) < 0.4,
};

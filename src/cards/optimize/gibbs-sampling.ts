import { $, Plane, f, nextRand, range, type Card, type int, type float, type Pt } from "../kit.ts";

function gibbs(rho: float, steps: int, seed: int): float {
  let x = -3.0, y = 3.0, s = seed, sxy = 0.0, sxx = 0.0, syy = 0.0;
  const wide = Math.sqrt(1 - rho * rho);
  const $pts: Pt[] = [], $e = range(41).map((k) => { const t = (k / 20) * Math.PI, u = 2 * Math.cos(t), v = 2 * Math.sin(t); return [u, rho * u + wide * v] as Pt; });
  for (let t = 1; t <= steps; t++) {
    const $a: Pt = [x, y];
    for (let k = 0; k < 2; k++) {
      s = nextRand(s);
      const u = s / 2147483647;
      s = nextRand(s);
      const z = Math.sqrt(-2 * Math.log(u)) * Math.cos((2 * Math.PI * s) / 2147483647);
      if (k === 0) y = rho * x + wide * z;
      else x = rho * y + wide * z;
    }
    sxy += x * y;
    sxx += x * x;
    syy += y * y;
    const $q = $pts.push([x, y]);
    if (t <= 8 || t % 40 === 0) $(`${t} 歩目。x を止めて y を引き直し、次に y を止めて x を引き直す。`, Plane("集めた点", { box: [-3.6, -3.6, 3.6, 3.6], line: { i: [$e], p: [[$a, [$a[0], y], [x, y]]] }, pt: { d: $pts.slice(-160, -1), c: [[x, y]] } }), { 点の数: t, "関係の強さ(正しくは 0.8)": f(sxy / Math.sqrt(sxx * syy)) });
  }
  return sxy / Math.sqrt(sxx * syy);
}

export const card: Card = {
  id: "gibbs-sampling",
  name: "ギブスサンプリング",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "1 歩が O(変数の数)",
  summary: "たくさんの数が関係し合う分布から、「ほかを止めて 1 つだけ引き直す」をくり返すだけで、標本を集める。",
  about: [
    "2 つ以上の数が関係し合うと、まとめてくじを引くのは難しい。だが「ほかが決まっているなら、この 1 つの分布は簡単」ということは多い。1984 年、ジェマン兄弟が、傷んだ写真を直すためにこの方法を使った。名前は、100 年前に同じ考えの土台を作った物理学者ギブスにちなむ。",
  ],
  steps: [
    "x を止めて、y を引き直す",
    "y を止めて、x を引き直す",
    "くり返すと、本当の分布から引いたのと同じ散らばりになる",
    "初めの方の点は、出発点の影響があるので捨てる",
  ],
  traits: [
    "長所: 受け入れるかどうかの判断がなく、全部使える",
    "弱点: 関係が強いと、少しずつしか動けない",
  ],
  legend: { c: "いまの点", p: "いまの 1 歩", d: "集めた点", i: "本当の分布" },
  big: true,
  input: () => [0.8, 400, 3],
  main: gibbs,
  check: (out: float) => Math.abs(out - 0.8) < 0.12,
};

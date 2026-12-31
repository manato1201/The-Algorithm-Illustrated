import { $, Plot, curve, f, near, nextRand, type Card, type int, type float, type Pt } from "../kit.ts";

function antithetic(pairs: int, seed: int): float {
  let s = seed, a = 0.0, b = 0.0;
  const $x: Pt[] = [], $y: Pt[] = [];
  for (let t = 1; t <= pairs; t++) {
    s = nextRand(s);
    const u = s / 2147483647;
    s = nextRand(s);
    const w = s / 2147483647;
    a += (Math.exp(u) + Math.exp(1 - u)) / 2;
    b += (Math.exp(u) + Math.exp(w)) / 2;
    const $q = $x.push([2 * t, a / t]), $r = $y.push([2 * t, b / t]);
    if (t <= 6 || t % 6 === 0) $(`u = ${f(u)} と、反対側の ${f(1 - u)}。片方が ${f(Math.exp(u))}、もう片方が ${f(Math.exp(1 - u))} で、平均は ${f((Math.exp(u) + Math.exp(1 - u)) / 2)}。`, Plot("e の x 乗と、いま引いた組", { box: [0, 0.9, 1, 2.8], line: { i: [curve((x) => Math.exp(x), 0, 1, 30)] }, pt: { c: [[u, Math.exp(u)], [1 - u, Math.exp(1 - u)]] } }), Plot("平均の見積もり(横は計算した回数)", { box: [0, 1.4, 2 * pairs, 2], line: { i: [[[0, Math.E - 1], [2 * pairs, Math.E - 1]]], s: [$y.slice()], d: [$x.slice()] } }), { 対称: f(a / t, 4), ただのくじ: f(b / t, 4), 正しい値: f(Math.E - 1, 4) });
  }
  return a / pairs;
}

export const card: Card = {
  id: "antithetic-variates",
  name: "対称な乱数でぶれを減らす",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "O(回数)",
  summary: "乱数 u を使ったら、反対側の 1 − u も必ず使う。片方が大きすぎれば、もう片方は小さすぎるので、ぶれが打ち消し合う。",
  about: [
    "くじで平均を見積もると、正しい値に近づくのがとても遅い。ぶれを半分にするのに、4 倍の回数が要る。1956 年、ハマースレーとモートンは、わざと反対の結果になる組を作れば、同じ回数でもずっと正確になることを示した。新しい計算を足さずに、使い回すだけなのがよい。",
  ],
  steps: [
    "乱数 u を 1 つ引く",
    "f(u) と f(1 − u) の平均を、1 つの標本とする",
    "それを平均する",
  ],
  traits: [
    "効く条件: u が増えると f も増える(または減る)とき",
    "効かないとき: 山が真ん中にある形では、逆に悪くなることもある",
  ],
  legend: { c: "いま引いた組", d: "対称な組の平均", s: "ただのくじの平均", i: "正しい値" },
  big: true,
  input: () => [48, 7],
  main: antithetic,
  check: (out: float) => near(out, Math.E - 1, 0.02),
};

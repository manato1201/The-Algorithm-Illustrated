import { $, Plot, Table, curve, f, range, type Card, type int, type float } from "../kit.ts";

function fog(depth: int[], thick: float): float[] {
  const out: float[] = [];
  for (let i = 0; i < depth.length; i++) {
    const keep = Math.exp(-thick * depth[i]);
    out.push(keep);
    $(`距離 ${depth[i]} の物。もとの色が ${f(keep * 100, 0)}% 残り、霧の色が ${f((1 - keep) * 100, 0)}% 混ざる。`, Plot("もとの色が残る割合(横は距離)", { line: { d: [curve((x) => Math.exp(-thick * x), 0, 80, 60)], i: [curve((x) => Math.exp(-((thick * x) ** 2)), 0, 80, 60)] }, pt: { c: [[depth[i], keep]] } }), Table("混ぜる割合(%)", [range(depth.length).map((k) => (k <= i ? Math.round(out[k] * 100) : "")), range(depth.length).map((k) => (k <= i ? Math.round((1 - out[k]) * 100) : ""))], { d: range(i + 1).map((k) => [0, k]), p: range(i + 1).map((k) => [1, k]) }, ["もとの色", "霧"], depth.map((v) => `${v}`)));
  }
  return out;
}

export const card: Card = {
  id: "exponential-distance-fog",
  name: "指数の霧",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "1 画素が O(1)",
  summary: "遠いほど、もとの色が指数で減って霧の色に近づくようにし、奥行きと空気の感じを出す。",
  about: [
    "空気の中の小さな粒は、進んだ距離に比例して光を減らす。18 世紀のブーゲやランベルトの法則そのもので、どこまで行っても「同じ割合」で減る。画面では、遠くを霧に隠して、描く距離の限界を見えなくする役目も兼ねてきた。",
  ],
  steps: [
    "画素の奥行き d を求める",
    "残る割合 e^(−濃さ × d) を計算する",
    "もとの色 × 割合 + 霧の色 ×(1 − 割合)",
  ],
  traits: [
    "2 乗の霧: e^(−(濃さ×d)²) は、近くがはっきり見える",
    "応用: 高さで濃さを変えると、谷にたまる霧になる",
  ],
  legend: { c: "いまの物", d: "もとの色が残る割合", p: "霧の割合", i: "2 乗の霧" },
  input: () => [[2, 6, 12, 20, 30, 45, 60, 80], 0.04],
  main: fog,
  check: (out: float[]) => out.every((v, i) => i === 0 || v < out[i - 1]),
};

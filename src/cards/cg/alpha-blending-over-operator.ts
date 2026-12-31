import { $, Heat, Table, f, near, range, type Card, type float } from "../kit.ts";

function over(layers: float[][]): float[] {
  let color = 0.0, alpha = 0.0;
  const $h: number[] = [];
  for (let i = 0; i < layers.length; i++) {
    const v = layers[i][0], a = layers[i][1];
    const pre = v * a;
    const $c = color, $a = alpha;
    $(`層 ${i} は、色 ${v}、濃さ ${a}。先に掛けて ${f(pre)} にしておく。`, Table("層(奥から順に)", [layers.map((q) => q[0]), layers.map((q) => q[1]), layers.map((q) => f(q[0] * q[1]))], { c: range(3).map((k) => [k, i]) }, ["色", "濃さ", "掛け済み"]), Heat("いままでの色と濃さ", [[Math.round($c * 100), Math.round($a * 100)]], { p: [[0, 0]] }, 0, 100));
    color = pre + color * (1 - a);
    alpha = a + alpha * (1 - a);
    $h.push(color);
    $(`${f(pre)} + ${f($c)} × (1 − ${a}) = ${f(color)}。`, Table("層(奥から順に)", [layers.map((q) => q[0]), layers.map((q) => q[1]), layers.map((q) => f(q[0] * q[1]))], { d: range(i + 1).map((k) => [2, k]) }, ["色", "濃さ", "掛け済み"]), Heat("いままでの色と濃さ", [[Math.round(color * 100), Math.round(alpha * 100)]], { d: [[0, 0]] }, 0, 100));
  }
  return [color, alpha];
}

export const card: Card = {
  id: "alpha-blending-over-operator",
  name: "アルファ合成(over)",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "1 画素が O(重なりの数)",
  summary: "透ける割合を色に掛けておき、「手前 + 奥 × (1 − 手前の濃さ)」をくり返して、透けた絵を正しく重ねる。",
  about: [
    "1984 年、ポーターとダフは、映画の合成のために、絵の重ね方を 12 種類の式にまとめた。いちばん使う「上に重ねる」式は、色にあらかじめ濃さを掛けておくと、どこから先に計算しても同じ答えになる。いまの画面の窓や影の重なりは、全部この式で描かれている。",
  ],
  steps: [
    "色に濃さを掛けておく(掛け済みの色)",
    "手前 + 奥 × (1 − 手前の濃さ) を計算する",
    "奥から順にくり返す",
  ],
  traits: [
    "順番: 前後を入れ替えると、結果が変わる",
    "掛け済みの利点: ぼかしても、縁に黒い色がにじまない",
  ],
  legend: { c: "いま重ねる層", p: "奥の色", d: "できた色" },
  input: () => [[[0.9, 1], [0.2, 0.5], [0.8, 0.25], [0.1, 0.6], [1, 0.3]]],
  main: over,
  check: (out: float[], layers: float[][]) => near(out[0], (() => { let c = 0; for (const [v, a] of layers) c = v * a + c * (1 - a); return c; })(), 1e-9),
};

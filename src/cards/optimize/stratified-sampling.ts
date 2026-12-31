import { $, Plane, Plot, curve, f, nextRand, range, type Card, type int, type float, type Pt } from "../kit.ts";

function stratified(n: int, seed: int): float[] {
  let s = seed, a = 0.0, b = 0.0;
  const $a: Pt[] = [], $b: Pt[] = [];
  for (let k = 0; k < n; k++) {
    s = nextRand(nextRand(s));
    const x = (k + s / 2147483647) / n;
    s = nextRand(nextRand(s));
    const y = s / 2147483647;
    a += Math.exp(x);
    b += Math.exp(y);
    const $p = $a.push([x, Math.exp(x)]), $q = $b.push([y, Math.exp(y)]);
    if (k < 4 || k % 2 === 1) $(`${k + 1} 番目の区切り ${f(k / n)}〜${f((k + 1) / n)} の中から ${f(x)} を引く。${k === n - 1 ? "どの区切りからも 1 つずつ引けた。" : ""}`, Plot("e の x 乗", { line: { i: [curve(Math.exp, 0, 1, 40)], p: [[[k / n, 0], [k / n, 2.8], [(k + 1) / n, 2.8], [(k + 1) / n, 0]]] }, pt: { d: $a.slice() }, box: [0, 0, 1, 2.8] }), Plane("引いた場所(上 = 区切って、下 = ただのくじ)", { box: [0, 0, 1, 0.3], seg: { i: range(n + 1).map((q) => [q / n, 0.16, q / n, 0.24]) }, pt: { d: $a.map(([v]) => [v, 0.2] as Pt), s: $b.map(([v]) => [v, 0.06] as Pt) } }), k === n - 1 ? { 区切った平均: f(a / n, 4), ただのくじの平均: f(b / n, 4), 正しい値: "1.7183" } : { 引いた数: k + 1 });
  }
  return [a / n, b / n];
}

export const card: Card = {
  id: "stratified-sampling",
  name: "層化サンプリング(区切って引く)",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "O(引く数)",
  summary: "範囲を等しく区切り、区切りごとに同じ数だけくじを引くと、かたよりが減って、平均の見積もりが早く正しくなる。",
  about: [
    "くじをそのまま引くと、たまたま片側に集まることがある。1934 年、ネイマンは、町の調査などで、人々を年齢や地域の層に分けてから引けば、同じ人数でも見積もりのぶれが小さくなることを示した。絵を描く計算でも、画素を区切って光を引く形で、ざらつきを減らしている。",
  ],
  steps: [
    "範囲を n 個に等しく区切る",
    "区切りごとに 1 つずつ、くじで場所を決める",
    "関数の値を平均する",
  ],
  traits: [
    "ぶれの減り方: なめらかな関数なら 1/n → 1/n^1.5 と、ぐっと速い",
    "次元が増えると: 区切りの数が爆発するので、ラテン超方格などを使う",
  ],
  legend: { d: "区切って引いた点", s: "ただのくじの点", p: "区切り", i: "関数" },
  big: true,
  input: () => [16, 9],
  main: stratified,
  check: (out: float[]) => Math.abs(out[0] - 1.7182818) < Math.abs(out[1] - 1.7182818),
};

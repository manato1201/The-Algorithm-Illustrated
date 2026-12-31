import { $, Plane, Plot, curve, f, type Card, type float } from "../kit.ts";

function circleOfConfusion(depth: float[], focus: float, power: float): float[] {
  const out: float[] = [];
  const $g = (d: number) => (power * Math.abs(d - focus)) / d;
  for (let i = 0; i < depth.length; i++) {
    const c = (power * Math.abs(depth[i] - focus)) / depth[i];
    out.push(c);
    $(`距離 ${depth[i]} の点は、${c === 0 ? "ピントが合っている。" : `直径 ${f(c, 1)} 画素の円に広がる。`}`, Plot("ぼけの大きさ(横は距離)", { line: { d: [curve($g, 1, 20, 80)], p: [[[focus, 0], [focus, 16]]] }, pt: { c: depth[i] <= 20 ? [[depth[i], c]] : [] } }), Plane("点の見え方(左ほど近い)", { box: [-1, -1.5, 17.5, 1.5], circ: { [c === 0 ? "p" : "c"]: [[i * 2, 0, 0.08 + c * 0.055]], d: out.slice(0, i).map((v, k) => [k * 2, 0, 0.08 + v * 0.055]) } }));
  }
  return out;
}

export const card: Card = {
  id: "circle-of-confusion-depth-of-field",
  name: "被写界深度(ぼけの円)",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "1 点が O(1)",
  summary: "レンズの式から「ピントの外れた点が何画素の円に広がるか」を求め、距離ごとにぼかす大きさを決める。",
  about: [
    "目や写真機は、ピントの合った距離だけがくっきり見える。絵が全部くっきりしていると、どこを見ればよいか分からない。1981 年、ポトメシルたちは、できた絵と奥行きから、レンズの式でぼけの大きさを計算する方法を示した。映画のような絵作りの、いちばん基本の道具。",
  ],
  steps: [
    "ピントの距離と、レンズの絞りを決める",
    "点の奥行きから、ぼけの円の大きさを式で求める",
    "その大きさで、まわりの色を混ぜる",
  ],
  traits: [
    "性質: 手前は急に大きくぼけ、奥はある大きさで止まる",
    "注意: くっきりした手前の色が、奥のぼけに混ざらないようにする",
  ],
  legend: { p: "ピントの距離", c: "いまの点", d: "ぼけの大きさ" },
  input: () => [[1, 1.5, 2, 3, 4, 6, 10, 20, 50], 3, 8],
  main: circleOfConfusion,
  check: (out: float[]) => out[3] === 0 && out[0] > out[8],
};

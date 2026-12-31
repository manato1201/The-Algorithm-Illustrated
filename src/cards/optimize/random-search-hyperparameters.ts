import { $, Plane, Plot, curve, f, nextRand, type Card, type int, type float, type Pt } from "../kit.ts";

function randomSearch(times: int, seed: int): float[] {
  let s = seed, bestGrid = -9.0, bestRand = -9.0;
  const $p: Pt[] = [], $g: Pt[] = [], $good = (x: number, y: number) => Math.exp(-((x - 0.68) ** 2) / 0.02) + 0.1 * y;
  let $b: Pt = [0, 0];
  for (let k = 0; k < times; k++) {
    // 格子は 1/6・1/2・5/6 の 3 × 3
    const gx = ((k % 3) * 2 + 1) / 6, gy = (Math.floor(k / 3) * 2 + 1) / 6;
    s = nextRand(nextRand(s));
    const x = (s % 1000) / 1000;
    s = nextRand(nextRand(s));
    const y = (s % 1000) / 1000;
    const a = Math.exp(-Math.pow(gx - 0.68, 2) / 0.02) + 0.1 * gy, b = Math.exp(-Math.pow(x - 0.68, 2) / 0.02) + 0.1 * y;
    bestGrid = Math.max(bestGrid, a);
    if (b > bestRand) $b = [x, y];
    bestRand = Math.max(bestRand, b);
    const $q = $g.push([gx, gy]), $r = $p.push([x, y]);
    $(`${k + 1} 回目。くじの点 (${f(x)}, ${f(y)}) の良さは ${f(b)}。横のつまみは、格子では ${Math.min(3, k + 1)} 通り、くじでは ${k + 1} 通り試した。`, Plane("つまみ 1(横、よく効く)と つまみ 2(縦、ほとんど効かない)", { box: [0, 0, 1, 1.02], line: { i: [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]] }, pt: { s: $g.slice(), p: $p.slice(0, -1).filter((q) => q !== $b && (q[0] !== $b[0] || q[1] !== $b[1])), c: [[x, y]], d: $b[0] === x ? [] : [$b] } }), Plot("つまみ 1 だけで決まる良さ", { line: { i: [curve((v) => $good(v, 0.5), 0, 1, 60)] }, pt: { s: $g.map(([v]) => [v, $good(v, 0.5)] as Pt), c: [[x, $good(x, 0.5)]] }, box: [0, 0, 1, 1.1] }), { 格子の最高: f(bestGrid), くじの最高: f(bestRand) });
  }
  return [bestGrid, bestRand];
}

export const card: Card = {
  id: "random-search-hyperparameters",
  name: "ランダムサーチ(つまみをでたらめに試す)",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "試した回数",
  summary: "調整するつまみが多いとき、格子に並べるより、でたらめに選んで試す方が、大事なつまみをたくさんの値で試せる。",
  about: [
    "機械学習では、学び方の速さなどのつまみを何通りも試す。格子に並べて 9 回試しても、1 つのつまみについては 3 つの値しか試せない。2012 年、バーグストラとベンジオは、効くつまみは少しだけなので、でたらめに選べば、同じ 9 回でも 9 つの違う値を試せて、ずっと良い結果になることを示した。",
  ],
  steps: [
    "それぞれのつまみの値を、範囲からくじで決める",
    "試して、良さを測る",
    "いちばん良い組を覚える",
    "回数だけくり返す",
  ],
  traits: [
    "次の段: 良さそうな所を重点的に試すベイズ最適化",
  ],
  legend: { c: "いま試した点", p: "でたらめの点", s: "格子の点", d: "いちばん良い点" },
  big: true,
  input: () => [9, 12],
  main: randomSearch,
  check: (out: float[]) => out[1] > out[0],
};

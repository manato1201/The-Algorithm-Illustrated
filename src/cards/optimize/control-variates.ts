import { $, Plot, curve, f, nextRand, type Card, type int, type float, type Pt } from "../kit.ts";

function controlVariate(n: int, seed: int): float[] {
  let s = seed, sf = 0.0, sg = 0.0, sgg = 0.0, sfg = 0.0, out = [0.0, 0.0];
  const $d: Pt[] = [], $s: Pt[] = [];
  for (let k = 1; k <= n; k++) {
    s = nextRand(nextRand(s));
    const u = s / 2147483647, y = Math.exp(u), g = 1 + u;
    sf += y;
    sg += g;
    sgg += g * g;
    sfg += y * g;
    if (k < 3) continue;
    const mf = sf / k, mg = sg / k, c = (sfg / k - mf * mg) / (sgg / k - mg * mg);
    // g = 1 + u の平均は、ちょうど 1.5
    out = [mf, mf - c * (mg - 1.5)];
    const $a = $s.push([k, out[0]]), $b = $d.push([k, out[1]]);
    if (k < 6 || k % 4 === 0) $(`${k} 回引いた。g の平均は ${f(mg, 3)} で、正しい 1.5 から ${f(mg - 1.5, 3)} 外れている。f の平均も、その ${f(c)} 倍だけ直す。`, Plot("f = e の u 乗 と、g = 1 + u", { line: { i: [curve(Math.exp, 0, 1, 40)], p: [[[0, 1], [1, 2]]] }, pt: { c: [[u, y], [u, g]] }, box: [0, 0.8, 1, 2.8] }), Plot("平均の見積もり(横は引いた数)", { line: { i: [[[0, 1.71828], [n, 1.71828]]], s: [$s.slice()], d: [$d.slice()] }, box: [0, 1.3, n, 2.1] }), { 直す前: f(out[0], 4), 直した後: f(out[1], 4) });
  }
  return out;
}

export const card: Card = {
  id: "control-variates",
  name: "制御変量法(答えの分かる物で直す)",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "O(引く数)",
  summary: "平均が分かっている似た関数も同じくじで計算し、その外れ具合を使って、知りたい平均の見積もりを直す。",
  about: [
    "くじの見積もりのぶれを半分にするには、4 倍の数を引かなければならない。だが、答えの分かっている似た問題を同じくじで解けば、「今回のくじはどちらへ外れたか」が分かる。その分を引けば、引く数を増やさずにぶれが減る。金融の値段の計算で、特に効果が大きい。",
  ],
  steps: [
    "同じくじ u で、知りたい f(u) と、似た g(u) を計算する",
    "g の平均の、正しい値からの外れを測る",
    "f の平均 − c × 外れ が、直した見積もり",
    "c = f と g のそろい方 ÷ g の散らばり が最良",
  ],
  traits: [
    "効き目: f と g がよくそろうほど、ぶれが減る",
  ],
  legend: { i: "知りたい関数 f", p: "答えの分かる関数 g", c: "いま引いた所", d: "直した平均", s: "直す前の平均" },
  big: true,
  input: () => [40, 1],
  main: controlVariate,
  check: (out: float[]) => Math.abs(out[1] - 1.7182818) < 0.02 && Math.abs(out[1] - 1.7182818) < Math.abs(out[0] - 1.7182818),
};

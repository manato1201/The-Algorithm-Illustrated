import { $, Bars, Plot, f, near, type Card, type int, type float, type Pt } from "../kit.ts";

function zipf(many: int[]): float {
  let n = 0, sx = 0.0, sy = 0.0, sxx = 0.0, sxy = 0.0, k = 0.0;
  const $p: Pt[] = [];
  for (let r = 1; r <= many.length; r++) {
    const x = Math.log10(r), y = Math.log10(many[r - 1]);
    n++;
    sx += x;
    sy += y;
    sxx += x * x;
    sxy += x * y;
    const $a = $p.push([x, y]);
    if (n > 1) k = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    const $b = (sy - k * sx) / n;
    $(n > 1 ? `${r} 位は ${many[r - 1]} 回。ここまでの点に当てた直線の傾きは ${f(k)}。` : "1 位の語は 1000 回。", Bars("回数", many, { c: r - 1 }), Plot("log 順位と log 回数", { line: n > 1 ? { d: [[[0, $b], [1, $b + k]]] } : {}, pt: { i: $p.slice(0, -1), c: [[x, y]] }, box: [0, 1.8, 1.05, 3.1] }), { 傾き: f(k) });
  }
  return k;
}

export const card: Card = {
  id: "zipf-law-fit",
  name: "ジップの法則を当てはめる",
  category: "自然言語処理",
  sub: "言語モデル・分散表現",
  cost: "O(語の種類)",
  summary: "語を多い順に並べると、回数はだいたい順位に反比例する。両方の対数を取って直線を当て、その傾きを測る。",
  about: [
    "1930 年代、言語学者のジップは、どの本でも、2 番目に多い語は 1 番の約半分、3 番目は約 3 分の 1 しか出ないことを広く示した。町の人口や、ウェブページの見られる回数にも同じ形が現れる。ごく少しの物がほとんどを占めるので、索引の縮め方や、覚えておく物の選び方の土台になる。",
  ],
  steps: [
    "回数を多い順に並べる",
    "順位と回数の、両方の対数を取る",
    "最小二乗法で直線を当てる",
    "傾きが −1 に近ければ、ジップの法則に合う",
  ],
  traits: [
    "使い道: 索引の大きさの見積もり、キャッシュの効き目の予想",
  ],
  legend: { c: "いま足した語", d: "当てた直線" },
  input: () => [[1000, 520, 345, 240, 205, 160, 148, 121, 110, 101]],
  main: zipf,
  check: (out: float) => near(out, -1, 0.05),
};

import { $, Bars, Plot, grid, nextRand, range, series, sum, type Card, type int, type float, type bool } from "../kit.ts";

function walkLearn(n: int, games: int, shaped: bool, seed: int): int[] {
  const q: float[][] = grid(n, 2, 0.0);
  const out: int[] = [];
  let s = seed;
  for (let g = 0; g < games; g++) {
    let x = 0, steps = 0;
    while (x < n - 1 && steps < 300) {
      s = nextRand(s);
      let a = q[x][1] > q[x][0] ? 1 : 0;
      if (q[x][1] === q[x][0] || s % 10 === 0) a = Math.floor(s / 512) % 2;
      const to = a === 1 ? x + 1 : Math.max(0, x - 1);
      let r = to === n - 1 ? 1.0 : 0.0;
      if (shaped) r += (0.9 * to - x) / n;
      const next = to === n - 1 ? 0.0 : Math.max(q[to][0], q[to][1]);
      q[x][a] += 0.5 * (r + 0.9 * next - q[x][a]);
      x = to;
      steps++;
    }
    out.push(steps);
  }
  return out;
}
function shaping(n: int, games: int, seed: int): int[] {
  const plain = walkLearn(n, games, false, seed), shaped = walkLearn(n, games, true, seed);
  const $a = plain, $b = shaped;
  $("ゴールは右の端。おまけの点 Φ は、右へ行くほど高い。", Bars("場所の点 Φ", range(n), { p: n - 1, c: 0 }));
  for (let $g = 1; $g <= games; $g++) $(`${$g} 回目の試行。おまけなしは ${$a[$g - 1]} 歩、おまけありは ${$b[$g - 1]} 歩でゴール。`, Bars("場所の点 Φ", range(n), { p: n - 1 }), Plot("ゴールまでの歩数(横は試行)", { line: { s: [series($a.slice(0, $g), 1)], d: [series($b.slice(0, $g), 1)], i: [[[1, n - 1], [games, n - 1]]] } }), { "おまけなしの合計": sum($a.slice(0, $g)), "おまけありの合計": sum($b.slice(0, $g)) });
  return [sum(plain), sum(shaped)];
}

export const card: Card = {
  id: "reward-shaping-potential",
  name: "ポテンシャルによる報酬の形作り",
  category: "強化学習",
  sub: "価値ベース手法",
  cost: "1 歩が O(1)",
  summary: "「ゴールへの近さ」の差をおまけの得として足し、最もよい動き方を変えずに、学ぶのを速くする。",
  about: [
    "ゴールだけに得があると、くじで着くまで何も学べない。近づくたびにおまけを付けると、今度は同じ所をぐるぐる回って稼ぐことがある。1999 年、ン・ハラダ・ラッセルは、おまけを「場所の点の差」にすれば、往復すると打ち消し合い、最もよい動きが変わらないことを証明した。",
  ],
  steps: [
    "場所ごとに、ゴールへの近さの点 Φ を決める",
    "動くたびに γΦ(次) − Φ(いま) をおまけに足す",
    "あとは、ふつうの Q 学習と同じ",
  ],
  traits: [
    "保証: 最もよい動き方は変わらない",
    "効果: ゴールが遠いほど、速さの差が大きい",
  ],
  legend: { s: "おまけなし", d: "おまけあり", c: "通った道", p: "ゴール" },
  big: true,
  input: () => [8, 14, 3],
  main: shaping,
  check: (out: int[]) => out[1] * 2 < out[0],
};

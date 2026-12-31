import { $, Cells, Plot, f, fill, nextRand, range, type Card, type int, type float } from "../kit.ts";

function tdPrediction(n: int, games: int, rate: int, seed: int): float[] {
  const v = fill(n + 2, 0.5);
  v[0] = 0;
  v[n + 1] = 0;
  let s = seed;
  const $t = () => Plot("場所ごとの価値(灰色は本当の値)", { line: { i: [range(1, n + 1).map((i) => [i, i / (n + 1)])], d: [range(1, n + 1).map((i) => [i, v[i]])] }, pt: { d: range(1, n + 1).map((i) => [i, v[i]]) } });
  for (let g = 0; g < games; g++) {
    let x = Math.floor((n + 1) / 2);
    while (x > 0 && x <= n) {
      s = nextRand(s);
      const to = Math.floor(s / 1024) % 2 === 0 ? x - 1 : x + 1;
      const r = to === n + 1 ? 1.0 : 0.0;
      const d = r + v[to] - v[x];
      v[x] += d / rate;
      if (g < 1) $(`${x} から ${to} へ。ずれは ${f(d)}。価値を ${f(d / rate)} だけ直す。`, Cells("いる場所(両端は終わり)", range(n + 2).map((i) => (i === 0 ? "終" : i === n + 1 ? "+1" : i)), { c: x, p: to }), $t(), { 試行: g + 1 });
      x = to;
    }
    if (g % 8 === 7) $(`${g + 1} 回の試行が終わった。本当の値に近づいていく。`, Cells("いる場所(両端は終わり)", range(n + 2).map((i) => (i === 0 ? "終" : i === n + 1 ? "+1" : i)), { d: x }), $t(), { 試行: g + 1 });
  }
  const out: float[] = [];
  for (let i = 1; i <= n; i++) out.push(v[i]);
  return out;
}

export const card: Card = {
  id: "temporal-difference-prediction",
  name: "TD(0) 予測",
  category: "強化学習",
  sub: "価値ベース手法",
  cost: "1 歩が O(1)",
  summary: "1 歩進むたびに「もらった得 + 次の場所の見積もり」へ少し近づけ、最後まで待たずに価値を学ぶ。",
  about: [
    "終わってから平均を取る方法は、長い試行では学ぶのが遅い。1988 年、サットンは、天気予報を毎日直していくように「1 日後の予想」を使って今日の予想を直せばよいと示した。猿の脳のドーパミンの出方が、この「予想とのずれ」とよく似ていることが、のちに見つかっている。",
  ],
  steps: [
    "いまの場所の価値を V とする",
    "1 歩進み、得 r と次の場所の価値 V' を見る",
    "V を (r + γV') に少し近づける",
  ],
  traits: [
    "長所: 終わりを待たずに学べる",
    "弱点: 見積もりで見積もりを直すので、初めはずれる",
  ],
  legend: { c: "いまの場所", p: "次の場所", d: "学んだ価値", i: "本当の価値" },
  model: "5 つの場所を左右にくじで歩き、右の端に出たときだけ 1 点もらえる問題です。",
  big: true,
  input: () => [5, 60, 10, 3],
  main: tdPrediction,
  check: (out: float[]) => out.every((v, i) => Math.abs(v - (i + 1) / 6) < 0.25),
};

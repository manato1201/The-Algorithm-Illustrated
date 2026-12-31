import { $, Plot, f, fill, nextRand, series, type Card, type int, type float, type Pt } from "../kit.ts";

function bagging(n: int, rounds: int, seed: int): float[] {
  // 本当の形は sin。1 本 = 「いちばん近い点の値を答える」だけの、ぶれやすい方法
  const y: float[] = [], total = fill(n * 2, 0.0);
  let s = seed, one = 0.0, all = 0.0;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    y.push(Math.sin(i * 0.35) + (s / 2147483647 - 0.5) * 1.4);
  }
  const $old: Pt[][] = [];
  for (let t = 1; t <= rounds; t++) {
    const pick: int[] = [];
    for (let k = 0; k < n; k++) {
      s = nextRand(s);
      pick.push(Math.floor(s / 64) % n);
    }
    const guess: float[] = [];
    one = 0;
    all = 0;
    for (let q = 0; q < n * 2; q++) {
      const x = q / 2;
      let best = pick[0];
      for (const p of pick) {
        if (Math.abs(p - x) < Math.abs(best - x)) best = p;
      }
      guess.push(y[best]);
      total[q] += y[best];
      const truth = Math.sin(x * 0.35);
      one += (y[best] - truth) * (y[best] - truth) / (n * 2);
      all += (total[q] / t - truth) * (total[q] / t - truth) / (n * 2);
    }
    const $m = new Set(pick).size;
    $(`${t} 組目。くじで引いた ${n} 個のうち、違う点は ${$m} 個。近い点の値で答える。`, Plot("答え(横は x)", { line: { s: $old.slice(-3), c: [series(guess, 0, 0.5)] }, pt: { i: y.map((v, i) => [i, v]) } }));
    $(`${t} 本の平均。誤差は ${f(all, 3)}(いまの 1 本だけなら ${f(one, 3)})。`, Plot("答え(横は x)", { line: { s: $old.slice(-3), d: [series(total.map((v) => v / t), 0, 0.5)] }, pt: { i: y.map((v, i) => [i, v]) } }));
    $old.push(series(guess, 0, 0.5));
  }
  return [one, all];
}

export const card: Card = {
  id: "bootstrap-aggregating-bagging",
  name: "バギング",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "木の数に比例",
  summary: "データをくじで引き直した組をいくつも作り、それぞれで学んだ答えの平均を取って、ぶれを小さくする。",
  about: [
    "1 本の木は、データが少し変わるだけで大きく形を変える。1996 年、ブライマンは、同じデータから重なりを許して引き直した組をたくさん作り、答えを平均すれば、ぶれが打ち消し合うことを示した。これに「質問もくじで選ぶ」工夫を足したのが、ランダムフォレストである。",
  ],
  steps: [
    "データから、同じ数だけ重なりを許して引く",
    "その組だけで学ぶ",
    "くり返し、答えの平均(または多数決)を取る",
  ],
  traits: [
    "効く場面: 1 つ 1 つがぶれやすい方法ほど、効き目が大きい",
    "おまけ: 引かれなかった約 37% の点で、成績を確かめられる",
  ],
  legend: { i: "データ", c: "いま学んだ答え", s: "これまでの 1 本ずつ", d: "平均した答え" },
  big: true,
  input: () => [18, 9, 3],
  main: bagging,
  check: (out: float[]) => out[1] < out[0],
};

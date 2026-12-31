import { $, Plot, nextRand, series, sortAsc, type Card, type int, type float } from "../kit.ts";

function opinions(n: int, trust: float, steps: int, seed: int): int {
  let x: float[] = [];
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    x.push(s / 2147483647);
  }
  sortAsc(x);
  const $h = x.map((v) => [v]);
  for (let t = 1; t <= steps; t++) {
    const next: float[] = [];
    for (const v of x) {
      let total = 0.0, many = 0;
      for (const w of x) {
        if (Math.abs(v - w) <= trust) {
          total += w;
          many++;
        }
      }
      next.push(total / many);
    }
    x = next;
    $h.forEach((a, i) => a.push(x[i]));
    $(`${t} 回目。差が ${trust} 以内の人の平均へ動く。`, Plot("意見(横は時間)", { line: { i: $h.map((a) => series(a)) }, pt: { c: x.map((v) => [t, v]) } }));
  }
  let groups = 1;
  const $c = [x[0]];
  for (let i = 1; i < n; i++) {
    if (x[i] - x[i - 1] > 0.02) {
      groups++;
      $c.push(x[i]);
    }
  }
  $(`${groups} つの意見に分かれて、動かなくなった。`, Plot("意見(横は時間)", { line: { i: $h.map((a) => series(a)) }, pt: { d: $c.map((v) => [steps, v]) } }), { 意見のかたまり: groups });
  return groups;
}

export const card: Card = {
  id: "bounded-confidence-opinion",
  name: "限られた信頼の意見モデル",
  category: "シミュレーション・群知能",
  sub: "群れ行動シミュレーション",
  cost: "1 歩が O(人数²)",
  summary: "意見の近い人の平均だけを取り入れることをくり返すと、社会がいくつかの意見に分かれて固まる。",
  about: [
    "2002 年、ヘグセルマンとクラウゼは「人は、遠すぎる意見には耳を貸さない」という性質を式にした。耳を貸す幅が広ければ全員が 1 つの意見にまとまり、狭ければいくつかに分かれる。話し合えば必ず分かり合える、とは限らない理由を示す。",
  ],
  steps: [
    "全員が、意見の差が ε 以内の人を探す",
    "その人たちの平均に、自分の意見を移す",
    "動かなくなるまでくり返す",
  ],
  traits: [
    "ε が大きい: 1 つにまとまる。小さい: いくつにも分かれる",
    "目安: 分かれる数は、およそ 1 ÷ (2ε)",
  ],
  legend: { i: "それぞれの意見の動き", d: "まとまった意見", c: "いまの意見" },
  big: true,
  input: () => [24, 0.12, 9, 3],
  main: opinions,
  check: (out: int) => out >= 2 && out <= 6,
};

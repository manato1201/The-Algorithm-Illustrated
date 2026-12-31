import { $, Bars, maxOf, nextRand, range, sorted, type Card, type int } from "../kit.ts";

function sugarscape(n: int, people: int, days: int, seed: int): int[] {
  const most: int[] = [], sugar: int[] = [], at: int[] = [], have: int[] = [], eye: int[] = [], eat: int[] = [];
  for (let i = 0; i < n; i++) {
    // 砂糖の山は 6 番と 18 番
    const d = Math.min(Math.abs(i - 6), Math.abs(i - 18));
    most.push(Math.max(1, 5 - Math.floor(d / 2)));
    sugar.push(most[i]);
  }
  let s = seed;
  for (let k = 0; k < people; k++) {
    at.push(k * 3);
    have.push(6);
    s = nextRand(nextRand(s));
    eye.push((s % 4) + 1);
    s = nextRand(nextRand(s));
    eat.push((s % 3) + 1);
  }
  const $see = (say: string) => $(say, Bars("砂糖の量(印は人のいる所)", sugar, { c: at.filter((_, k) => have[k] >= 0), p: range(n).filter((i) => sugar[i] >= 4 && !at.some((q, k) => q === i && have[k] >= 0)) }), Bars("持っている砂糖(多い順)", sorted(have.filter((v) => v >= 0)).reverse(), { d: range(have.filter((v) => v >= 0).length) }), { 残った人: have.filter((v) => v >= 0).length });
  $see("8 人が、同じ量の砂糖を持って始める。見える広さと、食べる量は少しずつ違う。");
  for (let t = 1; t <= days; t++) {
    for (let k = 0; k < people; k++) {
      if (have[k] < 0) continue;
      let best = at[k];
      for (let i = Math.max(0, at[k] - eye[k]); i <= Math.min(n - 1, at[k] + eye[k]); i++) {
        let free = true;
        for (let q = 0; q < people; q++) {
          if (q !== k && have[q] >= 0 && at[q] === i) free = false;
        }
        if (free && sugar[i] > sugar[best]) best = i;
      }
      at[k] = best;
      have[k] += sugar[best] - eat[k];
      sugar[best] = 0;
      if (have[k] < 0) have[k] = -1;
    }
    for (let i = 0; i < n; i++) sugar[i] = Math.min(most[i], sugar[i] + 1);
    if (t < 5 || t % 5 === 0) $see(`${t} 日目。砂糖の多い所の近くに集まり、持ち物の差が広がる。`);
  }
  const out: int[] = [];
  for (const v of have) {
    if (v >= 0) out.push(v);
  }
  return out;
}

export const card: Card = {
  id: "sugarscape-wealth",
  name: "シュガースケープ(砂糖を集める人々)",
  category: "シミュレーション・群知能",
  sub: "群れ行動シミュレーション",
  cost: "1 歩が O(人数 × 見える範囲)",
  summary: "見える中でいちばん砂糖の多い所へ動くだけの人々から、持ち物の大きな差が、ひとりでに生まれる様子を調べる。",
  about: [
    "1996 年、エプスタインとアクステルは、社会を人の集まりから「育てる」という考えで、砂糖の山がある世界に単純な人々を住まわせた。みんな同じ決まりで動いているのに、少しの運と目の良さの違いから、わずかな人に富が集まる。社会の不平等や移住を、計算で調べる分野の始まりになった。",
  ],
  steps: [
    "見える範囲で、砂糖がいちばん多い空き地を探す",
    "そこへ動いて、砂糖を全部取る",
    "毎日、決まった量を食べる。なくなると、いなくなる",
    "砂糖は少しずつ生え直す",
  ],
  traits: [
    "差の測り方: ジニ係数で 1 つの数にできる",
    "足せる決まり: 子ども、取引、病気",
  ],
  legend: { c: "人のいる所", p: "砂糖の多い所", d: "持っている砂糖" },
  big: true,
  input: () => [24, 8, 40, 5],
  main: sugarscape,
  check: (out: int[]) => out.length > 2 && maxOf(out) > 2 * (sorted(out)[Math.floor(out.length / 2)]),
};

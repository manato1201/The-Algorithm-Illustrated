import { $, Bars, eq, fill, range, type Card, type int } from "../kit.ts";

function diceSum(count: int, faces: int): int[] {
  let way = [1];
  $("さいころを振る前。合計 0 が 1 通り。", Bars("合計ごとの通り数", way, { d: 0 }));
  for (let k = 1; k <= count; k++) {
    const next = fill(way.length + faces, 0);
    for (let face = 1; face <= faces; face++) {
      for (let s = 0; s < way.length; s++) next[s + face] += way[s];
      if (k < 3 || face % 2 === 0) $(`${k} 個目が ${face} の場合。前の分布を ${face} だけずらして重ねる。`, Bars("合計ごとの通り数", next, { c: range(face, face + way.length).filter((i) => way[i - face]), d: range(next.length).filter((i) => next[i] && !(i >= face && i < face + way.length)) }), { さいころ: k });
    }
    way = next;
  }
  $(`${count} 個の合計の分布。真ん中が最も出やすい。`, Bars("合計ごとの通り数", way, { d: range(count, way.length) }), { さいころ: count });
  return way;
}

export const card: Card = {
  id: "dice-sum-distribution",
  name: "さいころの和の分布(畳み込み)",
  category: "ゲーム/競技プログラミング",
  sub: "ゲームバランス・乱数制御",
  cost: "O(個数 × 面²)",
  summary: "さいころを 1 つ足すたびに分布をずらして重ね、合計ごとの出やすさを正確に求める。",
  about: [
    "さいころ 1 つなら 1〜6 が同じ割合だが、2 つの和は 7 が最も出やすい。17 世紀の賭け事の質問から、ガリレオやパスカルがこの計算を始めた。数を増やすと釣り鐘の形になり、「たまに大当たり、ふだんは平均」という気持ちよい揺れを、ゲームで作れる。",
  ],
  steps: [
    "初めは、合計 0 が 1 通り",
    "さいころを 1 つ足すたびに、1〜6 だけずらした分布を重ねる",
    "通り数を 6 のべき乗で割れば確率になる",
  ],
  traits: [
    "性質: 数を増やすほど、平均の近くに集まる",
    "使いどころ: 武器の強さ「2d6」と「1d12」の違いを比べる",
  ],
  legend: { c: "いま足した所", d: "できた分布" },
  input: () => [3, 6],
  main: diceSum,
  check: (out: int[]) => eq(out.slice(3), (() => { const c = Array(19).fill(0); for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) for (let d = 1; d < 7; d++) c[a + b + d]++; return c.slice(3); })()),
};

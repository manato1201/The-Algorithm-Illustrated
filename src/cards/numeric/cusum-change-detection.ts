import { $, Plot, f, series, type Card, type int, type float } from "../kit.ts";

function cusum(a: int[], goal: int, slack: float, limit: int): int {
  let pile = 0.0;
  const $h = [0];
  for (let i = 0; i < a.length; i++) {
    pile = Math.max(0.0, pile + a[i] - goal - slack);
    $h.push(pile);
    $(pile > limit ? `たまりが ${f(pile)} になり、上限の ${limit} を超えた。値が上がったと知らせる。` : `値は ${a[i]}。${pile > 0 ? `たまりは ${f(pile)}。` : "目標より低いので、たまりは 0 に戻る。"}`, Plot("測った値(横は時間)", { line: { i: [series(a.slice(0, i + 1))], p: [[[0, goal], [a.length, goal]]] }, pt: { [pile > limit ? "d" : "c"]: [[i, a[i]]] } }), Plot("たまったずれ", { line: { c: [series($h, -1)], s: [[[0, limit], [a.length, limit]]], i: [[[0, 0], [a.length, 0]]] }, pt: { [pile > limit ? "d" : "c"]: [[i, pile]] } }));
    if (pile > limit) return i;
  }
  return -1;
}

export const card: Card = {
  id: "cusum-change-detection",
  name: "累積和による変化の検出(CUSUM)",
  category: "数値計算",
  sub: "信号処理",
  cost: "1 件が O(1)",
  summary: "目標からのずれを足しため、小さな変化でも続けば必ず気付く、品質の見張り方。",
  about: [
    "1 つずつの値が決まった幅に入っているかを見るだけでは、機械の少しずつのずれに気付けない。1954 年、ペイジは、ずれを足しためていけば、わずかな変化も積み重なって見えることを示した。いまも工場の検査や、サーバーの異常の見張りに使われている。",
  ],
  steps: [
    "ずれ = 値 − 目標 − ゆとり",
    "たまり = max(0, たまり + ずれ)",
    "たまりが上限を超えたら、変わったと知らせる",
  ],
  traits: [
    "ゆとり: 気付きたい変化の半分にする",
    "調整: 上限が低いと早く気付くが、早合点も増える",
  ],
  legend: { i: "測った値", p: "目標", c: "たまり", s: "上限", d: "気付いた所" },
  input: () => [[10, 11, 9, 10, 12, 9, 10, 11, 10, 9, 12, 13, 11, 13, 12, 14, 12], 10, 0.75, 5],
  main: cusum,
  check: (out: int) => out === 13,
};

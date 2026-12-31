import { $, Plot, nextRand, type Card, type int } from "../kit.ts";

function morrisCounter(times: int, seed: int): int {
  let c = 0, s = seed;
  const $true = [[0, 0]] as [number, number][], $est = [[0, 0]] as [number, number][];
  for (let t = 1; t <= times; t++) {
    s = nextRand(s);
    const up = s % (1 << c) === 0;
    if (up) c++;
    $true.push([t, t]);
    $est.push([t, 2 ** c - 1]);
    if (up || t === times) $(up ? `${t} 回目で当たりが出て、指数が ${c} になった。見積もりは ${2 ** c - 1}。` : `${t} 回まで数えた。見積もりは ${2 ** c - 1}。`, Plot("回数(横)と見積もり(縦)", { line: { p: [$true], c: [$est] } }), { 指数: c, 次に増える確率: `1/${2 ** c}` });
  }
  return c;
}

export const card: Card = {
  id: "morris-counter",
  name: "モリスの近似カウンタ",
  category: "データ構造",
  sub: "確率的・キャッシュ構造",
  cost: "O(1)、場所 O(log log n)",
  summary: "とても小さい場所で、とても大きな回数をだいたい数える。",
  about: [
    "1978 年、8 ビットの場所で何万回も数えたいという要望から生まれた。数そのものではなく「2 の何乗くらいか」だけを覚え、いまの値が大きいほど、めったに増えないようにする。平均を取ると正しい回数になることが証明されている。",
  ],
  steps: [
    "覚えるのは指数 c だけ",
    "出来事が起きるたびに、1/2ᶜ の確率で c を 1 増やす",
    "回数の見積もりは 2ᶜ − 1",
  ],
  traits: [
    "場所: 100 万回でも c は 20 くらい。5 ビットで済む",
    "正しさ: 平均は本当の回数に一致する",
    "ばらつき: 大きい。何個も持って平均すると小さくなる",
  ],
  legend: { c: "増えた", p: "本当の回数" },
  big: true,
  input: () => [40, 7],
  main: morrisCounter,
  check: (out: int) => out >= 3 && out <= 9,
};

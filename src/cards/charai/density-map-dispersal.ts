import { $, Bars, eq, fill, range, sum, type Card, type int } from "../kit.ts";

function densityMap(start: int[], steps: int, weight: int): int[] {
  let at = [...start];
  const n = at.length;
  let left = 0, right = 0;
  for (let t = 0; t < steps; t++) {
    const next = fill(n, 0);
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < at[i]; k++) {
        const a = i + 1 + weight * (i > 0 ? next[i - 1] + 0 : 0);
        const b = n - i + weight * (i < n - 1 ? next[i + 1] + 0 : 0);
        if (a <= b) {
          if (i === 0) left++;
          else next[i - 1]++;
        } else if (i === n - 1) right++;
        else next[i + 1]++;
      }
    }
    at = next;
    if (sum(at) > 0 || t < 5) $(`${t + 1} 歩目。近い出口が混んでいれば、反対側へ向かう人が出る。`, Bars("マスごとの人数", at, { c: range(n).filter((i) => at[i] > 0 && at[i] < 5), p: range(n).filter((i) => at[i] >= 5) }), Bars("出た人数(左の出口、右の出口)", [left, right], { d: [0, 1] }), { 残り: sum(at) });
  }
  return [left, right];
}

export const card: Card = {
  id: "density-map-dispersal",
  name: "混み具合の地図でばらける",
  category: "キャラクターAI・空間AI",
  sub: "群衆・マルチエージェント",
  cost: "1 歩が O(人数 + マスの数)",
  summary: "いま何人いるかをマスごとに数え、混んだマスを「遠い」とみなして進む道を決め、出口へ分かれさせる。",
  about: [
    "全員に最短の道を教えると、同じ扉に全員が集まってしまう。混んだマスを通る費用を上げておけば、少し遠くても空いた道を選ぶ人が出てくる。1 人ずつ相手をよける計算をしなくても、数の表 1 枚だけで、群れ全体が自然に分かれていく。",
  ],
  steps: [
    "マスごとの人数を数える",
    "出口からの距離に、人数 × 重みを足した費用を作る",
    "それぞれが、となりで費用の最も小さいマスへ進む",
  ],
  traits: [
    "計算量: 人数が何千人でも、表は 1 枚",
    "調整: 重みが大きいほど、遠回りしてもばらける",
  ],
  legend: { c: "人のいるマス", d: "出口", p: "混んだマス" },
  model: "人は 1 列のマスの真ん中に集まっていて、出口は両端にあるとした 1 次元のモデルです。",
  input: () => [[0, 0, 0, 2, 8, 12, 0, 0, 0, 0, 0], 12, 2],
  main: densityMap,
  check: (out: int[]) => eq([out[0] > 4, out[1] > 4, sum(out)], [true, true, 22]),
};

import { $, Plot, Table, series, type Card, type int, type float } from "../kit.ts";

function fictitious(pay: int[][], steps: int): float[] {
  // 1 人目は pay を大きく、2 人目は小さくしたい
  const a = [1, 0], b = [1, 0];
  const $h: number[] = [], $g: number[] = [];
  for (let t = 1; t < steps; t++) {
    let i = 0, j = 0;
    if (pay[1][0] * b[0] + pay[1][1] * b[1] > pay[0][0] * b[0] + pay[0][1] * b[1]) i = 1;
    if (pay[0][1] * a[0] + pay[1][1] * a[1] < pay[0][0] * a[0] + pay[1][0] * a[1]) j = 1;
    const $a = [...a], $b = [...b];
    a[i]++;
    b[j]++;
    $h.push(a[0] / (t + 1));
    $g.push(b[0] / (t + 1));
    if (t < 5 || t % 5 === 4) $(`${t} 回目。相手の回数 ${$b.join(":")} と ${$a.join(":")} を見て、1 人目は手 ${i}、2 人目は手 ${j} を選ぶ。`, Table("1 人目の得", pay, { c: [[i, 0], [i, 1]], p: [[1 - i, j]] }, ["手 0", "手 1"], ["手 0", "手 1"]), Table("出した回数", [a, b], { c: [[0, i]], p: [[1, j]] }, ["1 人目", "2 人目"], ["手 0", "手 1"]), Plot("手 0 を出した割合", { line: { c: [series($h)], p: [series($g)], i: [[[0, 3 / 7], [steps, 3 / 7]], [[0, 2 / 7], [steps, 2 / 7]]] } }));
  }
  return [a[0] / steps, b[0] / steps];
}

export const card: Card = {
  id: "fictitious-play",
  name: "仮想プレイ",
  category: "ゲーム",
  sub: "数理ゲーム理論",
  cost: "1 回が O(手の数²)",
  summary: "相手がこれまでに出した割合を信じ、それに最もよい手を出し続けると、出した割合が釣り合いに近づく。",
  about: [
    "1951 年、ブラウンは、計算機で釣り合いを求める方法として「相手の過去の平均に、いつも最もよい返事をする」遊び方を示した。同じ年、ロビンソンが、勝ち負けの合計が 0 のゲームでは必ず釣り合いに近づくことを証明した。覚えるのは、相手が何を何回出したかだけでよい。",
  ],
  steps: [
    "相手がいままでに出した手の回数を数える",
    "その割合に対して、最も得な手を出す",
    "お互いにくり返す",
  ],
  traits: [
    "弱点: 出す手はしばらく同じものが続き、近づき方が遅い",
    "発展: 学習する AI どうしを戦わせるときの、基本の考え方",
  ],
  legend: { c: "1 人目の手", p: "2 人目の手", d: "出した割合" },
  input: () => [[[3, -1], [-2, 1]], 40],
  main: fictitious,
  check: (out: float[]) => Math.abs(out[0] - 3 / 7) < 0.12,
};

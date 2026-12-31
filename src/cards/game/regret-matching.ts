import { $, Plot, Table, f, fill, grid, range, series, type Card, type int, type float } from "../kit.ts";

function regretMatching(steps: int): float[] {
  const regret: float[][] = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0]], total = grid(2, 3, 0.0);
  // 0 グー、1 チョキ、2 パー。勝てば +1
  const pay = [[0, 1, -1], [-1, 0, 1], [1, -1, 0]];
  const $h: number[][] = [[], [], []];
  for (let t = 0; t < steps; t++) {
    const mix: float[][] = [];
    for (let p = 0; p < 2; p++) {
      let s = 0.0;
      for (const v of regret[p]) s += Math.max(0.0, v);
      const m: float[] = [];
      for (const v of regret[p]) m.push(s > 0 ? Math.max(0.0, v) / s : 1 / 3);
      mix.push(m);
      for (let k = 0; k < 3; k++) total[p][k] += m[k];
    }
    for (let p = 0; p < 2; p++) {
      const gain = fill(3, 0.0);
      let mean = 0.0;
      for (let k = 0; k < 3; k++) {
        for (let j = 0; j < 3; j++) gain[k] += pay[k][j] * mix[1 - p][j];
        mean += gain[k] * mix[p][k];
      }
      for (let k = 0; k < 3; k++) regret[p][k] = Math.max(0.0, regret[p][k] + gain[k] - mean);
    }
    for (let $k = 0; $k < 3; $k++) $h[$k].push(total[0][$k] / (t + 1));
    if (t < 4 || t % 7 === 6) $(`${t + 1} 回目。${t < 8 ? "後悔に振り回されて、割合が大きく動く。" : "平均の割合が、1/3 ずつに近づいていく。"}`, Table("1 人目(%)", [mix[0].map((v) => Math.round(v * 100)), regret[0].map((v) => f(v)), total[0].map((v) => Math.round((v * 100) / (t + 1)))], { p: range(3).map((k) => [0, k]), c: range(3).filter((k) => regret[0][k] > 0).map((k) => [1, k]), d: range(3).map((k) => [2, k]) }, ["いまの割合", "後悔", "平均の割合"], ["グー", "チョキ", "パー"]), Plot("平均の割合の動き", { line: { c: [series($h[0])], p: [series($h[1])], d: [series($h[2])], i: [[[0, 1 / 3], [steps, 1 / 3]]] } }));
  }
  const out: float[] = [];
  for (let k = 0; k < 3; k++) out.push(total[0][k] / steps);
  return out;
}

export const card: Card = {
  id: "regret-matching",
  name: "後悔マッチング",
  category: "ゲーム",
  sub: "数理ゲーム理論",
  cost: "1 回が O(手の数)",
  summary: "「あの手を出していたら得だった」という後悔を積み重ね、後悔の大きい手ほど出しやすくすると、負けない混ぜ方に近づく。",
  about: [
    "2000 年、ハートとマス゠コレルは、だれでもできる単純な反省の仕方だけで、みんなが釣り合いに近づくことを証明した。相手の手の内も、難しい計算もいらない。2007 年に木の形のゲームへ広げられ、2015 年以降、人間のプロに勝つポーカーの AI の土台になった。",
  ],
  steps: [
    "後悔が正の手を、後悔の大きさの割合で選ぶ",
    "相手の手に対して、ほかの手を出していたら得た差を後悔に足す",
    "くり返して、出した割合の平均を取る",
  ],
  traits: [
    "結果: じゃんけんでは、1/3 ずつに近づく",
    "大切な点: 最後の割合ではなく、平均の割合が釣り合いに近づく",
  ],
  legend: { c: "後悔が正の手", d: "平均の割合", p: "いまの割合" },
  model: "お互いに同じ反省をする 2 人が、じゃんけんをくり返します。",
  input: () => [60],
  main: regretMatching,
  check: (out: float[]) => out.every((v) => Math.abs(v - 1 / 3) < 0.12),
};

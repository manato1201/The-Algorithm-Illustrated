import { $, Bars, Cells, eq, f, fill, type Card, type int } from "../kit.ts";

function aggro(n: int, acts: int[][], rate: int): int[] {
  const score = fill(n, 0), out: int[] = [];
  let target = 0;
  const $name = ["守り役", "剣士", "魔法使い"];
  for (const [who, v] of acts) {
    score[who] += v;
    const $old = target;
    for (let i = 0; i < n; i++) {
      if (score[i] * 100 > score[target] * rate) target = i;
    }
    out.push(target);
    $(`${$name[who]}の行動で +${v}。${target === $old ? `${$name[target]}の点の 1.1 倍を超えた人はいない。狙いはそのまま。` : `${$name[$old]}の 1.1 倍を超えた。狙いを${$name[target]}へ変える。`}`, Bars("敵から見た目立ち度(守り役、剣士、魔法使い)", score, { d: target, c: who === target ? -1 : who }), Cells("狙った相手", out.map((i) => $name[i]), { d: out.length - 1 }), { 狙いが変わる線: f((score[target] * rate) / 100, 0) });
  }
  return out;
}

export const card: Card = {
  id: "threat-table-aggro",
  name: "ヘイト表(敵視の管理)",
  category: "キャラクターAI・空間AI",
  sub: "ビヘイビア制御",
  cost: "1 回が O(人数)",
  summary: "受けた攻撃や回復を人ごとの点にして足し、いまの相手より 1 割以上高い人が出たときだけ狙いを変える。",
  about: [
    "たくさんの仲間で 1 体の敵と戦うゲームでは、敵がいちばん近い人を狙うだけだと、守り役の意味がなくなる。だれがどれだけ目立ったかを点にすれば、守り役がわざと点をかせいで仲間を守れる。すぐに狙いを変えないための「1 割の差」が、敵の首振りを防ぐ。",
  ],
  steps: [
    "攻撃や回復のたびに、その人の点を増やす",
    "いまの相手の点 × 1.1 を超えた人がいるか調べる",
    "いれば狙いを変え、いなければそのまま",
  ],
  traits: [
    "大切な点: 差をつけて変えると、細かく行き来しない",
    "調整: 守り役の技には大きな倍率を付ける",
  ],
  legend: { c: "いま行動した人", d: "狙われている人", p: "狙いが変わる線" },
  input: () => [3, [[0, 50], [1, 40], [2, 30], [1, 14], [1, 8], [0, 20], [2, 45], [0, 40], [2, 50]], 110],
  main: aggro,
  check: (out: int[]) => eq(out, [0, 0, 0, 0, 1, 0, 0, 0, 2]),
};

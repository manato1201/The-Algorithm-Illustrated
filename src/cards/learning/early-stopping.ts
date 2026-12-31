import { $, Bars, range, type Card, type int } from "../kit.ts";

function stopEarly(loss: int[], patience: int): int {
  let best = 0, wait = 0;
  for (let t = 1; t < loss.length; t++) {
    if (loss[t] < loss[best]) {
      best = t;
      wait = 0;
    } else {
      wait++;
    }
    $(wait === 0 ? `${t} 回目のずれは ${loss[t]}。いちばんよいので、重みを覚える。` : `${t} 回目のずれは ${loss[t]}。よくならない(${wait} 回続けて)。`, Bars("取っておいたデータでのずれ", loss.slice(0, t + 1), { d: best, s: range(best + 1, t), c: t === best ? -1 : t }), { がまん: `${wait} / ${patience}` });
    if (wait === patience) break;
  }
  $(`${best} 回目の重みに戻して、終わりにする。`, Bars("取っておいたデータでのずれ", loss.slice(0, best + patience + 1), { d: best }));
  return best;
}

export const card: Card = {
  id: "early-stopping",
  name: "早期終了",
  category: "機械学習",
  sub: "最適化基礎",
  cost: "1 回が検証 1 回分",
  summary: "取っておいたデータの成績が上がらなくなったら、学習をやめる。",
  about: [
    "学習を続ければ、手元のデータへの成績はいつまでも上がるが、ある所から先は覚えすぎになる。取っておいたデータで毎回確かめ、しばらくよくならなければやめる。計算の節約にもなる、いちばん手軽な過学習の対策。",
  ],
  steps: [
    "毎回の学習の後に、取っておいたデータで測る",
    "いちばんよいときの重みを覚えておく",
    "p 回続けてよくならなければやめ、覚えた重みに戻す",
  ],
  traits: [
    "がまんの回数 p: 小さいと早くやめすぎ、大きいと無駄が増える",
    "注意: 確かめ用のデータは、学習に使わない",
  ],
  legend: { c: "いまの成績", d: "いちばんよいとき", s: "よくならなかった回" },
  input: () => [[90, 70, 55, 46, 40, 37, 38, 35, 34, 36, 35, 37, 39, 41], 3],
  main: stopEarly,
  check: (out: int) => out === 8,
};

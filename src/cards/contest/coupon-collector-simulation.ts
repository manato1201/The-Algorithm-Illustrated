import { $, Bars, Plot, fill, nextRand, type Card, type int } from "../kit.ts";

function collectAll(kinds: int, seed: int): int {
  const have = fill(kinds, 0);
  let left = kinds, draws = 0, s = seed;
  const $at: number[][] = [[0, 0]];
  while (left > 0) {
    s = nextRand(s);
    const k = Math.floor(s / 32) % kinds;
    draws++;
    have[k]++;
    const fresh = have[k] === 1;
    if (fresh) left--;
    $at.push([draws, kinds - left]);
    $(fresh ? `${draws} 回目: 新しい ${k} 番が出た。残りは ${left} 種類。` : `${draws} 回目: ${k} 番はもう持っている。`, Bars("持っている枚数", have, { [fresh ? "c" : "s"]: k }), Plot("そろった種類(横は引いた回数)", { line: { d: [$at], i: [[[0, kinds], [draws, kinds]]] } }), { 新しい物が出る確率: `${left} / ${kinds}` });
  }
  return draws;
}

export const card: Card = {
  id: "coupon-collector-simulation",
  name: "クーポン収集(全種類そろうまで)",
  category: "ゲーム/競技プログラミング",
  sub: "ゲームバランス・乱数制御",
  cost: "平均 n log n 回",
  summary: "n 種類がそろうまでに引く回数を計算し、最後の 1 つほど出にくいことを確かめる。",
  about: [
    "おまけのカードを全部集めるには、何個買えばよいか。k 種類そろった後に新しい物が出る確率は (n − k) ÷ n なので、平均の回数は n ×(1 + 1/2 + … + 1/n)になる。6 種類なら約 15 回。最後の 1 つだけで、平均 6 回もかかる。18 世紀から知られる計算。",
  ],
  steps: [
    "くじで 1 枚引く",
    "持っていない物なら、そろった数を 1 増やす",
    "全部そろうまでの回数を数える",
  ],
  traits: [
    "平均: n = 10 で約 29 回、n = 100 で約 519 回",
    "ゲームでは: 重なった物を交換できるようにして、最後の苦しさを減らす",
  ],
  legend: { c: "新しく出た", s: "もう持っていた", d: "そろった" },
  big: true,
  input: () => [6, 12],
  main: collectAll,
  check: (out: int) => out >= 6 && out <= 40,
};

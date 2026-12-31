import { $, Bars, Table, fill, nextRand, range, sum, type Card, type int } from "../kit.ts";

function lootTable(rare: int[], item: int[][], n: int, seed: int): int[] {
  const got = fill(7, 0);
  let s = seed;
  const $name = [["薬草", "木の剣", "皮の盾"], ["鉄の剣", "銀の盾"], ["竜の剣", "光の盾"]], $r = ["ふつう", "珍しい", "とても珍しい"];
  for (let t = 0; t < n; t++) {
    s = nextRand(s);
    let v = Math.floor(s / 64) % sum(rare), k = 0;
    const $u = v;
    while (v >= rare[k]) {
      v -= rare[k];
      k++;
    }
    s = nextRand(s);
    let w = Math.floor(s / 64) % sum(item[k]), j = 0;
    while (w >= item[k][j]) {
      w -= item[k][j];
      j++;
    }
    let at = j;
    for (let q = 0; q < k; q++) at += item[q].length;
    got[at]++;
    $(`乱数 ${$u} は「${$r[k]}」。その表から「${$name[k][j]}」が出た。`, Table("1 段目: 珍しさ", [rare], { c: [[0, k]] }, ["重み"], $r), Table("2 段目: 品物", range(3).map((q) => range(3).map((z) => (item[q][z] ? `${$name[q][z]} ${item[q][z]}` : null))), { c: [[k, j]] }, $r), Bars("出た数(左から順)", got, { d: at }));
  }
  return got;
}

export const card: Card = {
  id: "nested-loot-table",
  name: "入れ子の抽選表",
  category: "ゲーム/競技プログラミング",
  sub: "ゲームバランス・乱数制御",
  cost: "1 回が O(表の行数 × 段の数)",
  summary: "「まず珍しさ、次に品物」と表を 2 段に分けて引き、品物を足しても珍しさの割合が変わらないようにする。",
  about: [
    "1 つの大きな表にすべての品物の重みを書くと、品物を 1 つ足しただけで、ほかの全部の確率が変わってしまう。珍しさを先に決め、その中で品物を選ぶ形にすれば、割合の約束を守ったまま中身を増やせる。紙のゲームの宝の表から、長く使われてきた形。",
  ],
  steps: [
    "1 段目の表で、珍しさを重みに合わせて引く",
    "その珍しさの表から、品物を重みに合わせて引く",
    "重みの合計までの乱数を作り、上から引いていって負になった行が当たり",
  ],
  traits: [
    "長所: 品物を足しても、珍しさの割合が変わらない",
    "検査: 何万回も引いて、割合が設計どおりか確かめる",
  ],
  legend: { c: "当たった行", p: "引き算の途中", d: "引いた品物の数" },
  big: true,
  input: () => [[70, 25, 5], [[3, 2, 1], [2, 1], [1, 1]], 12, 44],
  main: lootTable,
  check: (out: int[]) => sum(out) === 12,
};

import { $, Cells, Table, chars, fill, range, type Card, type int } from "../kit.ts";

function aging(used: int[][]): int {
  const n = used[0].length, age = fill(n, 0);
  const $b = () => age.map((v) => chars(v.toString(2).padStart(8, "0"))), $r = range(n).map((i) => `ページ ${i}`);
  $("ページごとに 8 桁の数を持つ。初めは全部 0。", Table("使われ方の記録", $b(), {}, $r));
  for (let t = 0; t < used.length; t++) {
    for (let i = 0; i < n; i++) age[i] = Math.floor(age[i] / 2);
    $(`${t + 1} 回目の区切り。全部を右へ 1 桁ずらす。`, Table("使われ方の記録", $b(), {}, $r), Cells("この間に使われたか", used[t]));
    for (let i = 0; i < n; i++) {
      if (used[t][i] === 1) age[i] += 128;
    }
    $("使われたページの左端を 1 にする。", Table("使われ方の記録", $b(), { c: range(n).filter((i) => used[t][i]).map((i) => [i, 0]) }, $r), Cells("この間に使われたか", used[t], { c: range(n).filter((i) => used[t][i]) }));
  }
  let out = 0;
  for (let i = 1; i < n; i++) {
    if (age[i] < age[out]) out = i;
  }
  $(`数が最も小さいのはページ ${out}(${age[out]})。長く使われていないので追い出す。`, Table("使われ方の記録", $b(), { s: range(8).map((k) => [out, k]) }, $r), Cells("この間に使われたか", age, { s: out }));
  return out;
}

export const card: Card = {
  id: "aging-page-replacement",
  name: "エージング法",
  category: "スケジューリング",
  sub: "キャッシュ置換ポリシー",
  cost: "1 回が O(枠の数)",
  summary: "使った印を右へずらしながらためていき、数の小さいページを追い出して LRU に近づける。",
  about: [
    "「最近使ったか」の 1 ビットだけでは、少し前とずっと前の区別がつかない。時間が来るたびに数を右へ 1 桁ずらし、使った印を左端に入れれば、8 ビットで「いつごろ使ったか」の記録になる。古い記録は自然に薄れていく。",
  ],
  steps: [
    "時間が来たら、各ページの数を右へ 1 桁ずらす",
    "その間に使われていたら、左端の桁を 1 にする",
    "追い出すときは、数が最も小さいページを選ぶ",
  ],
  traits: [
    "長所: LRU にとても近いのに、毎回の書きこみがいらない",
    "弱点: 同じ区切りの中の順番と、8 回より前は分からない",
  ],
  legend: { c: "使われたページ", s: "追い出すページ" },
  input: () => [[[1, 1, 0, 1], [0, 1, 1, 0], [1, 0, 0, 0], [0, 0, 1, 0], [1, 0, 0, 0]]],
  main: aging,
  check: (out: int) => out === 3,
};

import { $, Bars, minOf, range, sortBy, type Card, type int, type bool } from "../kit.ts";

function isGraphic(deg: int[]): bool {
  while (true) {
    sortBy(deg, (x) => -x);
    $("大きい順に並べた。", Bars("残りの友だちの数", deg, { d: range(deg.length).filter((i) => deg[i] === 0) }));
    const d = deg[0];
    if (d === 0) return true;
    if (d >= deg.length) return false;
    deg[0] = 0;
    for (let i = 1; i <= d; i++) deg[i]--;
    $(`先頭の人(${d} 人と友だち)を、続く ${d} 人とつないだ。`, Bars("残りの友だちの数", deg, { p: 0, c: range(d).map((i) => i + 1) }));
    if (minOf(deg) < 0) return false;
  }
  return false;
}

export const card: Card = {
  id: "havel-hakimi",
  name: "ハヴェル・ハキミの定理",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(V² log V)",
  summary: "「それぞれ何人と友だちか」の一覧から、そんなグラフが作れるかを判定する。",
  about: [
    "全員が友だちの数を答えたとき、その答えは矛盾していないか。最も多い人を、次に多い人たちから順につないでも損はしない、という事実を使い、1 人ずつ片づけていく。",
  ],
  steps: [
    "数を大きい順に並べる",
    "先頭の d 人分を、続く d 人から 1 ずつ引く",
    "負になったら作れない。全部 0 になれば作れる",
  ],
  traits: [
    "合計: 合計が奇数なら、その時点で作れない",
    "作り方: 引いた相手を記録すれば、グラフがそのままできる",
    "別の判定: エルデシュ・ガライの不等式なら、作らずに判定できる",
  ],
  legend: { p: "先頭の人", c: "1 引かれる人", d: "片づいた(0)" },
  input: () => [[4, 3, 3, 2, 2, 2]],
  main: isGraphic,
  check: (out: bool) => out === true,
};

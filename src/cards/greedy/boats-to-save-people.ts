import { $, Bars, perms, range, sortAsc, type Card, type int } from "../kit.ts";

function boats(w: int[], cap: int): int {
  sortAsc(w);
  let i = 0, j = w.length - 1, count = 0;
  $("体重の軽い順に並べた。", Bars("体重", w), { ボート: 0 });
  while (i <= j) {
    const two = i < j && w[i] + w[j] <= cap;
    count++;
    $(two ? `${w[i]} + ${w[j]} は ${cap} 以下なので、2 人で乗る。` : `${w[j]} の人は、${i < j ? "いちばん軽い人とも乗れないので、" : ""}1 人で乗る。`, Bars("体重", w, { c: two ? [i, j] : j, d: range(w.length).filter((k) => k < i || k > j) }), { ボート: count });
    if (two) i++;
    j--;
  }
  return count;
}

export const card: Card = {
  id: "boats-to-save-people",
  name: "救命ボートの問題",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n log n)",
  summary: "1 そうに 2 人まで、重さの上限つきで乗るとき、ボートの数を最小にする。",
  about: [
    "いちばん重い人は、誰と乗るかがいちばん難しい。いちばん軽い人とも乗れないなら、1 人で乗るしかない。乗れるなら、軽い人を付けておいて損はない。両端から決めていく貪欲法。",
  ],
  steps: [
    "体重を小さい順に並べる",
    "いちばん重い人と、いちばん軽い人が一緒に乗れるかを見る",
    "乗れれば 2 人、だめなら重い人だけを乗せる",
  ],
  traits: [
    "計算量: 並べ替えの O(n log n)。決めるのは O(n)",
    "正しい理由: 重い人の相手を軽い人に替えても、上限を超えない",
    "3 人以上乗れると: 急に難しくなる(ビンパッキング問題)",
  ],
  legend: { c: "いま乗る人", d: "もう乗った人" },
  input: () => [[50, 82, 35, 61, 48, 75, 30], 100],
  main: boats,
  check: (out: int, w: int[], cap: int) => out === Math.min(...perms(w).map((p) => { let n = 0; for (let i = 0; i < 7; n++) i += i < 6 && p[i] + p[i + 1] <= cap ? 2 : 1; return n; })),
};

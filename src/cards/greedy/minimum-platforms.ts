import { $, Bars, Lanes, maxOf, sortAsc, type Card, type int, type Mark } from "../kit.ts";

function platforms(trains: int[][]): int {
  const come: int[] = [], go: int[] = [];
  for (const [a, b] of trains) {
    come.push(a);
    go.push(b);
  }
  sortAsc(come);
  sortAsc(go);
  let i = 0, j = 0, now = 0, best = 0;
  const $min = (t: number) => Math.floor(t / 100) * 60 + (t % 100) - 520;
  while (i < come.length) {
    let t = 0;
    if (come[i] <= go[j]) {
      t = come[i];
      now++;
      i++;
      if (now > best) best = now;
    } else {
      t = go[j];
      now--;
      j++;
    }
    const $in = come[i - 1] === t && (j === 0 || go[j - 1] !== t);
    $(`${Math.floor(t / 100)}:${String(t % 100).padStart(2, "0")} に 1 本が${$in ? "着く" : "出る"}。いま ${now} 本。`, Lanes("列車", trains.map(([a, b], k) => [`${k} 番`, [[$min(a), $min(b), "", a <= t && ($in ? t <= b : t < b) ? "p" : "i"]]] as [string, [number, number, string, Mark][]]), $min(t)), Bars("いまの本数と、最大", [now, best], { c: 0, d: 1 }));
  }
  return best;
}

export const card: Card = {
  id: "minimum-platforms",
  name: "ホームはいくつ要るか",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n log n)",
  summary: "着く時刻と出る時刻を別々に並べて混ぜ、同時に止まっている列車の数の最大を数える。",
  about: [
    "時刻表を作るとき、同時に何本の列車が止まるかで、要るホームの数が決まる。列車ごとに重なりを調べると 2 乗の手間になる。大事なのは「どの列車か」ではなく「いま何本いるか」だけなので、着く時刻と出る時刻をばらばらにして並べてよい。会議室の数を決める問題も同じ。",
  ],
  steps: [
    "着く時刻と、出る時刻を、別々に小さい順に並べる",
    "小さい方を 1 つ取る。着くなら +1、出るなら −1",
    "途中の最大が、要るホームの数",
  ],
  traits: [
    "同じ時刻なら: 着く方を先に数えると、入れ替えの余裕を見込める",
  ],
  legend: { c: "いま見ている時刻", p: "止まっている列車", d: "ここまでの最大" },
  input: () => [[[900, 910], [940, 1200], [950, 1120], [1100, 1130], [1500, 1900], [1800, 2000]]],
  main: platforms,
  check: (out: int, trains: int[][]) => out === maxOf(trains.map(([t]) => trains.filter(([a, b]) => a <= t && t <= b).length)),
};

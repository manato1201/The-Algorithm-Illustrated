import { $, Lanes, Table, fill, maxOf, range, sortBy, subsets, type Card, type int, type Mark } from "../kit.ts";

function mostCourses(list: int[][]): int {
  const order = range(list.length), taken: int[] = [];
  sortBy(order, (i) => list[i][1]);
  let day = 0;
  const $state = fill(list.length, 0), $see = (say: string, c: number, s: number) => { let t = 0; $(say, Table("講座(締め切り順)", order.map((i) => [list[i][0], list[i][1], ["", "取る", "捨てた"][$state[i]]]), { c: c >= 0 ? [0, 1, 2].map((k) => [c, k]) : [], s: s >= 0 ? [0, 1, 2].map((k) => [order.indexOf(s), k]) : [], d: c < 0 ? order.flatMap((i, r) => ($state[i] === 1 ? [[r, 2]] : [])) : [] }, undefined, ["日数", "締め切り", ""]), Lanes("予定", [["予定", order.filter((i) => $state[i] === 1).map((i) => { const a = t; t += list[i][0]; return [a, t, `${list[i][0]}`, c >= 0 && i === order[c] ? "c" : c < 0 ? "d" : "p"] as [number, number, string, Mark]; })]]), { 終わる日: day, 取った数: taken.length }); };
  for (let k = 0; k < order.length; k++) {
    const i = order[k];
    day += list[i][0];
    taken.push(i);
    const $a = $state.splice(i, 1, 1);
    $see(`${list[i][0]} 日の講座を取る。終わりは ${day} 日目。締め切りは ${list[i][1]} 日目${day > list[i][1] ? "なので、間に合わない" : ""}。`, k, -1);
    if (day > list[i][1]) {
      let long = 0;
      for (let q = 1; q < taken.length; q++) {
        if (list[taken[q]][0] > list[taken[long]][0]) long = q;
      }
      const drop = taken[long];
      day -= list[drop][0];
      taken.splice(long, 1);
      const $b = $state.splice(drop, 1, 2);
      $see(`いちばん長い ${list[drop][0]} 日の講座をあきらめる。終わりは ${day} 日目に戻る。`, k, drop);
    }
  }
  $see(`最も多くて ${taken.length} つ取れる。`, -1, -1);
  return taken.length;
}

export const card: Card = {
  id: "course-schedule-by-deadline",
  name: "締め切りのある講座を多く取る",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n log n)",
  summary: "締め切りの早い順に講座を入れ、間に合わなくなったら、いちばん長い講座を 1 つあきらめる。",
  about: [
    "「締め切りの早い順」だけでも「短い順」だけでも、最も多くは取れない。1968 年、ムーアは、締め切り順に入れながら、はみ出したら最も長い物を捨てるという簡単な直し方で、必ず最も多くなることを示した。一度取った物を後悔して捨てる「後悔つきの貪欲法」の代表。",
  ],
  steps: [
    "締め切りの早い順に並べる",
    "講座を取り、かかる日数を足す",
    "締め切りを過ぎたら、いちばん長い講座を捨てる",
    "残った数が答え",
  ],
  traits: [
    "捨ててよい理由: 数は変わらず、使う日数だけが減る",
  ],
  legend: { c: "いま取った講座", p: "取っている講座", s: "捨てた講座", d: "答え" },
  input: () => [[[100, 200], [200, 1300], [1000, 1250], [900, 1100], [150, 700], [300, 900], [250, 1000]]],
  main: mostCourses,
  check: (out: int, list: int[][]) => out === maxOf(subsets(sortBy([...list], (c) => c[1])).filter((s) => { let t = 0; return s.every((c) => (t += c[0]) <= c[1]); }).map((s) => s.length)),
};

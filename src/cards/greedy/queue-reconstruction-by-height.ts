import { $, Cells, range, sortBy, type Card, type int } from "../kit.ts";

function rebuildQueue(people: int[][]): int[][] {
  sortBy(people, (x) => -x[0] * 100 + x[1]);
  const line: int[][] = [];
  const $s = (x: number[]) => `${x[0]}・${x[1]}`;
  $("身長の高い順に並べた。数字は「身長・前にいる高い人の数」。", Cells("入れる順番", people.map($s)), Cells("列", []));
  for (const p of people) {
    line.push(p);
    for (let i = line.length - 1; i > p[1]; i--) [line[i - 1], line[i]] = [line[i], line[i - 1]];
    $(`身長 ${p[0]} の人は、前から ${p[1]} 番の場所に入る。`, Cells("入れる順番", people.map($s), { c: line.length - 1, d: range(line.length - 1) }), Cells("列", line.map($s), { s: p[1] }));
  }
  return line;
}

export const card: Card = {
  id: "queue-reconstruction-by-height",
  name: "身長と人数から列を戻す",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n²)",
  summary: "「身長」と「自分以上に高い人が前に何人いるか」から、もとの列を並べ直す。",
  about: [
    "背の低い人は、高い人から見ると居ないのと同じ。だから高い人から順に置いていけば、後から低い人を割り込ませても、前に決めた条件は崩れない。決める順番を選ぶだけで、難しそうな問題が割り込みだけになる。",
  ],
  steps: [
    "身長の高い順(同じなら人数の少ない順)に並べる",
    "1 人ずつ、「前にいる人数」と同じ場所に割り込む",
    "全員入れば、もとの列になる",
  ],
  traits: [
    "計算量: 割り込みに O(n) かかるので O(n²)",
    "正しい理由: 後から入る人は低いので、人数に影響しない",
  ],
  legend: { s: "割り込んだ人", c: "次に入れる人" },
  input: () => [[[7, 0], [4, 4], [7, 1], [5, 0], [6, 1], [5, 2]]],
  main: rebuildQueue,
  check: (out: int[][]) => out.every(([h, k], i) => out.slice(0, i).filter((x) => x[0] >= h).length === k),
};

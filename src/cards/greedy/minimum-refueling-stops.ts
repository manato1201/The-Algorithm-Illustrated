import { $, Bars, Plane, minOf, range, subsets, type Card, type int, type Pt } from "../kit.ts";

function refuel(goal: int, start: int, stops: int[][]): int {
  const heap: int[] = [], used: int[] = [];
  let far = start, i = 0, out = 0;
  const $see = (say: string, at: number) => $(say, Plane("道(横は距離、縦は入る量)", { box: [0, -8, goal, 70], line: { i: [[[0, 0], [goal, 0]]], s: [[[0, -4], [Math.min(goal, far), -4]]] }, seg: { i: stops.map((s) => [s[0], 0, s[0], s[1]]) }, pt: { i: stops.filter((_, k) => !heap.includes(k) && !used.includes(k)) as Pt[], p: heap.map((k) => stops[k] as Pt), d: used.map((k) => stops[k] as Pt), c: [[at, 0]] } }), Bars("通り過ぎた給油所の量", heap.length ? heap.map((k) => stops[k][1]) : [0], { p: heap.length ? range(heap.length) : [] }), { 行ける所: far, 給油の回数: out });
  $see(`燃料は ${start} だけ。ゴールは ${goal}。`, 0);
  while (far < goal) {
    while (i < stops.length && stops[i][0] <= far) {
      heap.push(i);
      i++;
    }
    $see(`${far} まで行ける。途中の給油所を、後で使えるように覚えておく。`, far);
    if (heap.length === 0) return -1;
    let top = 0;
    for (let k = 1; k < heap.length; k++) {
      if (stops[heap[k]][1] > stops[heap[top]][1]) top = k;
    }
    const s = heap[top];
    heap.splice(top, 1);
    used.push(s);
    far += stops[s][1];
    out++;
    $see(`燃料が切れる。${stops[s][0]} の所で ${stops[s][1]} 入れておいたことにする。`, Math.min(goal, far - stops[s][1]));
  }
  return out;
}

export const card: Card = {
  id: "minimum-refueling-stops",
  name: "給油の回数を減らす",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n log n)",
  summary: "通り過ぎた給油所を覚えておき、燃料が切れたときに「あそこで入れておけばよかった」と、いちばん多く入る所を選ぶ。",
  about: [
    "先を見て、どこで入れるべきかを決めるのは難しい。だが「入れるかどうかは、困ったときに決める」と考えると簡単になる。通り過ぎた所の量を山に積んでおき、足りなくなったら多い順に取り出す。決めるのを後回しにする、貪欲法の大切なこつ。",
  ],
  steps: [
    "いまの燃料で行ける所まで進む",
    "通った給油所の量を、山に入れる",
    "届かなければ、山からいちばん多い量を取り出す(1 回と数える)",
    "山が空なら、たどり着けない",
  ],
  traits: [
    "こつ: 決定を後回しにすると、正しい選び方がはっきりする",
  ],
  legend: { c: "いまの場所", p: "後から使える給油所", d: "使った給油所", s: "行ける限り" },
  input: () => [100, 10, [[10, 60], [20, 30], [30, 30], [45, 20], [60, 40], [80, 15]]],
  main: refuel,
  check: (out: int, goal: int, start: int, stops: int[][]) => out === minOf(subsets(range(6)).filter((s) => { let far = start; for (const i of s) { if (stops[i][0] > far) return false; far += stops[i][1]; } return far >= goal; }).map((s) => s.length)),
};

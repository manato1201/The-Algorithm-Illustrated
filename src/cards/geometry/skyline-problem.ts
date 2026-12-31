import { $, Plane, eq, sortAsc, type Card, type int } from "../kit.ts";

function skyline(b: int[][]): int[][] {
  const xs: int[] = [], out: int[][] = [];
  for (const q of b) {
    xs.push(q[0]);
    xs.push(q[1]);
  }
  sortAsc(xs);
  let high = 0;
  const $r = (q: number[]) => [[q[0], 0], [q[0], q[2]], [q[1], q[2]], [q[1], 0]], $path = () => { const p: number[][] = []; let h = 0; for (const [x, y] of out) { p.push([x, h], [x, y]); h = y; } return p; };
  for (const x of xs) {
    let top = 0;
    for (const q of b) {
      if (q[0] <= x && x < q[1]) top = Math.max(top, q[2]);
    }
    const turn = top !== high;
    if (turn) {
      out.push([x, top]);
      high = top;
    }
    $(turn ? `x = ${x} で、いちばん高い高さが ${top} に変わった。` : `x = ${x} では、いちばん高い高さは変わらない。`, Plane("建物と輪郭", { box: [0, 0, 19, 9], poly: { i: b.filter((q) => !(q[0] <= x && x < q[1])).map($r), p: b.filter((q) => q[0] <= x && x < q[1]).map($r) }, line: { d: [$path()] }, seg: { c: [[x, 0, x, 9]] } }), { 高さ: top });
  }
  return out;
}

export const card: Card = {
  id: "skyline-problem",
  name: "街の輪郭線",
  category: "計算幾何",
  sub: "分割統治・走査",
  cost: "O(n log n)",
  summary: "重なり合う長方形の建物を遠くから見たときの、上側の輪郭を求める。",
  about: [
    "建物の左端で高さが上がり、右端で下がる。左から線を動かしていき、「いま線の上にある建物でいちばん高いもの」が変わる場所だけを記録すればよい。走査線の考えを学ぶ、よく知られた例題。",
  ],
  steps: [
    "建物の左端と右端を、x の順に並べる",
    "左端で建物を加え、右端で取り除く",
    "いちばん高い高さが変わったら、輪郭の角を記録する",
  ],
  traits: [
    "計算量: 優先度付きキューで O(n log n)",
    "別の解き方: 半分ずつの輪郭を合わせる分割統治",
  ],
  legend: { c: "走査線", p: "いま上にある建物", d: "輪郭" },
  input: () => [[[1, 6, 5], [3, 9, 8], [5, 12, 4], [11, 15, 7], [14, 18, 3]]],
  main: skyline,
  check: (out: int[][]) => eq(out, [[1, 5], [3, 8], [9, 4], [11, 7], [15, 3], [18, 0]]),
};

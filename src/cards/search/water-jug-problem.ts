import { $, Graph, Table, fill, range, type Card, type int } from "../kit.ts";

function waterJug(big: int, small: int, goal: int): int[][] {
  const wide = small + 1, from = fill((big + 1) * wide, -1);
  const queue: int[] = [0];
  from[0] = 0;
  const $pt = (s: number) => [Math.floor(s / wide), s % wide], $all = range(from.length).map($pt), $names = $all.map((q) => `${q[0]},${q[1]}`), $xy = $all.map(([a, b]) => [a / big, 1 - b / small] as [number, number]);
  const $links = () => range(from.length).filter((s) => s > 0 && from[s] >= 0).map((s) => [from[s], s]), $done: int[] = [];
  let end = -1;
  while (queue.length > 0 && end < 0) {
    const s = queue.shift()!;
    const a = Math.floor(s / wide), b = s % wide;
    const ab = Math.min(a, small - b), ba = Math.min(b, big - a);
    const moves = [[big, b], [a, small], [0, b], [a, 0], [a - ab, b + ab], [a + ba, b - ba]];
    for (const [x, y] of moves) {
      const t = x * wide + y;
      if (from[t] < 0) {
        from[t] = s;
        queue.push(t);
      }
    }
    if (a === goal || b === goal) end = s;
    $done.push(s);
    $(`大に ${a} L、小に ${b} L。${end >= 0 ? "目標の量になった" : "ここから 1 回の操作でできる、新しい状態を待ち列へ"}。`, Graph("状態(大, 小)", from.length, $links(), { d: $done, p: queue, c: s }, undefined, { names: $names, xy: $xy, dir: true }));
  }
  const path: int[][] = [];
  let at = end;
  while (at !== 0) {
    path.push([Math.floor(at / wide), at % wide]);
    at = from[at];
  }
  path.push([0, 0]);
  path.reverse();
  $(`来た道を逆にたどると、${path.length - 1} 回の操作になる。`, Graph("状態(大, 小)", from.length, $links(), { s: path.map((q) => q[0] * wide + q[1]) }, { s: $links().map((e, i) => (path.some((q) => q[0] * wide + q[1] === e[1]) ? i : -1)) }, { names: $names, xy: $xy, dir: true }), Table("手順", [path.map((q) => q[0]), path.map((q) => q[1])], undefined, ["大", "小"], range(path.length)));
  return path;
}

export const card: Card = {
  id: "water-jug-problem",
  name: "水差し問題(状態空間の探索)",
  category: "探索",
  sub: "グラフ・経路探索",
  cost: "O(A × B)",
  summary: "「水の量の組」を点、1 回の操作を辺と見て、幅優先探索で最短の手順を求める。",
  about: [
    "5 L と 3 L の容器で、ちょうど 4 L を量る昔からの問題。地図もグラフもないように見えるが、「いまの状態」を点、「できる操作」を辺と思えば、最短路の問題になる。パズルや作業手順の探索は、ほとんどこの形で解ける。",
  ],
  steps: [
    "状態を(大の量, 小の量)とし、(0, 0) から始める",
    "満たす・空にする・移す、の 6 通りの操作で次の状態を作る",
    "初めての状態だけをキューに入れ、どこから来たかを覚える",
    "目標の量になったら、来た道を逆にたどる",
  ],
  traits: [
    "計算量: 状態は (A+1)(B+1) 個まで",
    "解ける条件: 目標の量が、2 つの容量の最大公約数の倍数であること",
    "考え方: グラフを先に作らず、必要な所だけをその場で作る",
  ],
  legend: { c: "いまの状態", d: "調べた状態", p: "待っている状態", s: "答えの道" },
  input: () => [5, 3, 4],
  main: waterJug,
  check: (out: int[][], _big: int, _small: int, goal: int) => out[0][0] === 0 && out[0][1] === 0 && out[out.length - 1].includes(goal) && out.length === 7,
};

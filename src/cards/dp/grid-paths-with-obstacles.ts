import { $, Table, grid, type Card, type int } from "../kit.ts";

function gridPaths(wall: int[][]): int {
  const h = wall.length, w = wall[0].length, ways = grid(h, w, 0);
  const $wall = wall.flatMap((r, y) => r.flatMap((v, x) => (v ? [[y, x]] : [])));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (wall[y][x] === 1) continue;
      if (y === 0 && x === 0) ways[y][x] = 1;
      if (y > 0) ways[y][x] += ways[y - 1][x];
      if (x > 0) ways[y][x] += ways[y][x - 1];
      $(y + x === 0 ? "出発のマスは 1 通り。" : `上 ${y > 0 ? ways[y - 1][x] : 0} + 左 ${x > 0 ? ways[y][x - 1] : 0} = ${ways[y][x]} 通り。`, Table("そこまでの道の数", ways, { c: [[y, x]], p: [[y - 1, x], [y, x - 1]].filter(([a, b]) => a >= 0 && b >= 0 && !wall[a][b]), s: $wall }));
    }
  }
  $(`角まで行く道は ${ways[h - 1][w - 1]} 通り。`, Table("そこまでの道の数", ways, { d: [[h - 1, w - 1]], s: $wall }));
  return ways[h - 1][w - 1];
}

export const card: Card = {
  id: "grid-paths-with-obstacles",
  name: "障害物のあるマス目の道の数",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(行 × 列)",
  summary: "右か下へだけ進むとき、通れないマスをよけて角から角まで行く道が何通りあるかを、上と左の数を足すだけで求める。",
  about: [
    "マス目の道順を 1 本ずつ書き出すと、10 × 10 でも何万本にもなる。だが「このマスへ来るには、上か左から来るしかない」と気づけば、足し算 1 回で済む。障害物がなければ組み合わせの式 1 つで出るが、よける所があると、この数え方が強い。",
  ],
  steps: [
    "出発のマスを 1 通りとする",
    "通れないマスは 0 通り",
    "ほかのマスは、上の数 + 左の数",
  ],
  traits: [
    "省メモリー: 1 行分だけ覚えればよい",
    "広げると: 斜めの移動や、通るときの費用にも同じ形で使える",
  ],
  legend: { c: "いま数えたマス", p: "上と左", s: "通れないマス", d: "ゴール" },
  input: () => [[[0, 0, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 0, 1], [1, 0, 0, 0, 0]]],
  main: gridPaths,
  check: (out: int) => out === 10,
};

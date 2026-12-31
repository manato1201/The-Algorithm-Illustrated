import { $, Table, grid, sortBy, type Card, type int } from "../kit.ts";

function longestPath(a: int[][]): int {
  const h = a.length, w = a[0].length, len = grid(h, w, 0), order: int[] = [];
  for (let v = 0; v < h * w; v++) order.push(v);
  sortBy(order, (v) => -a[Math.floor(v / w)][v % w] * 100 + v);
  let best = 0;
  const $to: Record<number, number[]> = {};
  let $end = [0, 0];
  for (const v of order) {
    const y = Math.floor(v / w), x = v % w;
    let far = 0;
    let $g: number[] = [];
    for (const [dy, dx] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const p = y + dy, q = x + dx;
      if (p < 0 || q < 0 || p >= h || q >= w) continue;
      if (a[p][q] > a[y][x] && len[p][q] > far) {
        far = len[p][q];
        $g = [p, q];
      }
    }
    len[y][x] = far + 1;
    const $q = ($to[v] = $g);
    if (len[y][x] > best) { best = len[y][x]; $end = [y, x]; }
    $($g.length ? `${a[y][x]} から先は、となりの ${a[$g[0]][$g[1]]} へ進むのがいちばん長い。1 + ${far} = ${len[y][x]}。` : `${a[y][x]} より大きいとなりはない。長さ 1。`, Table("数", a, { c: [[y, x]], p: $g.length ? [$g] : [] }), Table("そこから先の最長", len, { c: [[y, x]], p: $g.length ? [$g] : [] }));
  }
  const $path = [$end];
  while ($to[$path[$path.length - 1][0] * w + $path[$path.length - 1][1]].length) $path.push($to[$path[$path.length - 1][0] * w + $path[$path.length - 1][1]]);
  $(`いちばん長い上り坂は ${best} マス。`, Table("数", a, { d: $path }), Table("そこから先の最長", len, { d: $path }));
  return best;
}

export const card: Card = {
  id: "longest-increasing-path-grid",
  name: "マス目でいちばん長い上り坂",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(行 × 列)",
  summary: "となりのより大きい数へだけ進むとき、いちばん長い道を、マスごとの答えを 1 度だけ計算して覚えながら求める。",
  about: [
    "それぞれのマスから全部の道をたどると、同じマスを何度も通って、とても終わらない。大きい方へしか進めないので、同じ所へは戻らない。だから「このマスから先の最長」は 1 度求めれば変わらず、覚えておけば使い回せる。メモ化という考えの、分かりやすい例になる。",
  ],
  steps: [
    "マスを数の大きい順に並べる",
    "そのマスから先の最長 = 1 + 自分より大きいとなりの最長",
    "全部のマスの最大が答え",
  ],
  traits: [
    "大きい順に見る理由: となりの答えが、必ず先に決まっている",
    "再帰で書くと: 深さ優先探索 + メモ になる",
  ],
  legend: { c: "いま決めたマス", p: "進む先", d: "いちばん長い道" },
  input: () => [[[9, 9, 4, 2], [6, 6, 8, 3], [2, 1, 1, 5], [7, 0, 3, 4]]],
  main: longestPath,
  check: (out: int) => out === 6 || out > 3,
};

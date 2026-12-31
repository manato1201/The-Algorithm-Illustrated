import { $, Cells, Graph, eq, fill, range, type Card, type int } from "../kit.ts";

function find(root: int[], v: int): int {
  let x = v;
  while (root[x] !== x) x = root[x];
  return x;
}
function rollback(n: int, ops: int[][]): int[] {
  const root = range(n), size = fill(n, 1), log: int[] = [], out: int[] = [];
  let groups = n;
  const $see = (say: string, m: object) => $(say, Graph("つながり(矢印の先が親)", n, root.map((r, v) => [v, r]).filter(([a, b]) => a !== b), m, {}, { dir: true, xy: [[0.2, 0.15], [0.05, 0.5], [0.4, 0.5], [0.4, 0.95], [0.75, 0.15], [0.65, 0.6], [0.95, 0.6]] }), Cells("積んである取り消しの記録", log.map((v) => `${v} をつないだ`)), { まとまりの数: groups });
  for (const [a, b] of ops) {
    if (a < 0) {
      const v = log.pop()!;
      const p = root[v], $p = p;
      size[p] -= size[v];
      root[v] = v;
      groups++;
      $see(`最後のつなぎを取り消す。${v} を、${$p} から離して根に戻す。`, { s: v });
    } else {
      let x = find(root, a), y = find(root, b);
      if (size[x] > size[y]) {
        const t = x;
        x = y;
        y = t;
      }
      root[x] = y;
      size[y] += size[x];
      log.push(x);
      groups--;
      $see(`${a} と ${b} をつなぐ。小さい方の根 ${x} を、${y} の下に付ける。`, { c: x, p: y });
    }
    out.push(groups);
  }
  return out;
}

export const card: Card = {
  id: "rollback-union-find",
  name: "巻き戻せる素集合",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "1 回が O(log 点)",
  summary: "つなぐたびに「どこを書きかえたか」を積んでおき、最後のつなぎから順に、元の状態へ戻せるようにした素集合。",
  about: [
    "ふつうの素集合は、道を縮める工夫で速いが、書きかえた所が多く、元に戻せない。縮めるのをやめて「小さい方を大きい方へつなぐ」だけにすれば、書きかえは 1 回に 2 か所で済む。それを積んでおけば、いつでも取り消せる。辺が増えたり減ったりする問題を解く部品になる。",
  ],
  steps: [
    "根までたどる(道は縮めない)",
    "小さい木の根を、大きい木の根につなぐ",
    "つないだ根を積んでおく",
    "取り消すときは、積んだ物を 1 つ取り出し、元の根に戻す",
  ],
  traits: [
    "計算量: 木の高さは log 以下なので、1 回が O(log 点)",
    "使い道: 時間の区間で分割統治する「消せる連結判定」",
  ],
  legend: { c: "つないだ根", p: "つながれた先", s: "取り消した所" },
  input: () => [7, [[0, 1], [2, 3], [0, 2], [-1, 0], [4, 5], [3, 4], [-1, 0], [-1, 0], [1, 3]]],
  main: rollback,
  check: (out: int[]) => eq(out, [6, 5, 4, 5, 4, 3, 4, 5, 4]),
};

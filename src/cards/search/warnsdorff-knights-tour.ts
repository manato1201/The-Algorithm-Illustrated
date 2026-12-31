import { $, INF, Table, eq, grid, range, sorted, type Card, type int } from "../kit.ts";

const JR: int[] = [-2, -1, 1, 2, 2, 1, -1, -2], JC: int[] = [1, 2, 2, 1, -1, -2, -2, -1];
function exits(b: int[][], r: int, c: int): int[][] {
  const out: int[][] = [];
  for (let k = 0; k < 8; k++) {
    const y = r + JR[k], x = c + JC[k];
    if (y >= 0 && y < b.length && x >= 0 && x < b.length && b[y][x] < 0) out.push([y, x]);
  }
  return out;
}
function knightsTour(size: int): int[][] {
  const b = grid(size, size, -1);
  let r = 0, c = 0;
  b[0][0] = 0;
  for (let step = 1; step < size * size; step++) {
    const next = exits(b, r, c);
    let best = -1, fewest = INF;
    for (let i = 0; i < next.length; i++) {
      const ways = exits(b, next[i][0], next[i][1]).length;
      if (ways < fewest) {
        fewest = ways;
        best = i;
      }
    }
    $(`行ける先は ${next.length} か所。その先が最も少ない(${fewest})マスへ進む。`, Table("盤(何手目に通ったか)", b.map((v) => v.map((q) => (q < 0 ? "" : q))), { d: b.flatMap((v, i) => v.map((q, j) => [i, j, q])).filter((q) => q[2] >= 0), p: next, c: [[r, c]] }));
    r = next[best][0];
    c = next[best][1];
    b[r][c] = step;
  }
  $("全部のマスを 1 回ずつ通った。", Table("盤(何手目に通ったか)", b, { d: b.flatMap((v, i) => v.map((_, j) => [i, j])) }));
  return b;
}

export const card: Card = {
  id: "warnsdorff-knights-tour",
  name: "ワーンスドルフの規則",
  category: "探索",
  sub: "グラフ・経路探索",
  cost: "およそ O(マスの数)",
  summary: "ナイトの巡歴を、「次に行ける先が最も少ないマスへ進む」規則で解く。",
  about: [
    "ナイトの動きで全部のマスを 1 回ずつ回るパズル。しらみつぶしでは、8×8 でも終わらない。1823 年に出されたこの規則は、行きにくいマスから先に片づけるという欲張りな方法で、後戻りなしにほとんど成功する。",
  ],
  steps: [
    "いまのマスから、行けるマスをすべて挙げる",
    "それぞれについて、そこからさらに行ける数を数える",
    "その数が最も少ないマスへ進む",
  ],
  traits: [
    "計算量: 1 手ごとに一定の手間なので、マスの数に比例",
    "確実か: 盤が大きいと失敗することがある。同点の選び方で変わる",
    "考え方: 「選べる手が少ない所から決める」は、制約を解くときの定石",
  ],
  legend: { c: "いまの位置", p: "行ける先", d: "通ったマス" },
  input: () => [5],
  main: knightsTour,
  check: (out: int[][], size: int) => eq(sorted(out.flat()), range(size * size)),
};

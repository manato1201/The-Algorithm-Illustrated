import { $, Table, chars, grid, str, type Card, type int, type ch } from "../kit.ts";

function mineSolver(rows: str[], start: int[]): int {
  const h = rows.length, map: ch[][] = [];
  for (const r of rows) map.push(chars(r));
  const w = map[0].length;
  // -1 = まだ、-2 = 地雷、0 以上 = 開けたマスの数字
  const see = grid(h, w, -1), open = [start[0] * w + start[1]];
  let known = 0;
  const $show = () => see.map((r) => r.map((v) => (v === -1 ? "?" : v === -2 ? "地" : v === 0 ? "" : v)));
  while (true) {
    const $new: number[][] = [];
    while (open.length > 0) {
      const v = open.pop()!;
      const y = Math.floor(v / w), x = v % w;
      if (see[y][x] !== -1) continue;
      let c = 0;
      for (let a = Math.max(0, y - 1); a < Math.min(h, y + 2); a++) {
        for (let b = Math.max(0, x - 1); b < Math.min(w, x + 2); b++) {
          if (map[a][b] === '*') c++;
        }
      }
      see[y][x] = c;
      known++;
      $new.push([y, x]);
    }
    if ($new.length) $(`安全なマスを開けた。${$new.length} マスの数字が分かった。`, Table("盤面", $show(), { d: $new }), { 決まったマス: known });
    let done = true;
    for (let y = 0; y < h && done; y++) {
      for (let x = 0; x < w && done; x++) {
        if (see[y][x] < 0) continue;
        let mine = 0;
        const rest: int[] = [];
        for (let a = Math.max(0, y - 1); a < Math.min(h, y + 2); a++) {
          for (let b = Math.max(0, x - 1); b < Math.min(w, x + 2); b++) {
            if (see[a][b] === -2) mine++;
            if (see[a][b] === -1) rest.push(a * w + b);
          }
        }
        if (rest.length === 0) continue;
        if (mine === see[y][x]) {
          for (const v of rest) open.push(v);
          done = false;
          $(`${see[y][x]} のとなりの地雷は、もう全部見つかっている。残りの ${rest.length} マスは安全。`, Table("盤面", $show(), { c: [[y, x]], d: rest.map((v) => [Math.floor(v / w), v % w]) }), { 決まったマス: known });
        } else if (see[y][x] - mine === rest.length) {
          for (const v of rest) see[Math.floor(v / w)][v % w] = -2;
          known += rest.length;
          done = false;
          $(`${see[y][x]} のまわりの、まだのマスは ${rest.length} つ。全部が地雷と決まる。`, Table("盤面", $show(), { c: [[y, x]], s: rest.map((v) => [Math.floor(v / w), v % w]) }), { 決まったマス: known });
        }
      }
    }
    if (done) break;
  }
  return known;
}

export const card: Card = {
  id: "minesweeper-constraint-solver",
  name: "マインスイーパーの論理推理",
  category: "ゲーム",
  sub: "ゲームAI・意思決定",
  cost: "1 回が O(マスの数)",
  summary: "数字と「まだ開けていないとなりのマスの数」を比べ、必ず地雷・必ず安全と言えるマスを決めていく。",
  about: [
    "地雷の場所を当てる遊びは、広く一般の形では「解けるかを決めるのがとても難しい問題」だと 2000 年に証明された。しかし、数字 1 つだけを見る単純な決まりを、変わらなくなるまでくり返すだけでも、多くの場面を解ける。決まりを何度も当てはめて答えを広げる考え方の、分かりやすい例。",
  ],
  steps: [
    "数字 − 見つけた地雷 = 残りの未確定の数 なら、全部が地雷",
    "数字 = 見つけた地雷の数 なら、残りは全部安全",
    "安全なマスを開け、変わらなくなるまでくり返す",
  ],
  traits: [
    "弱点: 数字 2 つを組み合わせて分かる形は、解けない",
    "発展: 2 つの数字の差を取る、地雷の確率を計算する",
  ],
  legend: { c: "使った数字", s: "地雷と決まった", d: "安全と決まった" },
  input: () => [["..*...", "...*..", "..**..", "......", "*.....", ".*...."], [0, 5]],
  main: mineSolver,
  check: (out: int) => out === 36,
};

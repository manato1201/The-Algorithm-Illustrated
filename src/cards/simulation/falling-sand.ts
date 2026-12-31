import { $, Table, grid, range, type Card, type int } from "../kit.ts";

function fallingSand(w: int, h: int, steps: int): int {
  const g = grid(h, w, 0);
  for (let x = 3; x < 6; x++) g[6][x] = 2;
  let total = 0;
  for (let t = 0; t < steps; t++) {
    const $move = new Set<string>();
    for (let y = h - 2; y >= 0; y--) {
      for (let x = 0; x < w; x++) {
        if (g[y][x] !== 1) continue;
        const side = t % 2 === 0 ? 1 : -1;
        for (const dx of [0, side, -side]) {
          if (x + dx < 0 || x + dx >= w || g[y + 1][x + dx] !== 0) continue;
          g[y][x] = 0;
          g[y + 1][x + dx] = 1;
          $move.add(`${y + 1},${x + dx}`);
          break;
        }
      }
    }
    if (g[0][5] === 0) {
      g[0][5] = 1;
      total++;
    }
    const $at = (k: number) => range(w * h).map((i) => [Math.floor(i / w), i % w]).filter(([y, x]) => g[y][x] === k);
    if (t % 3 === 2 || t < 4) $(`${t + 1} 歩目。${$move.size} 粒が落ちた。${$at(1).length - $move.size > 4 ? "ふさがった粒は、斜め下へこぼれて山になる。" : ""}`, Table("砂の箱", g.map((r) => r.map(() => "")), { s: $at(2), c: $at(1).filter(([y, x]) => $move.has(`${y},${x}`)), d: $at(1).filter(([y, x]) => !$move.has(`${y},${x}`)) }), { 砂の粒: total });
  }
  return total;
}

export const card: Card = {
  id: "falling-sand",
  name: "落ちる砂",
  category: "シミュレーション・群知能",
  sub: "セルオートマトン",
  cost: "1 歩が O(マスの数)",
  summary: "「下が空なら落ちる、だめなら斜め下」という決まりだけで、砂が積もって山になる。",
  about: [
    "1998 年ごろ、画面に砂や水を落として遊ぶ小さなゲームが広まった。物の動きの式は何も解いていないのに、砂は山になり、水は平らに広がる。物の種類ごとに短い決まりを足すだけで遊びが増えるので、世界を全部この仕組みで作ったゲームも生まれている。",
  ],
  steps: [
    "下の行から順に、マスを見る",
    "下が空なら 1 マス落ちる",
    "ふさがっていれば、空いている斜め下へ落ちる",
  ],
  traits: [
    "水にするには: 斜めもだめなら横へ動かす",
    "下から見る理由: 上から見ると、1 歩で何マスも落ちる",
  ],
  legend: { c: "落ちている砂", d: "止まった砂", s: "壁" },
  input: () => [13, 11, 44],
  main: fallingSand,
  check: (out: int) => out === 44,
};

import { $, Table, chars, eq, str, type Card, type int, type ch } from "../kit.ts";

function fillDeadEnds(m: str[]): int[][] {
  const g: ch[][] = [];
  for (const line of m) g.push(chars(line));
  let changed = true;
  const $see = () => g.map((v) => v.map((q) => (q === "#" ? "壁" : q === "x" ? "×" : q === "." ? "" : q)));
  $("空いている隣が 1 つだけのマスを探す。", Table("迷路", $see(), { p: [[1, 1], [7, 7]] }));
  while (changed) {
    changed = false;
    const dead: int[][] = [];
    for (let r = 1; r < g.length - 1; r++) {
      for (let c = 1; c < g[0].length - 1; c++) {
        if (g[r][c] !== '.') continue;
        let ways = 0;
        for (const [y, x] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
          if (g[y][x] !== '#' && g[y][x] !== 'x') ways++;
        }
        if (ways <= 1) dead.push([r, c]);
      }
    }
    for (const [r, c] of dead) {
      g[r][c] = 'x';
      changed = true;
    }
    if (dead.length > 0) $(`行き止まり ${dead.length} マスを、同時に埋めた。`, Table("迷路", $see(), { s: dead, p: [[1, 1], [7, 7]] }));
  }
  const path: int[][] = [];
  for (let r = 0; r < g.length; r++) {
    for (let c = 0; c < g[0].length; c++) {
      if (g[r][c] !== '#' && g[r][c] !== 'x') path.push([r, c]);
    }
  }
  $(`残った ${path.length} マスが、入口から出口までの道。`, Table("迷路", $see(), { d: path }));
  return path;
}

export const card: Card = {
  id: "dead-end-filling",
  name: "行き止まり埋め",
  category: "探索",
  sub: "グラフ・経路探索",
  cost: "O(マスの数)",
  summary: "行き止まりを次々に埋めていくと、最後に出口までの道だけが残る。",
  about: [
    "紙の迷路を手で解くとき、行き止まりを塗りつぶしていく方法。探索のように歩き回らず、全体を見て「道になりえない所」を消していく。どのマスから始めても結果は同じなので、並べて一度に処理できる。",
  ],
  steps: [
    "空いている隣が 1 つしかないマス(行き止まり)を探す",
    "入口と出口でなければ、壁にする",
    "埋めたことで新しく行き止まりになった隣も、続けて埋める",
    "残ったマスが答えの道",
  ],
  traits: [
    "計算量: どのマスも 1 回しか埋めないので O(マスの数)",
    "条件: 輪のある迷路では、輪がすべて残る",
    "関係: グラフから次数 1 の点を取り続ける処理と同じ",
  ],
  legend: { s: "いま埋めたマス", d: "残った道", p: "入口と出口" },
  input: () => [["#########", "#S..#...#", "###.#.#.#", "#...#.#.#", "#.###.#.#", "#.....#.#", "#.###.#.#", "#...#.#E#", "#########"]],
  main: fillDeadEnds,
  check: (out: int[][]) => eq(out[0], [1, 1]) && out.every(([r, c]) => out.filter(([y, x]) => Math.abs(y - r) + Math.abs(x - c) === 1).length === ((r === 1 && c === 1) || (r === 7 && c === 7) ? 1 : 2)),
};

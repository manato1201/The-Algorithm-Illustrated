import { $, Table, eq, str, type Card, type int } from "../kit.ts";

const ROW: int[] = [-1, 0, 1, 0], COL: int[] = [0, 1, 0, -1];
function rightHand(m: str[]): int[][] {
  let r = 1, c = 1, dir = 1;
  const path: int[][] = [[r, c]];
  const $see = () => m.map((v, i) => [...v].map((q, j) => (i === r && j === c ? "↑→↓←"[dir] : q === "#" ? "壁" : q === "E" ? "出" : "")));
  while (m[r][c] !== 'E') {
    // 右・前・左・後ろの順に試す
    for (const turn of [1, 0, 3, 2]) {
      const d = (dir + turn) % 4;
      if (m[r + ROW[d]][c + COL[d]] !== '#') {
        dir = d;
        break;
      }
    }
    r += ROW[dir];
    c += COL[dir];
    path.push([r, c]);
    $(`${["上", "右", "下", "左"][dir]}へ 1 歩。`, Table("迷路", $see(), { d: path, p: [[5, 7]], c: [[r, c]] }), { 歩数: path.length - 1 });
  }
  return path;
}

export const card: Card = {
  id: "wall-follower-maze",
  name: "右手法(壁づたい)",
  category: "探索",
  sub: "グラフ・経路探索",
  cost: "O(壁の長さ)",
  summary: "壁に右手をつけたまま進むだけで、迷路の出口に着く方法。",
  about: [
    "地図も記憶も要らない迷路の解き方。壁がすべて外側とつながっている迷路なら、壁に沿って歩くことは、1 本の輪をたどるのと同じなので、必ず出口に着く。ロボット掃除機や、初期のマイクロマウスの基本の動き。",
  ],
  steps: [
    "右が空いていれば、右を向いて進む",
    "だめなら前、それもだめなら左、最後に後ろを試す",
    "出口に着くまで繰り返す",
  ],
  traits: [
    "覚えること: いまの位置と向きだけ",
    "だめな場合: 離れ小島の壁があると、同じ所を回り続ける(プレッジ法で直せる)",
    "道の長さ: 最短とは限らず、行き止まりにも必ず入る",
  ],
  legend: { c: "いまの位置", d: "通ったマス", p: "出口" },
  input: () => [["#########", "#S..#...#", "###.#.#.#", "#...#.#.#", "#.###.#.#", "#.....#E#", "#########"]],
  main: rightHand,
  check: (out: int[][], m: str[]) => eq(out[out.length - 1], [5, 7]) && out.every(([r, c], i) => m[r][c] !== "#" && (i === 0 || Math.abs(r - out[i - 1][0]) + Math.abs(c - out[i - 1][1]) === 1)),
};

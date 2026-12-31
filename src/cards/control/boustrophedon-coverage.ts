import { $, Table, chars, grid, range, str, type Card, type int, type ch } from "../kit.ts";

function coverage(rows: str[]): int[] {
  const map: ch[][] = [];
  for (const r of rows) map.push(chars(r));
  const h = map.length, w = map[0].length, seen = grid(h, w, 0), dy = [1, 0, -1, 0], dx = [0, 1, 0, -1];
  const $wall = range(h * w).filter((i) => map[Math.floor(i / w)][i % w] === "#").map((i) => [Math.floor(i / w), i % w]), $done: number[][] = [];
  let y = 0, x = 0, down = 1, count = 1, walk = 0;
  seen[0][0] = 1;
  while (true) {
    const ny = y + down;
    if (ny >= 0 && ny < h && map[ny][x] !== '#' && seen[ny][x] === 0) y = ny;
    else {
      // 上下に進めない。いちばん近い、まだの所を幅優先で探す
      const dist = grid(h, w, -1), q = [y * w + x];
      dist[y][x] = 0;
      let to = -1;
      while (q.length > 0 && to < 0) {
        const v = q.shift()!, vy = Math.floor(v / w), vx = v % w;
        if (seen[vy][vx] === 0) to = v;
        for (const d of [1, 0, 2, 3]) {
          const ty = vy + dy[d], tx = vx + dx[d];
          if (ty >= 0 && ty < h && tx >= 0 && tx < w && map[ty][tx] !== '#' && dist[ty][tx] < 0) {
            dist[ty][tx] = dist[vy][vx] + 1;
            q.push(ty * w + tx);
          }
        }
      }
      if (to < 0) break;
      y = Math.floor(to / w);
      x = to % w;
      const go = dist[y][x];
      walk += go - 1;
      down = y + 1 < h && map[y + 1][x] !== '#' && seen[y + 1][x] === 0 ? 1 : -1;
      const $far = go > 1;
      $($far ? `周りに残りがない。いちばん近い残りへ ${go} 歩移動する。` : `端に着いたので、となりの列へ移って${down > 0 ? "下" : "上"}向きに進む。`, Table("床", map.map((r, i) => r.map((c, j) => (seen[i][j] ? "✓" : c === "#" ? "#" : ""))), { s: $wall, d: $done, [$far ? "p" : "c"]: [[y, x]] }), { 通った所: count, むだな移動: walk });
    }
    seen[y][x] = 1;
    count++;
    $done.push([y, x]);
    if (count % 4 === 0) $("列に沿って進む。", Table("床", map.map((r, i) => r.map((c, j) => (seen[i][j] ? "✓" : c === "#" ? "#" : ""))), { s: $wall, d: $done, c: [[y, x]] }), { 通った所: count, むだな移動: walk });
  }
  return [count, walk];
}

export const card: Card = {
  id: "boustrophedon-coverage",
  name: "牛耕式の網羅経路",
  category: "制御・ロボティクス",
  sub: "経路計画",
  cost: "O(マスの数)",
  summary: "畑を耕す牛のように、端まで行っては折り返し、残った所へ移りながら、全部の床を通る。",
  about: [
    "掃除や草刈りでは、目標に着くことより「全部の場所を通る」ことが大切になる。障害物で分かれた場所を区切り、区切りの中では行ったり来たりすればよい。2000 年ごろ、チョセットたちが、必ず全部を通れる分け方を示した。名前はギリシャ語の「牛の折り返し」から。",
  ],
  steps: [
    "いまの列を、進めるところまで進む",
    "端に着いたら、となりのまだの列へ移って逆向きに進む",
    "周りに残りがなければ、いちばん近い残りへ移動する",
  ],
  traits: [
    "長所: 曲がる回数が少なく、むだが少ない",
    "使いどころ: 掃除ロボット、農業機械、海底の調査",
  ],
  legend: { c: "いまの位置", d: "通った所", s: "障害物", p: "移動だけした所" },
  input: () => [["......", "......", "..##..", "..##..", "......"]],
  main: coverage,
  check: (out: int[]) => out[0] === 26,
};

import { $, Table, chars, range, str, type Card, type int, type ch } from "../kit.ts";

function bug2(rows: str[]): int[] {
  const map: ch[][] = [];
  for (const r of rows) map.push(chars(r));
  const h = map.length, w = map[0].length, dy = [0, 1, 0, -1], dx = [1, 0, -1, 0];
  let y = 0, gx = 0;
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      if (map[r][c] === 'S') y = r;
      if (map[r][c] === 'G') gx = c;
    }
  }
  const line = y;
  let x = 0, dir = 0, follow = false, hit = 0, steps = 0;
  const $w = range(h * w).filter((i) => map[Math.floor(i / w)][i % w] === "#").map((i) => [Math.floor(i / w), i % w]), $p: number[][] = [];
  while (!(y === line && x === gx) && steps < 60) {
    $p.push([y, x]);
    let $say = "目標への直線の上を、まっすぐ進む。";
    if (!follow && map[y][x + 1] === '#') {
      follow = true;
      hit = x;
      dir = 1;
      $say = "壁に当たった。ここを覚えて、壁伝いに進む。";
    }
    if (follow) {
      // 左手に壁があるように回る
      for (const turn of [3, 0, 1, 2]) {
        const d = (dir + turn) % 4, ny = y + dy[d], nx = x + dx[d];
        if (ny >= 0 && ny < h && nx >= 0 && nx < w && map[ny][nx] !== '#') {
          dir = d;
          break;
        }
      }
      y += dy[dir];
      x += dx[dir];
      if ($say[0] !== "壁") $say = "壁に触りながら進む。";
      if (y === line && x > hit) {
        follow = false;
        $say = "初めより目標に近い所で、直線に戻れた。壁を離れる。";
      }
    } else x++;
    steps++;
    $($say, Table("地図", map, { s: $w, p: $p, c: [[y, x]], d: [[line, gx]] }), { 歩数: steps });
  }
  return [y === line && x === gx ? 1 : 0, steps];
}

export const card: Card = {
  id: "bug-algorithm",
  name: "バグアルゴリズム",
  category: "制御・ロボティクス",
  sub: "経路計画",
  cost: "O(壁の長さ)",
  summary: "目標へまっすぐ進み、壁に当たったら壁伝いに進んで、行けるようになったらまた直線に戻る。",
  about: [
    "地図を持たない、触る感覚だけの小さなロボットでも目標に着けるだろうか。1987 年、ルメルスキーとステパノフは、虫のような単純な動きでも、行ける道があれば必ず着くことを証明した。目標への直線を覚えておき、近づいてその線に戻れたときだけ壁を離れるのがこつ。",
  ],
  steps: [
    "目標へ向かう直線の上を進む",
    "壁に当たったら、壁を左手で触るように進む",
    "当たった所より目標に近い位置で直線に戻れたら、壁を離れる",
  ],
  traits: [
    "長所: 地図も大きなメモリもいらない",
    "弱点: 道は最短にならない",
  ],
  legend: { c: "いまの位置", p: "通った道", s: "壁", d: "目標" },
  input: () => [["..........", "....##....", "....##....", "S...##...G", "....##....", "....##....", ".........."]],
  main: bug2,
  check: (out: int[]) => out[0] === 1 && out[1] >= 9,
};

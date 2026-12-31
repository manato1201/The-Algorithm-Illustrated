import { $, Table, chars, eq, grid, range, str, sum, type Card, type int, type ch, type CellMarks } from "../kit.ts";

function hear(rows: str[], from: int, enemy: int[][], loud: int): int[] {
  const h = rows.length, map: ch[][] = [];
  for (const r of rows) map.push(chars(r));
  const w = map[0].length, vol = grid(h, w, 0);
  vol[0][from] = loud;
  let edge = [from];
  const $wall = map.flatMap((r, y) => r.map((c, x) => [y, x, c] as [number, number, string])).filter((q) => q[2] === "#").map(([y, x]) => [y, x]);
  const $see = (m: CellMarks, v: number) => $(v === loud ? `(0, ${from}) で、大きさ ${loud} の音がした。` : `1 マス広がって、大きさは ${v}。壁は通らず、回りこむ。`, Table("音の大きさ(「敵」は敵のいるマス)", vol.map((r, y) => r.map((q, x) => (map[y][x] === "#" ? "" : enemy.some(([a, b]) => a === y && b === x) ? `敵${q || ""}` : q || ""))), { ...m, s: $wall }));
  $see({ c: [[0, from]] }, loud);
  for (let v = loud - 1; v > 0; v--) {
    const next: int[] = [];
    for (const p of edge) {
      const y = Math.floor(p / w), x = p % w;
      for (const [dy, dx] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
        const a = y + dy, b = x + dx;
        if (a < 0 || b < 0 || a >= h || b >= w || map[a][b] === '#' || vol[a][b] > 0) continue;
        vol[a][b] = v;
        next.push(a * w + b);
      }
    }
    edge = next;
    if (next.length) $see({ c: next.map((p) => [Math.floor(p / w), p % w]), p: range(h * w).filter((p) => vol[Math.floor(p / w)][p % w] > v).map((p) => [Math.floor(p / w), p % w]) }, v);
  }
  const out: int[] = [];
  for (const [y, x] of enemy) out.push(vol[y][x] >= 2 ? 1 : 0);
  $(`大きさ 2 以上で聞こえた敵は ${sum(out)} 体。音のした方へ調べに来る。`, Table("音の大きさ(「敵」は敵のいるマス)", vol.map((r, y) => r.map((q, x) => (map[y][x] === "#" ? "" : enemy.some(([a, b]) => a === y && b === x) ? `敵${q || ""}` : q || ""))), { d: enemy.filter((_, i) => out[i]), s: $wall }));
  return out;
}

export const card: Card = {
  id: "hearing-sound-propagation",
  name: "音の伝わり方(聞こえる敵)",
  category: "キャラクターAI・空間AI",
  sub: "空間認識・知覚",
  cost: "O(マスの数)",
  summary: "音の大きさを壁に沿って広げながら弱め、壁の向こうの敵には回り道の分だけ小さく聞こえるようにする。",
  about: [
    "音を「距離だけ」で計算すると、分厚い壁の向こうの足音まで聞こえてしまう。マスを 1 つずつ広げていけば、音は扉や廊下を通って回りこむ。幅優先探索をそのまま使えて、敵は「どちらから聞こえたか」もたどれるので、音のした方へ歩いて調べに来られる。",
  ],
  steps: [
    "音を出したマスに、大きさを置く",
    "となりのマスへ、1 マスごとに弱めながら広げる",
    "敵のマスの大きさが、耳の良さを超えていれば気づく",
  ],
  traits: [
    "計算量: 音の届くマスだけを調べる",
    "応用: 扉のマスは大きく弱める、床の種類で音量を変える",
  ],
  legend: { c: "いま広がった音", p: "聞こえる範囲", d: "気づいた敵", s: "壁" },
  input: () => [["..#....", "..#.##.", "..#.#..", "....#.."], 0, [[0, 3], [3, 6], [2, 1]], 14],
  main: hear,
  check: (out: int[]) => eq(out, [1, 0, 1]),
};

import { $, Table, copy2, grid, range, sortBy, type Card, type int } from "../kit.ts";

function evacuate(h: int, w: int, first: int[][]): int {
  // 出口は、右の壁の真ん中
  const er = 2, ec = w - 1;
  let p = copy2(first), t = 0;
  const $see = (say: string, wait: number[][]) => $(say, Table("部屋(数字は出口までの歩数)", range(h).map((r) => range(w).map((c) => (p.some((q) => q[0] === r && q[1] === c) ? "●" : Math.abs(r - er) + Math.abs(c - ec)))), { d: [[er, ec]], s: wait, c: p.filter((q) => !wait.some((x) => x[0] === q[0] && x[1] === q[1])) }), { 残りの人: p.length, 歩: t });
  $see("14 人が部屋にいる。出口は右の真ん中の 1 マス。", []);
  while (p.length > 0) {
    t++;
    const order = range(p.length), used = grid(h, w, 0), next: int[][] = [];
    const $wait: number[][] = [];
    for (const q of p) used[q[0]][q[1]] = 1;
    sortBy(order, (i) => Math.abs(p[i][0] - er) + Math.abs(p[i][1] - ec));
    for (const i of order) {
      const r = p[i][0], c = p[i][1], d = Math.abs(r - er) + Math.abs(c - ec);
      if (d === 0) {
        used[r][c] = 0;
        continue;
      }
      let nr = r, nc = c;
      if (c < ec && used[r][c + 1] === 0) nc = c + 1;
      else if (r < er && used[r + 1][c] === 0) nr = r + 1;
      else if (r > er && used[r - 1][c] === 0) nr = r - 1;
      else {
        const $a = $wait.push([r, c]);
      }
      used[r][c] = 0;
      used[nr][nc] = 1;
      next.push([nr, nc]);
    }
    p = next;
    $see(p.length === 0 ? `${t} 歩で全員が出た。` : `${t} 歩目。${$wait.length ? `${$wait.length} 人は、前が空かずに待っている。` : "みんな進めた。"}`, $wait);
  }
  return t;
}

export const card: Card = {
  id: "floor-field-evacuation",
  name: "避難の様子(床の値で進む)",
  category: "シミュレーション・群知能",
  sub: "群れ行動シミュレーション",
  cost: "1 歩が O(人数)",
  summary: "出口までの距離を床に書いておき、人がそれぞれ小さい方のマスへ進む。出口の前で詰まる様子が、そのまま現れる。",
  about: [
    "火事のとき、出口の前で人が弓形に詰まり、かえって出られなくなることがある。2001 年、ブルステッデたちは、アリの匂いの道をまねて、床の値に従うだけの単純な決まりで、詰まりや、2 つの列ができる様子を再現した。建物の出口の数や幅を決めるのに役立つ。",
  ],
  steps: [
    "出口からの歩数を、床の全部のマスに書く",
    "出口に近い人から順に、値の小さいとなりのマスへ進む",
    "空いていなければ待つ",
    "出口に着いた人は外へ出る",
  ],
  traits: [
    "分かること: 出口が 1 マスだと、1 歩に 1 人しか出られない",
  ],
  legend: { c: "人", d: "出口", s: "進めずに待った人", i: "床の値" },
  input: () => [6, 9, [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [0, 1], [2, 1], [4, 1], [1, 2], [3, 2], [5, 2], [0, 3], [2, 3]]],
  main: evacuate,
  check: (out: int) => out >= 14 && out < 30,
};

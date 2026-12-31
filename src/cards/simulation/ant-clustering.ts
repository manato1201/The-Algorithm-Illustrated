import { $, Table, f, grid, nextRand, range, type Card, type int, type float } from "../kit.ts";

function antClusters(n: int, items: int, ants: int, steps: int, seed: int): float {
  const g = grid(n, n, 0), at: int[][] = [];
  let s = seed;
  for (let i = 0; i < items; i++) {
    s = nextRand(s);
    g[Math.floor(s / 64) % n][Math.floor(s / 4096) % n] = 1;
  }
  for (let i = 0; i < ants; i++) at.push([(i * 5) % n, (i * 3) % n, 0]);
  let mean = 0.0;
  for (let t = 0; t <= steps; t++) {
    if (t % 1000 === 0) {
      let c = 0, m = 0;
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          if (g[y][x] === 0) continue;
          m++;
          for (let a = y + n - 1; a <= y + n + 1; a++) {
            for (let b = x + n - 1; b <= x + n + 1; b++) c += g[a % n][b % n];
          }
        }
      }
      mean = c / m - 1;
      const $k = range(n * n).map((i) => [Math.floor(i / n), i % n]).filter(([y, x]) => g[y][x] && !at.some((q) => q[0] === y && q[1] === x));
      $(t === 0 ? "物が、でたらめに散らばっている。" : `${t} 歩。となりに物のある所へ集まっていく。`, Table("巣の床", g.map((r) => r.map(() => "")), { d: $k, c: at.filter((q) => q[2]).map((q) => [q[0], q[1]]), p: at.filter((q) => !q[2]).map((q) => [q[0], q[1]]) }), { "まわりの物の平均": f(mean, 1) });
    }
    const i = t % ants, a = [at[i][0], at[i][1], at[i][2]];
    s = nextRand(s);
    const d = Math.floor(s / 64) % 4;
    a[0] = (a[0] + (d === 0 ? 1 : d === 1 ? n - 1 : 0)) % n;
    a[1] = (a[1] + (d === 2 ? 1 : d === 3 ? n - 1 : 0)) % n;
    let c = 0;
    for (let y = a[0] + n - 1; y <= a[0] + n + 1; y++) {
      for (let x = a[1] + n - 1; x <= a[1] + n + 1; x++) c += g[y % n][x % n];
    }
    s = nextRand(s);
    const luck = s / 2147483647;
    if (a[2] === 0 && g[a[0]][a[1]] === 1) {
      const p = 1.0 / c;
      if (luck < p * p) {
        g[a[0]][a[1]] = 0;
        a[2] = 1;
      }
    } else if (a[2] === 1 && g[a[0]][a[1]] === 0) {
      const p = c / (c + 2.0);
      if (luck < p * p) {
        g[a[0]][a[1]] = 1;
        a[2] = 0;
      }
    }
    at[i] = a;
  }
  return mean;
}

export const card: Card = {
  id: "ant-clustering",
  name: "アリの片付け(死骸の山)",
  category: "シミュレーション・群知能",
  sub: "群れ行動シミュレーション",
  cost: "1 歩が O(1)",
  summary: "「まわりに少なければ拾い、多ければ置く」だけで、だれも指図しないのに、散らばった物がいくつかの山にまとまる。",
  about: [
    "1991 年、ドヌブールたちは、巣の死骸を 1 か所に集めるアリの行動を、短い確率の決まりで説明した。1 匹は全体を見ていない。できかけの山が次のアリの行動を変え、山はますます育つ。のちに、データを似たものどうしに分ける方法としても使われた。",
  ],
  steps: [
    "でたらめに歩く",
    "手ぶらで物に出会い、まわりに物が少なければ拾う",
    "運んでいて、まわりに物が多ければ置く",
  ],
  traits: [
    "考え方: 作りかけの物が、次の仕事を指示する(スティグマジー)",
    "調整: 拾いやすさと置きやすさの差で、山の数が変わる",
  ],
  legend: { d: "落ちている物", c: "物を運ぶアリ", p: "手ぶらのアリ" },
  big: true,
  input: () => [14, 44, 12, 12000, 6],
  main: antClusters,
  check: (out: float) => out > 3,
};

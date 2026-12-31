import { $, Plot, Table, grid, nextRand, range, series, type Card, type int } from "../kit.ts";

function wator(n: int, steps: int, fishAt: int, seed: int): int[] {
  // 0 = 空、正 = 魚の年、負 = サメの元気
  const g = grid(n, n, 0);
  let s = seed;
  for (let k = 0; k < fishAt; k++) {
    s = nextRand(s);
    const p = Math.floor(s / 64) % (n * n);
    g[Math.floor(p / n)][p % n] = k % 6 === 0 ? -4 : 1;
  }
  const $f: number[] = [], $k: number[] = [];
  let fish = 0, shark = 0;
  for (let t = 0; t < steps; t++) {
    const done = grid(n, n, 0);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const v = g[y][x];
        if (v === 0 || done[y][x] === 1) continue;
        s = nextRand(s);
        let turn = Math.floor(s / 64) % 4, a = -1, b = -1;
        for (let k = 0; k < 4; k++) {
          const d = (turn + k) % 4;
          const p = (y + (d === 0 ? 1 : d === 1 ? n - 1 : 0)) % n, q = (x + (d === 2 ? 1 : d === 3 ? n - 1 : 0)) % n;
          if (v < 0 && g[p][q] > 0) {
            a = p;
            b = q;
            break;
          }
          if (g[p][q] === 0 && a < 0) {
            a = p;
            b = q;
          }
        }
        turn = 0;
        if (v > 0) {
          const old = v + 1;
          g[y][x] = old;
          if (a >= 0) {
            g[a][b] = old > 2 ? 1 : old;
            done[a][b] = 1;
            g[y][x] = old > 2 ? 1 : 0;
          }
        } else {
          let power = -v - 1;
          if (a >= 0 && g[a][b] > 0) power += 2;
          if (power <= 0) {
            g[y][x] = 0;
            continue;
          }
          g[y][x] = -power;
          if (a >= 0) {
            const born = power > 10;
            g[a][b] = born ? -Math.floor(power / 2) : -power;
            done[a][b] = 1;
            g[y][x] = born ? -Math.floor(power / 2) : 0;
          }
        }
      }
    }
    fish = 0;
    shark = 0;
    for (const r of g) {
      for (const v of r) {
        if (v > 0) fish++;
        if (v < 0) shark++;
      }
    }
    $f.push(fish);
    $k.push(shark);
    if (t % 5 === 4) { const $at = (w: number) => range(n * n).map((i) => [Math.floor(i / n), i % n]).filter(([y, x]) => Math.sign(g[y][x]) === w); $(`${t + 1} 歩目。魚は ${fish} 匹、サメは ${shark} 匹。`, Table("海", g.map((r) => r.map(() => "")), { p: $at(1), c: $at(-1) }), Plot("数の移り変わり", { line: { p: [series($f)], c: [series($k)], i: [[[0, 0], [steps, 0]]] } })); }
  }
  return [fish, shark];
}

export const card: Card = {
  id: "wator-predator-prey",
  name: "ワトール(魚とサメの海)",
  category: "シミュレーション・群知能",
  sub: "セルオートマトン",
  cost: "1 歩が O(マスの数)",
  summary: "魚は動いて増え、サメは魚を食べないと飢える、という決まりだけで、数の波が交互にくり返す。",
  about: [
    "1984 年、デュードニーが科学雑誌の連載で紹介した、ドーナツの形をした海の世界。魚が増えるとサメが増え、食べ尽くすとサメが減り、また魚が増える。微分方程式で知られた「食う・食われる」の波が、1 匹ずつを動かすだけでも、ひとりでに現れる。",
  ],
  steps: [
    "魚は空いたとなりへ動き、決まった年になると子を残す",
    "サメは、となりに魚がいれば食べて元気になる",
    "食べられないと元気が減り、0 になると死ぬ",
  ],
  traits: [
    "見え方: 魚の群れの縁を、サメの帯が追いかける",
    "調整: 増える早さが少し違うだけで、どちらかが滅びる",
  ],
  legend: { c: "サメ", p: "魚" },
  big: true,
  input: () => [16, 90, 50, 28],
  main: wator,
  check: (out: int[]) => out[0] > 0 && out[1] > 0,
};

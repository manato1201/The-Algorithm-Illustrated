import { $, Heat, grid, nextRand, range, type Card, type int } from "../kit.ts";

function hodgepodge(n: int, sick: int, speed: int, steps: int, seed: int): int[][] {
  let g = grid(n, n, 0);
  let s = seed;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      s = nextRand(s);
      g[y][x] = Math.floor(s / 512) % (sick + 1);
    }
  }
  const $top = () => range(n * n).map((i) => [Math.floor(i / n), i % n]).filter(([y, x]) => g[y][x] === sick);
  $("でたらめな始まり。", Heat("マスの状態", g, { c: $top() }, 0, sick), { 歩: 0 });
  for (let t = 1; t <= steps; t++) {
    const next = grid(n, n, 0);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (g[y][x] === sick) continue;
        let ill = 0, bad = 0, total = 0;
        for (let a = y + n - 1; a <= y + n + 1; a++) {
          for (let b = x + n - 1; b <= x + n + 1; b++) {
            const v = g[a % n][b % n];
            total += v;
            if (v === sick) ill++;
            else if (v > 0) bad++;
          }
        }
        if (g[y][x] === 0) next[y][x] = Math.floor(bad / 2) + Math.floor(ill / 3);
        else next[y][x] = Math.min(sick, Math.floor(total / (ill + bad)) + speed);
      }
    }
    g = next;
    if (t % 4 === 0 || t < 4) $(`${t} 歩目。${t < 8 ? "似た状態のマスが、かたまり始める。" : "感染の波が、追いかけ合って広がる。"}`, Heat("マスの状態", g, { c: $top() }, 0, sick), { 歩: t });
  }
  return g;
}

export const card: Card = {
  id: "hodgepodge-machine",
  name: "ホッジポッジ・マシン",
  category: "シミュレーション・群知能",
  sub: "セルオートマトン",
  cost: "1 歩が O(マスの数)",
  summary: "「健康・感染・病気」の 3 つの決まりで、化学の実験に似た渦巻きの波を作る。",
  about: [
    "1951 年、ベロウソフは、色が行ったり来たりする薬の反応を見つけたが、ありえないと言われて論文を断られた。のちに同じ反応で渦巻きが見え、有名になった。1980 年代にゲルハルトとシュスターが作ったこの単純な格子の決まりでも、そっくりな渦が現れる。",
  ],
  steps: [
    "健康なマスは、まわりの感染と病気の数で感染する",
    "感染したマスは、まわりの平均 + g へ進む",
    "病気になったマスは、次に健康へ戻る",
  ],
  traits: [
    "g が小さい: ゆっくりした渦",
    "見え方: でたらめな始まりから、渦がひとりでに生まれる",
  ],
  legend: { c: "病気(いちばん高い)" },
  big: true,
  input: () => [18, 20, 6, 48, 5],
  main: hodgepodge,
  check: (out: int[][]) => out.length === 18,
};

import { $, Plot, Table, grid, nextRand, range, series, type Card, type int } from "../kit.ts";

function voter(n: int, steps: int, seed: int): int {
  const g = grid(n, n, 0);
  let s = seed, count = 0;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      s = nextRand(s);
      g[y][x] = Math.floor(s / 512) % 2;
      count += g[y][x];
    }
  }
  const $h = [count], $see = (say: string) => { const $at = (k: number) => range(n * n).map((i) => [Math.floor(i / n), i % n]).filter(([y, x]) => g[y][x] === k); $(say, Table("人々", g.map((r) => r.map(() => "")), { d: $at(1), p: $at(0) }), Plot("意見 A の人数", { line: { d: [series($h, 0, 200)], i: [[[0, 72], [steps, 72]], [[0, 0], [steps, 0]], [[0, 144], [steps, 144]]] } })); };
  $see("意見が、でたらめに散らばっている。");
  for (let t = 1; t <= steps; t++) {
    s = nextRand(s);
    const p = Math.floor(s / 64) % (n * n);
    s = nextRand(s);
    const d = Math.floor(s / 64) % 4;
    const y = Math.floor(p / n), x = p % n;
    const a = (y + (d === 0 ? 1 : d === 1 ? n - 1 : 0)) % n, b = (x + (d === 2 ? 1 : d === 3 ? n - 1 : 0)) % n;
    count += g[a][b] - g[y][x];
    g[y][x] = g[a][b];
    if (t % 200 === 0) { $h.push(count); $see(`${t} 回まねた。同じ意見のかたまりが育ち、変わるのは境目だけになる。`); }
  }
  return count;
}

export const card: Card = {
  id: "voter-model",
  name: "投票者モデル",
  category: "シミュレーション・群知能",
  sub: "セルオートマトン",
  cost: "1 歩が O(1)",
  summary: "くじで選んだ人が、となりの 1 人の意見をそのまままねる。それだけで、いつか全員が同じ意見になる。",
  about: [
    "1973 年ごろ、クリフォードとサドベリーが、生き物の縄張り争いの式として考え、すぐに意見の広がりのモデルとして研究された。説得も多数決もなく、ただまねるだけなのに、意見のかたまりが育ち、境目だけで争いが続く。どちらが残るかの確率は、初めの割合に等しい。",
  ],
  steps: [
    "くじで 1 人を選ぶ",
    "となりの 4 人から、くじで 1 人を選ぶ",
    "その人の意見をまねる。くり返す",
  ],
  traits: [
    "どちらが残るか: 確率は、初めの人数の割合",
    "かかる時間: 平らな格子では、およそ N log N 回",
  ],
  legend: { d: "意見 A", p: "意見 B", c: "いま変わった人" },
  big: true,
  input: () => [12, 3000, 8],
  main: voter,
  check: (out: int) => out >= 0 && out <= 144,
};

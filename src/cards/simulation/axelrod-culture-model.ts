import { $, Heat, Table, grid, nextRand, range, type Card, type int } from "../kit.ts";

function culture(n: int, traits: int, kinds: int, steps: int, seed: int): int {
  const g = grid(n * n, traits, 0);
  let s = seed;
  for (let i = 0; i < n * n; i++) {
    for (let k = 0; k < traits; k++) {
      s = nextRand(s);
      g[i][k] = Math.floor(s / 512) % kinds;
    }
  }
  const $last: number[] = [];
  const $same = () => range(n).map((y) => range(n).map((x) => { let c = 0, m = 0; for (const [dy, dx] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const a = y + dy, b = x + dx; if (a < 0 || b < 0 || a >= n || b >= n) continue; m += traits; c += range(traits).filter((k) => g[y * n + x][k] === g[a * n + b][k]).length; } return Math.round((c * 100) / m); }));
  const $see = (say: string, k: number) => $(say, Table("それぞれの人の特徴", range(n).map((y) => range(n).map((x) => g[y * n + x].join(""))), { c: $last.map((i) => [Math.floor(i / n), i % n]) }), Heat("となりと似ている割合(%)", $same(), {}, 0, 100), { 文化の数: k });
  let count = 0;
  for (let t = 0; t <= steps; t++) {
    if (t % 400 === 0) {
      const seen: int[] = [];
      for (const p of g) {
        let v = 0;
        for (const q of p) v = v * kinds + q;
        if (!seen.includes(v)) seen.push(v);
      }
      count = seen.length;
      $see(t === 0 ? "特徴は、でたらめに散らばっている。" : `${t} 回の付き合い。似た人どうしが、ますます似ていく。`, count);
    }
    s = nextRand(s);
    const i = Math.floor(s / 64) % (n * n);
    s = nextRand(s);
    const d = Math.floor(s / 64) % 4;
    const y = Math.floor(i / n) + (d === 0 ? 1 : d === 1 ? -1 : 0), x = (i % n) + (d === 2 ? 1 : d === 3 ? -1 : 0);
    if (y < 0 || x < 0 || y >= n || x >= n) continue;
    const j = y * n + x, diff: int[] = [];
    for (let k = 0; k < traits; k++) {
      if (g[i][k] !== g[j][k]) diff.push(k);
    }
    s = nextRand(s);
    if (diff.length === 0 || Math.floor(s / 64) % traits < diff.length) continue;
    const k = diff[Math.floor(s / 4096) % diff.length];
    g[i][k] = g[j][k];
    const $x = ($last.pop(), $last.push(i));
  }
  return count;
}

export const card: Card = {
  id: "axelrod-culture-model",
  name: "アクセルロッドの文化の広がり",
  category: "シミュレーション・群知能",
  sub: "セルオートマトン",
  cost: "1 歩が O(特徴の数)",
  summary: "似ている人ほど付き合い、付き合うとさらに似る。それでも全員が同じにはならず、違う文化のかたまりが残る。",
  about: [
    "1997 年、アクセルロッドは「人は付き合うほど似るのに、なぜ違いが消えないのか」を考えた。似ていない相手とは話さない、という当たり前の決まりを足すと、共通点が 1 つもない境目ができ、そこで広がりが止まる。違いが残る仕組みを、とても短い決まりで示した。",
  ],
  steps: [
    "くじで 1 人と、そのとなりを選ぶ",
    "同じ特徴の割合を確率として、付き合うかを決める",
    "付き合ったら、違う特徴を 1 つまねる",
  ],
  traits: [
    "止まるとき: となりが「全く同じ」か「全く違う」だけになった",
    "特徴の種類が多いほど: 残る文化の数が増える",
  ],
  legend: { d: "となりと似ている割合", c: "いま変わった人" },
  big: true,
  input: () => [9, 3, 5, 6000, 4],
  main: culture,
  check: (out: int) => out >= 1 && out < 81,
};

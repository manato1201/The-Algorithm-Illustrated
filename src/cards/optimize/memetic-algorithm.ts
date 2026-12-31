import { $, Table, fill, grid, maxOf, nextRand, range, subsets, sum, type Card, type int } from "../kit.ts";

function polish(g: int[], items: int[][], room: int): int {
  // 入れすぎなら悪い順に出し、空きがあれば良い順に入れる
  let w = 0, v = 0;
  for (let i = 0; i < g.length; i++) w += g[i] * items[i][1];
  while (w > room) {
    let bad = -1;
    for (let i = 0; i < g.length; i++) {
      if (g[i] === 1 && (bad < 0 || items[i][0] * items[bad][1] < items[bad][0] * items[i][1])) bad = i;
    }
    g[bad] = 0;
    w -= items[bad][1];
  }
  for (let i = 0; i < g.length; i++) {
    if (g[i] === 0 && w + items[i][1] <= room) {
      g[i] = 1;
      w += items[i][1];
    }
    // 入っている物と 1 つ取りかえて良くなるなら、そうする
    for (let j = 0; j < g.length; j++) {
      if (g[j] === 1 && g[i] === 0 && items[i][0] > items[j][0] && w - items[j][1] + items[i][1] <= room) {
        w += items[i][1] - items[j][1];
        g[i] = 1;
        g[j] = 0;
      }
    }
  }
  for (let i = 0; i < g.length; i++) v += g[i] * items[i][0];
  return v;
}
function memetic(items: int[][], room: int, seed: int): int {
  const n = items.length, pop = grid(5, n, 0), fit = fill(5, 0);
  let s = seed;
  const $see = (say: string, m: { c?: number; p?: number[] }) => { const d = fit.indexOf(maxOf(fit)); $(say, Table("個体(行)と、入れる品(列)", pop.map((r, i) => [...r, fit[i]]), { c: m.c === undefined ? [] : range(n + 1).map((k) => [m.c!, k]), p: (m.p ?? []).filter((i) => i !== m.c).flatMap((i) => range(n + 1).map((k) => [i, k])), d: m.c === d || m.p?.includes(d) ? [] : range(n + 1).map((k) => [d, k]) }, range(5).map((i) => `個体 ${i}`), [...items.map(([v, w]) => `${v}/${w}`), "価値"]), { "入る重さ": room }); };
  for (let i = 0; i < 5; i++) {
    for (let k = 0; k < n; k++) {
      s = nextRand(s);
      pop[i][k] = Math.floor(s / 64) % 4 === 0 ? 1 : 0;
    }
    fit[i] = polish(pop[i], items, room);
    $see(`でたらめに作った個体 ${i} を磨くと、価値は ${fit[i]}。`, { c: i });
  }
  for (let t = 0; t < 40; t++) {
    let a = 0, b = 0, worst = 0;
    for (let i = 1; i < 5; i++) {
      if (fit[i] > fit[a]) a = i;
      if (fit[i] < fit[worst]) worst = i;
    }
    s = nextRand(s);
    b = Math.floor(s / 64) % 5;
    const kid = fill(n, 0);
    for (let k = 0; k < n; k++) {
      s = nextRand(s);
      const luck = Math.floor(s / 64) % 100;
      kid[k] = luck < 45 ? pop[a][k] : pop[b][k];
      if (luck > 85) kid[k] = 1 - kid[k];
    }
    const v = polish(kid, items, room);
    let same = false;
    for (let i = 0; i < 5; i++) {
      let diff = 0;
      for (let k = 0; k < n; k++) diff += Math.abs(pop[i][k] - kid[k]);
      if (diff === 0) same = true;
    }
    if (!same && v >= fit[worst]) {
      pop[worst] = kid;
      fit[worst] = v;
      $see(`個体 ${a} と ${b} を混ぜ、磨いた子の価値は ${v}。いちばん悪い個体 ${worst} と入れ替える。`, { c: worst, p: [a, b] });
    }
  }
  return maxOf(fit);
}

export const card: Card = {
  id: "memetic-algorithm",
  name: "ミームアルゴリズム",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "O(世代 × 個体 × 磨く手間)",
  summary: "子を作るたびに、その場で少しずつ良くなる所まで磨いてから、次の世代に入れる遺伝的アルゴリズム。",
  about: [
    "遺伝的アルゴリズムは、広く探すのは得意だが、最後の仕上げが遅い。1989 年、モスカートは、生き物が生まれた後に学ぶように、子を磨いてから競わせることを考えた。名前は、考え方や習慣が人から人へ伝わる「ミーム」という言葉から来ている。",
  ],
  steps: [
    "でたらめな個体を作り、それぞれを磨く",
    "良い 2 つを選び、混ぜて子を作る",
    "子を、1 か所ずつ変えて良くなる限り磨く",
    "いちばん悪い個体と入れ替える(同じ形の子は捨てる)",
  ],
  traits: [
    "長所: ふつうの遺伝的アルゴリズムより、少ない世代で済む",
    "注意: 磨きすぎると、みんな同じ形になってしまう",
  ],
  legend: { c: "新しい子", p: "親", d: "いちばん良い個体" },
  big: true,
  input: () => [[[12, 9], [7, 5], [11, 8], [8, 6], [9, 6], [6, 4], [5, 3], [14, 11]], 26, 11],
  main: memetic,
  check: (out: int, items: int[][]) => out === maxOf(subsets(range(8)).filter((s) => sum(s.map((i) => items[i][1])) <= 26).map((s) => sum(s.map((i) => items[i][0])))),
};

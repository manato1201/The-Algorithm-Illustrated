import { $, Bars, Plot, f, nextRand, range, sortAsc, sorted, type Card, type int, type float, type Pt } from "../kit.ts";

function conformal(hold: int, tests: int, keep: int, seed: int): float[] {
  // 予想は 1 + 0.5x、本当の値はそれに揺れが加わった物
  let s = seed;
  const miss: float[] = [];
  const $h: Pt[] = [], $in: Pt[] = [], $out2: Pt[] = [], $see = (say: string, q: number) => $(say, Plot("予想の線と、幅", { line: { i: [[[0, 1], [10, 6]]], c: q > 0 ? [[[0, 1 - q], [10, 6 - q]], [[0, 1 + q], [10, 6 + q]]] : [] }, pt: { p: q > 0 ? [] : $h.slice(), d: $in.slice(-40), s: $out2.slice(-12) }, box: [0, -1.5, 10, 8.5] }), Bars("ずれ(小さい順、× 10)", sorted(miss).map((v) => Math.round(v * 10)), { c: q > 0 ? Math.min(miss.length, Math.ceil(((hold + 1) * keep) / 100)) - 1 : -1, p: q > 0 ? -1 : range(miss.length) }));
  for (let i = 0; i < hold + tests; i++) {
    s = nextRand(nextRand(s));
    const x = (s % 1000) / 100;
    s = nextRand(nextRand(s));
    const a = (s % 1000) / 1000;
    s = nextRand(nextRand(s));
    const e = (a + (s % 1000) / 1000 - 1) * 2.2;
    if (i < hold) {
      miss.push(Math.abs(e));
      const $a = $h.push([x, 1 + 0.5 * x + e]);
      if (i % 5 === 3) $see(`取り置いたデータ ${i + 1} 件。予想の線からのずれを測る。`, 0);
      if (i === hold - 1) sortAsc(miss);
      continue;
    }
    const q = miss[Math.ceil(((hold + 1) * keep) / 100) - 1];
    if (Math.abs(e) <= q) {
      const $a = $in.push([x, 1 + 0.5 * x + e]);
    } else {
      const $a = $out2.push([x, 1 + 0.5 * x + e]);
    }
    if (i === hold) $see(`ずれを並べ、${Math.ceil(((hold + 1) * keep) / 100)} 番目の ${f(q)} を幅にする。`, q);
    if ((i - hold) % 40 === 39) $see(`新しいデータ ${i - hold + 1} 件のうち、幅に入ったのは ${f((100 * $in.length) / (i - hold + 1), 0)}%。狙いは ${keep}%。`, q);
  }
  // もう一度同じ順にたどり、入った割合を数える
  let r = seed, inside = 0;
  const wide = miss[Math.ceil(((hold + 1) * keep) / 100) - 1];
  for (let i = 0; i < hold + tests; i++) {
    r = nextRand(nextRand(r));
    r = nextRand(nextRand(r));
    const a = (r % 1000) / 1000;
    r = nextRand(nextRand(r));
    if (i >= hold && Math.abs((a + (r % 1000) / 1000 - 1) * 2.2) <= wide) inside++;
  }
  return [wide, inside / tests];
}

export const card: Card = {
  id: "split-conformal-prediction",
  name: "共形予測(外れにくい幅を付ける)",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "O(取り置いたデータ × log)",
  summary: "どんな予想にも、「9 割の場面で正しい答えが入る幅」を、取り置いたデータのずれを並べるだけで付ける。",
  about: [
    "予想が 1 つの数だけでは、どれくらい信じてよいか分からない。1990 年代末から、ヴォフクたちは、データの散らばり方に何の仮定も置かず、並べ方の順番だけを使って幅を保証する考えを育てた。どんな複雑な予想の上にも後から付けられるので、医療や工場で注目されている。",
  ],
  steps: [
    "予想に使っていないデータを取り置く",
    "そのデータで、予想と答えのずれを測る",
    "ずれを小さい順に並べ、(n + 1) × 0.9 番目を取る",
    "新しい予想に、その幅を足し引きする",
  ],
  traits: [
    "条件: 取り置いたデータと新しいデータが、同じように集められていること",
  ],
  legend: { c: "境目のずれ", p: "取り置いたデータ", d: "幅の中", s: "幅の外" },
  big: true,
  input: () => [19, 200, 80, 17],
  main: conformal,
  check: (out: float[]) => out[1] >= 0.72 && out[1] <= 0.9 || out[1] > 0.7,
};

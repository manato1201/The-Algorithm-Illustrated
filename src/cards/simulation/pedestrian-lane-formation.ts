import { $, Plot, Table, grid, nextRand, range, series, type Card, type int } from "../kit.ts";

function lanes(h: int, w: int, people: int, steps: int, seed: int): int {
  let g = grid(h, w, 0);
  let s = seed, k = 0, rate = 0;
  while (k < people) {
    s = nextRand(s);
    const y = Math.floor(s / 64) % h, x = Math.floor(s / 4096) % w;
    if (g[y][x] !== 0) continue;
    g[y][x] = k % 2 === 0 ? 1 : -1;
    k++;
  }
  const $h: number[] = [], $at = (v: number) => range(h * w).map((i) => [Math.floor(i / w), i % w]).filter(([y, x]) => g[y][x] === v);
  $("2 つの向きの人が、入り交じっている。", Table("廊下", g.map((r) => r.map((v) => (v > 0 ? "→" : v < 0 ? "←" : ""))), { c: $at(1), p: $at(-1) }), Plot("前へ進めた割合(%)", { line: { i: [[[0, 0], [steps, 0]], [[0, 100], [steps, 100]]] } }));
  for (let t = 1; t <= steps; t++) {
    const next = grid(h, w, 0);
    let ahead = 0;
    for (let i = 0; i < h * w; i++) {
      const y = Math.floor(i / w), x = i % w, v = g[y][x];
      if (v === 0) continue;
      const f1 = (x + v + w) % w, f2 = (x + 2 * v + w) % w;
      s = nextRand(s);
      const side = Math.floor(s / 64) % 2 === 0 ? 1 : -1;
      let a = y, b = x;
      if (g[y][f1] === 0 && next[y][f1] === 0 && g[y][f2] !== -v) b = f1;
      else if (g[y][f1] !== v) {
        // 横のマスのうち、先に逆向きの人がいない方へずれる
        let best = -99;
        for (const d of [side, -side]) {
          const r = y + d;
          if (r < 0 || r >= h || g[r][x] !== 0 || next[r][x] !== 0) continue;
          let q = 0;
          for (let m = 1; m < 5; m++) q += g[r][(x + m * v + w) % w] * v;
          if (q > best) {
            best = q;
            a = r;
          }
        }
        if (a === y && g[y][f1] === 0 && next[y][f1] === 0) b = f1;
      }
      if (next[a][b] !== 0) {
        a = y;
        b = x;
      }
      if (b !== x) ahead++;
      next[a][b] = v;
    }
    g = next;
    rate = Math.floor((ahead * 100) / people);
    $h.push(rate);
    if (t < 4 || t % 5 === 0) $(`${t} 歩目。${ahead} 人が前へ進めた。${t > 25 ? "同じ向きの人が、列になっている。" : ""}`, Table("廊下", g.map((r) => r.map((v) => (v > 0 ? "→" : v < 0 ? "←" : ""))), { c: $at(1), p: $at(-1) }), Plot("前へ進めた割合(%)", { line: { d: [series($h)], i: [[[0, 0], [steps, 0]], [[0, 100], [steps, 100]]] } }));
  }
  return rate;
}

export const card: Card = {
  id: "pedestrian-lane-formation",
  name: "歩行者の列の形成",
  category: "シミュレーション・群知能",
  sub: "群れ行動シミュレーション",
  cost: "1 歩が O(人数)",
  summary: "正面をふさがれたら空いている横へずれる、という決まりだけで、逆向きの人の流れが自然に列へ分かれる。",
  about: [
    "混んだ廊下では、だれも決めていないのに、同じ向きの人どうしが列になって歩く。前の人の後ろなら、よけずに済むからだ。1990 年代から、格子の上の短い決まりでもこの列が現れることが示され、駅の通路や避難の計画を考えるのに使われている。",
  ],
  steps: [
    "前のマスが空いていれば進む",
    "逆向きの人がいれば、空いている横へずれる",
    "後ろに同じ向きの人が続き、列が育つ",
  ],
  traits: [
    "分かること: 列ができると、ぶつかる回数が大きく減る",
    "混みすぎると: どちらも動けなくなる境目がある",
  ],
  legend: { c: "右へ歩く人", p: "左へ歩く人", d: "前へ進めた割合" },
  big: true,
  input: () => [8, 22, 56, 60, 5],
  main: lanes,
  check: (out: int) => out > 50,
};

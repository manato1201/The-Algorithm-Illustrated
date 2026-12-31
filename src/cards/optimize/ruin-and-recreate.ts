import { $, Plane, f, near, nextRand, range, sortBy, type Card, type int, type float, type Pt } from "../kit.ts";

function ruin(pts: float[][], rounds: int, seed: int): float {
  const n = pts.length;
  let best: int[] = [], len = 1.0e9, s = seed;
  for (let i = 0; i < n; i++) best.push((i * 4) % n);
  const $see = (say: string, t: number[], out: number[], back: number[]) => $(say, Plane("町と道", { box: [0, 0, 9.4, 8], line: { d: [[...t, t[0]].map((v) => pts[v] as Pt)] }, pt: { i: pts.filter((_, i) => !out.includes(i) && !back.includes(i)) as Pt[], s: out.map((v) => pts[v] as Pt), c: back.map((v) => pts[v] as Pt) } }), { いちばん短い長さ: len > 1e8 ? "―" : f(len) });
  $see("でたらめな順の回り方。", best, [], []);
  for (let t = 0; t < rounds; t++) {
    s = nextRand(s);
    const mid = Math.floor(s / 64) % n;
    const order = range(n);
    sortBy(order, (v) => Math.hypot(pts[v][0] - pts[mid][0], pts[v][1] - pts[mid][1]));
    s = nextRand(s);
    const many = 3 + (Math.floor(s / 64) % 3);
    const out: int[] = [], tour: int[] = [];
    for (let i = 0; i < many; i++) out.push(order[i]);
    for (const v of best) {
      if (!out.includes(v)) tour.push(v);
    }
    const $left = tour.slice();
    for (const v of out) {
      let at = 0, add = 1.0e9;
      for (let i = 0; i < tour.length; i++) {
        const a = pts[tour[i]], b = pts[tour[(i + 1) % tour.length]];
        const c = Math.hypot(a[0] - pts[v][0], a[1] - pts[v][1]) + Math.hypot(b[0] - pts[v][0], b[1] - pts[v][1]) - Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (c < add) {
          add = c;
          at = i + 1;
        }
      }
      tour.splice(at, 0, v);
    }
    let l = 0.0;
    for (let i = 0; i < n; i++) l += Math.hypot(pts[tour[i]][0] - pts[tour[(i + 1) % n]][0], pts[tour[i]][1] - pts[tour[(i + 1) % n]][1]);
    if (l < len - 1e-9) {
      const $k = $see(`${mid} 番の近くの ${many} つの町を外す。`, $left, out, []);
      best = tour;
      len = l;
      $see(`外した町を、いちばん安く入る所へ入れ直す。長さは ${f(len)} になった。`, best, [], out);
    }
  }
  $see(`${rounds} 回くり返した。いちばん短いのは ${f(len)}。`, best, [], []);
  return len;
}

export const card: Card = {
  id: "ruin-and-recreate",
  name: "壊して作り直す探索",
  category: "最適化・確率的手法",
  sub: "局所探索",
  cost: "O(回数 × 作り直す手間)",
  summary: "答えの一部をわざと壊し、空いた所を貪欲に埋め直す。良くなれば残す、をくり返す。",
  about: [
    "配達の組み合わせのように決まりの多い問題では、少しずつ変えると、すぐ決まりを破ってしまう。2000 年、シュリンプたちは、まとまった数をごっそり外して入れ直せば、決まりを守ったまま大きく動けることを示した。いま配達の計画では、いちばんよく使われる考え方の 1 つになっている。",
  ],
  steps: [
    "いまの答えから、いくつかを選んで外す",
    "外した物を、いちばん安く入る所へ 1 つずつ入れる",
    "良くなったら残し、悪くなったら戻す",
  ],
  traits: [
    "外し方: でたらめ、近くにある物をまとめて、など",
    "仲間: 外し方と入れ方を成績で選ぶ適応的大近傍探索",
  ],
  legend: { c: "入れ直した町", s: "外した町", d: "いちばん良い回り方" },
  big: true,
  input: () => [[[1, 1], [3.4, 0.8], [6, 1.4], [8.4, 2], [8, 4.8], [6.8, 7], [4, 6.4], [1.6, 7], [0.8, 4], [3.6, 3.6], [5.6, 4.2]], 40, 3],
  main: ruin,
  check: (out: float) => near(out, 29.3891, 0.001),
};

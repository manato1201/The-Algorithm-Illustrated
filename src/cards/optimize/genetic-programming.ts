import { $, Plot, Tree, curve, f, nextRand, type Card, type int, type float, type Pt } from "../kit.ts";

function evalTree(op: int[], v: int, x: float): float {
  // 0: x, 1: 定数 1, 2: 足す, 3: 掛ける, 4: 引く。子は 2v + 1 と 2v + 2
  if (op[v] === 0) return x;
  if (op[v] === 1) return 1.0;
  const a = evalTree(op, 2 * v + 1, x), b = evalTree(op, 2 * v + 2, x);
  if (op[v] === 2) return a + b;
  if (op[v] === 3) return a * b;
  return a - b;
}
function evolve(data: float[][], tries: int, seed: int): float {
  let best = [2, 0, 1, 0, 0, 0, 0], miss = 1.0e9;
  let s = seed;
  const $ev = (v: number, x: number): number => evalTree(best, v, x), $txt = (v: number): string => (best[v] === 0 ? "x" : best[v] === 1 ? "1" : `(${$txt(2 * v + 1)} ${"＋×−"[best[v] - 2]} ${$txt(2 * v + 2)})`), $see = (say: string, at: number) => { const id: number[] = [], par: number[] = []; const go = (v: number, p: number) => { const k = id.length; id.push(v); par.push(p); if (best[v] > 1) { go(2 * v + 1, k); go(2 * v + 2, k); } }; go(0, -1); $(say, Tree("式の木", par, { c: id.indexOf(at), p: id.map((_, k) => k).filter((k) => id[k] !== at) }, { names: id.map((v) => "x1＋×−"[best[v]]) }), Plot("データと、いまの式", { box: [-2.3, -2, 2.3, 6], line: { d: [curve((x) => $ev(0, x), -2.2, 2.2, 40)] }, pt: { i: data as Pt[] } }), { 式: $txt(0), ずれの合計: f(miss) }); };
  for (let t = 0; t < tries; t++) {
    const kid: int[] = [];
    for (const v of best) kid.push(v);
    s = nextRand(s);
    const at = Math.floor(s / 64) % 7;
    s = nextRand(s);
    kid[at] = Math.floor(s / 64) % 5;
    if (t % 3 === 0) {
      s = nextRand(s);
      const at2 = Math.floor(s / 64) % 7;
      s = nextRand(s);
      kid[at2] = Math.floor(s / 64) % 5;
    }
    // いちばん下の段は、x か 1 だけ
    for (let v = 3; v < 7; v++) kid[v] = kid[v] % 2;
    let e = 0.0;
    for (const [x, y] of data) {
      const d = evalTree(kid, 0, x) - y;
      e += d * d;
    }
    if (e <= miss) {
      const $better = e < miss || t % 25 === 0;
      best = kid;
      miss = e;
      if ($better) $see(`${t + 1} 回目。節を変えると、ずれの合計が ${f(e)} になった。`, at);
    }
    if (miss < 0.0001) break;
  }
  $see(`データにぴったり合う式が育った。`, -1);
  return miss;
}

export const card: Card = {
  id: "genetic-programming",
  name: "遺伝的プログラミング",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "O(世代 × 個体 × 木の大きさ)",
  summary: "式そのものを木の形で持ち、枝を取りかえたり変えたりして、データに合う式を育てる。",
  about: [
    "数の並びを育てる方法では、式の形は人が決めておかなければならない。1992 年、コーザは、式やプログラムを木として扱い、枝ごと取りかえれば、いつでも正しい形のまま育てられることを広く示した。電気の回路など、人の特許と同じ物を自分で見つけた例もある。",
  ],
  steps: [
    "でたらめな式の木を作る",
    "データとのずれが小さい木を選ぶ",
    "枝を別の木の枝と取りかえるか、節を 1 つ変える",
    "ずれが小さくなった木を残す",
  ],
  traits: [
    "弱点: 式がどんどん長くなりやすい。長さに罰を付けて防ぐ",
    "長所: 見つかった式を、人が読める",
  ],
  legend: { c: "変えた節", d: "いまの式の線", i: "データ", p: "変えなかった節" },
  model: "1 本の木を少しずつ変える、いちばん小さな形にしている。",
  big: true,
  input: () => [[[-2, 1], [-1, -1], [0, -1], [1, 1], [2, 5]], 1500, 29],
  main: evolve,
  check: (out: float) => out < 0.01,
};

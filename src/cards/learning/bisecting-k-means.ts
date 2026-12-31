import { $, Cells, Plane, f, fill, range, sum, type Card, type int, type float, type Pt } from "../kit.ts";

function bisect(p: float[][], k: int): int[] {
  const n = p.length, group = fill(n, 0);
  let many = 1;
  const $spread: number[] = [];
  const $see = (say: string, a: number, b: number) => { const c = range(many).map((g) => { const q = p.filter((_, i) => group[i] === g); return [sum(q.map((v) => v[0])) / q.length, sum(q.map((v) => v[1])) / q.length]; }); $(say, Plane("点と組", { box: [0, 0, 8.4, 8], seg: { i: p.map((q, i) => [...q, ...c[group[i]]]) }, pt: { c: p.filter((_, i) => group[i] === a) as Pt[], p: p.filter((_, i) => group[i] === b) as Pt[], d: p.filter((_, i) => group[i] !== a && group[i] !== b) as Pt[] } }), Cells("点の組", group, { c: range(n).filter((i) => group[i] === a), p: range(n).filter((i) => group[i] === b) }), { 組の数: many }); };
  $see("全部で 1 つの組。", 0, -1);
  while (many < k) {
    // 組ごとの散らばり
    const mx = fill(many, 0.0), my = fill(many, 0.0), size = fill(many, 0), wide = fill(many, 0.0);
    for (let i = 0; i < n; i++) {
      mx[group[i]] += p[i][0];
      my[group[i]] += p[i][1];
      size[group[i]]++;
    }
    for (let i = 0; i < n; i++) {
      const g = group[i];
      wide[g] += Math.pow(p[i][0] - mx[g] / size[g], 2) + Math.pow(p[i][1] - my[g] / size[g], 2);
    }
    let g = 0;
    for (let q = 1; q < many; q++) {
      if (wide[q] > wide[g]) g = q;
    }
    $see(`散らばりが最大なのは組 ${g}(${f(wide[g], 1)})。これを分ける。`, g, -1);
    let a = 0, b = 0, far = -1.0;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (group[i] !== g || group[j] !== g) continue;
        const d = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
        if (d > far) {
          far = d;
          a = i;
          b = j;
        }
      }
    }
    let ax = p[a][0], ay = p[a][1], bx = p[b][0], by = p[b][1];
    const inside: int[] = [];
    for (let i = 0; i < n; i++) {
      if (group[i] === g) inside.push(i);
    }
    for (let t = 0; t < 5; t++) {
      let sax = 0.0, say = 0.0, sbx = 0.0, sby = 0.0, na = 0, nb = 0;
      for (const i of inside) {
        if (Math.hypot(p[i][0] - ax, p[i][1] - ay) <= Math.hypot(p[i][0] - bx, p[i][1] - by)) {
          group[i] = g;
          sax += p[i][0];
          say += p[i][1];
          na++;
        } else {
          group[i] = many;
          sbx += p[i][0];
          sby += p[i][1];
          nb++;
        }
      }
      ax = sax / na;
      ay = say / na;
      bx = sbx / nb;
      by = sby / nb;
    }
    many++;
    $see(`いちばん離れた 2 点から始めて、組 ${g} と組 ${many - 1} に分けた。`, g, many - 1);
  }
  return group;
}

export const card: Card = {
  id: "bisecting-k-means",
  name: "二分 k 平均法",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "O(データ × 分ける回数)",
  summary: "全体を 1 つの組として始め、いちばん散らばった組を 2 つに分けることをくり返して、k 個の組にする。",
  about: [
    "ふつうの k 平均法は、初めの中心の選び方が悪いと、おかしな分け方のまま止まる。2000 年、スタインバックたちは、文書を分ける実験で、2 つに分けるだけの簡単な問題をくり返す方が、質がそろい、しかも速いことを示した。分けた順番が、そのまま木の形の分類になる。",
  ],
  steps: [
    "全部を 1 つの組にする",
    "散らばり(重心からの距離の 2 乗の合計)が最大の組を選ぶ",
    "その中のいちばん離れた 2 点から始めて、2 つに分ける",
    "組の数が k になるまでくり返す",
  ],
  traits: [
    "おまけ: 組の親子の関係も分かる",
  ],
  legend: { c: "分けた片方", p: "分けたもう片方", d: "ほかの組", i: "重心への線" },
  input: () => [[[1, 1], [1.6, 1.8], [2.2, 0.9], [1.2, 6], [2, 6.8], [2.4, 5.8], [6.4, 6.2], [7.2, 5.6], [6.8, 7], [6.2, 1.4], [7, 2.2], [7.4, 1]], 4],
  main: bisect,
  check: (out: int[]) => new Set(out).size === 4 && [0, 3, 6, 9].every((s) => out[s] === out[s + 1] && out[s] === out[s + 2]),
};

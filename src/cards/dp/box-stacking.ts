import { $, Plane, Table, fill, sortBy, type Card, type int } from "../kit.ts";

function tallest(boxes: int[][]): int {
  const all: int[][] = []; // [高さ, 縦, 横]
  for (const [a, b, c] of boxes) {
    all.push([a, Math.min(b, c), Math.max(b, c)]);
    all.push([b, Math.min(a, c), Math.max(a, c)]);
    all.push([c, Math.min(a, b), Math.max(a, b)]);
  }
  sortBy(all, (r) => -r[1] * r[2]);
  const n = all.length, best = fill(n, 0), under = fill(n, -1);
  let top = 0;
  const $tower = (i: number) => { const r: number[] = []; for (let k = i; k >= 0; k = under[k]) r.unshift(k); return r; };
  const $see = (say: string, i: number, done: boolean) => { let y = 0; const t = $tower(i); $(say, Table("置き方(底の広い順)", all.map((r, k) => [...r, best[k] || ""]), { [done ? "d" : "c"]: [[i, 3]], p: under[i] >= 0 && !done ? [[under[i], 3]] : [] }, undefined, ["高さ", "縦", "横", "塔の高さ"]), Plane("塔(横から見た形)", { box: [-5, 0, 5, 24], poly: { [done ? "d" : "p"]: t.map((k) => { const y0 = y; y += all[k][0]; const w = all[k][2] / 2; return [[-w, y0], [w, y0], [w, y], [-w, y]] as [number, number][]; }) } })); };
  for (let i = 0; i < n; i++) {
    best[i] = all[i][0];
    for (let j = 0; j < i; j++) {
      if (all[i][1] < all[j][1] && all[i][2] < all[j][2] && best[j] + all[i][0] > best[i]) {
        best[i] = best[j] + all[i][0];
        under[i] = j;
      }
    }
    if (best[i] > best[top]) top = i;
    $see(under[i] < 0 ? `${i} 番は、載せられる相手がない。高さ ${best[i]} だけの塔。` : `${i} 番は ${under[i]} 番の塔の上に載せると、いちばん高い。全部で ${best[i]}。`, i, false);
  }
  $see(`いちばん高い塔は ${best[top]}。`, top, true);
  return best[top];
}

export const card: Card = {
  id: "box-stacking",
  name: "箱の積み上げ",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(箱²)",
  summary: "縦も横も下より小さい箱だけを上に載せられるとき、いちばん高い積み方を、底の広い順に並べて求める。",
  about: [
    "箱を回して使ってよく、上の箱は下の箱より縦も横も小さくなければならない。積む順番を全部試すと、箱が増えるとすぐに終わらなくなる。底の面積の広い順に並べれば、上に載るのは必ず後ろの箱になり、「最長の増加列」とそっくりの形に変わる。",
  ],
  steps: [
    "箱ごとに、置き方を 3 通り作る(高さをどの辺にするか)",
    "底の広い順に並べる",
    "箱 i をいちばん上にした最大の高さ = 自分の高さ + 載せられる下の箱の最大",
    "全体の最大が答え",
  ],
  traits: [
    "注意: 縦と横の両方が小さくないと載らない",
    "復元: どの箱の上に載せたかを覚えておけば、積み方も分かる",
  ],
  legend: { c: "いま決める箱", p: "載せる相手", d: "答えの塔" },
  input: () => [[[4, 6, 7], [1, 2, 3], [4, 5, 6]]],
  main: tallest,
  check: (out: int) => out === 18,
};

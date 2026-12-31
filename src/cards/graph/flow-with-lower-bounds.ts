import { $, Graph, INF, Table, copy2, fill, grid, range, sum, type Card, type int } from "../kit.ts";

function lowerBoundFlow(n: int, edges: int[][]): int[] {
  const s = n, t = n + 1, cap = grid(n + 2, n + 2, 0), extra = fill(n, 0), out: int[] = [];
  for (const [a, b, lo, hi] of edges) {
    cap[a][b] += hi - lo;
    extra[b] += lo;
    extra[a] -= lo;
  }
  const first = copy2(cap);
  let need = 0;
  const $f = edges.map((e) => e[2]), $see = (say: string, m: object, e: number[], ok = false) => $(say, Graph("網(辺の数はいまの流れ)", n, edges.map(([a, b], i) => [a, b, $f[i]]), m, ok ? { d: range(edges.length) } : { c: e }, { dir: true, sub: extra.map((v) => (v > 0 ? `余り ${v}` : v < 0 ? `不足 ${-v}` : "")), xy: [[0.05, 0.5], [0.35, 0.1], [0.35, 0.9], [0.65, 0.1], [0.95, 0.6]] }), Table("辺ごとの約束", edges.map(([a, b, lo, hi], i) => [`${a}→${b}`, lo, $f[i], hi]), ok ? { d: edges.map((_, i) => [i, 2]) } : { c: e.map((i) => [i, 2]) }, undefined, ["辺", "下限", "いま", "上限"]));
  $see("まず、下限の分を先に流す。点ごとに、入りと出が食い違う。", { p: range(n).filter((v) => extra[v] > 0), s: range(n).filter((v) => extra[v] < 0) }, []);
  for (let v = 0; v < n; v++) {
    if (extra[v] > 0) {
      cap[s][v] = extra[v];
      need += extra[v];
    } else cap[v][t] = -extra[v];
  }
  while (true) {
    const from = fill(n + 2, -1), queue = [s];
    from[s] = s;
    while (queue.length > 0) {
      const v = queue.shift()!;
      for (let w = 0; w < n + 2; w++) {
        if (from[w] < 0 && cap[v][w] > 0) {
          from[w] = v;
          queue.push(w);
        }
      }
    }
    if (from[t] < 0) break;
    let push = INF, v = t;
    const $p: number[] = [];
    while (v !== s) {
      push = Math.min(push, cap[from[v]][v]);
      v = from[v];
      $p.unshift(v);
    }
    v = t;
    while (v !== s) {
      cap[from[v]][v] -= push;
      cap[v][from[v]] += push;
      v = from[v];
    }
    need -= push;
    const $w = $p.filter((q) => q < n), $u = $f.splice(0, $f.length, ...edges.map(([a, b, lo]) => lo + Math.max(0, first[a][b] - cap[a][b]))), $x = (extra[$w[0]] -= push), $y = (extra[$w[$w.length - 1]] += push);
    $see(`余っている ${$w[0]} から、足りない ${$w[$w.length - 1]} へ ${push} 流して埋める。`, { p: $w[0], s: $w[$w.length - 1] }, edges.map(([a, b], i) => ($w.some((q, k) => k > 0 && $w[k - 1] === a && q === b) ? i : -1)).filter((i) => i >= 0));
  }
  if (need > 0) return out;
  for (const e of edges) out.push(e[2] + Math.max(0, first[e[0]][e[1]] - cap[e[0]][e[1]]));
  $see("どの点も、入りと出がそろった。全部の辺が、下限と上限の間に収まっている。", { }, [], true);
  return out;
}

export const card: Card = {
  id: "flow-with-lower-bounds",
  name: "下限つきの流れ",
  category: "グラフ",
  sub: "最大流・マッチング",
  cost: "最大流を 1 回",
  summary: "「少なくともこれだけは流す」という約束のある網を、余りと足りない分を埋める普通の最大流に直して、できるかを調べる。",
  about: [
    "「どの係も最低 2 人は置く」のように、上限だけでなく下限もある割り当ては多い。下限の分は先に流したことにしてしまい、点ごとの入りと出の食い違いを、新しい入り口と出口で埋める。全部埋まれば約束を守る流れがあり、埋まらなければ無いと分かる。",
  ],
  steps: [
    "それぞれの辺に、下限の分を先に流しておく",
    "点ごとに、入りすぎた分・足りない分を計算する",
    "余った点へは新しい入り口から、足りない点からは新しい出口へつなぐ",
    "残りの太さで最大流を流し、全部埋まれば成功",
  ],
  traits: [
    "答え: 下限 + 後から流した分",
    "もとの入り口と出口があるとき: 出口から入り口へ、無限の太さの辺を足す",
  ],
  legend: { c: "いま流した道", p: "余っている点", s: "足りない点", d: "約束を守れた辺" },
  input: () => [5, [[0, 1, 3, 5], [0, 2, 1, 4], [1, 2, 0, 3], [1, 3, 1, 4], [2, 4, 4, 7], [3, 4, 0, 5], [4, 0, 2, 12], [3, 2, 0, 2]]],
  main: lowerBoundFlow,
  check: (out: int[], _n: int, edges: int[][]) => out.length === 8 && edges.every(([, , lo, hi], i) => out[i] >= lo && out[i] <= hi) && range(5).every((v) => sum(edges.map(([a, b], i) => (b === v ? out[i] : 0) - (a === v ? out[i] : 0))) === 0),
};

import { $, Cells, Graph, fill, range, sorted, type Card, type int, type Pt } from "../kit.ts";

function feedbackArcs(n: int, edges: int[][]): int[] {
  const front: int[] = [], tail: int[] = [], gone = fill(n, 0);
  const $xy: Pt[] = [[0.08, 0.2], [0.3, 0.75], [0.36, 0.2], [0.62, 0.2], [0.6, 0.78], [0.9, 0.6], [0.8, 0.05]], $see = (say: string, c: number) => { const $t = [...tail].reverse(), all = [...front, ...$t], pos = range(n).map((v) => all.indexOf(v)), back = edges.flatMap(([u, v], i) => (pos[u] >= 0 && pos[v] >= 0 && pos[u] > pos[v] ? [i] : [])); $(say, Graph("頼り合い", n, edges.map(([u, v]) => [u, v] as [number, number]), { c, d: all.filter((v) => v !== c) }, { s: back, p: all.length === n ? range(edges.length).filter((i) => !back.includes(i)) : [] }, { dir: true, xy: $xy }), Cells("並び", [...front, ...fill(n - all.length, "" as unknown as number), ...$t], c >= 0 ? { c: front.includes(c) ? front.indexOf(c) : n - $t.length + $t.indexOf(c) } : { d: range(n) }), { 戻る辺: back.length }); };
  for (let t = 0; t < n; t++) {
    const outs = fill(n, 0), ins = fill(n, 0);
    for (const [u, v] of edges) {
      if (gone[u] === 0 && gone[v] === 0) {
        outs[u]++;
        ins[v]++;
      }
    }
    let pick = -1, kind = 0;
    for (let v = 0; v < n; v++) {
      if (gone[v] === 1) continue;
      const k = outs[v] === 0 ? 3 : ins[v] === 0 ? 2 : 1;
      if (pick < 0 || k > kind || (k === kind && outs[v] - ins[v] > outs[pick] - ins[pick])) {
        pick = v;
        kind = k;
      }
    }
    gone[pick] = 1;
    if (kind === 3) tail.push(pick);
    else front.push(pick);
    $see(kind === 3 ? `点 ${pick} から出る辺はない。後ろの列の先頭に置く。` : kind === 2 ? `点 ${pick} に入る辺はない。前の列に足す。` : `点 ${pick} は、出る ${outs[pick]} − 入る ${ins[pick]} = ${outs[pick] - ins[pick]} が最大。前の列に足す。`, pick);
  }
  tail.reverse();
  for (const v of tail) front.push(v);
  const $z = tail.splice(0);
  $see("赤い辺を消せば、輪がなくなり、左から順に片付けられる。", -1);
  return front;
}

export const card: Card = {
  id: "greedy-feedback-arc-set",
  name: "輪をなくす辺を選ぶ(並べて戻る辺)",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(点 + 辺)",
  summary: "出る辺の多い点を前へ、入る辺の多い点を後ろへ並べ、後ろから前へ戻る辺を少なくする。戻る辺を消すと、輪がなくなる。",
  about: [
    "仕事の頼り合いに輪があると、順番を決められない。消す辺を最も少なくするのはとても難しい問題だが、1993 年、イーズたちは、出入りの差で並べるだけの速い方法でも、戻る辺が半分よりかなり少なくなることを示した。図をきれいな段に並べて描く道具の、最初の手順として使われている。",
  ],
  steps: [
    "出る辺のない点は、後ろの列の先頭へ",
    "入る辺のない点は、前の列の最後へ",
    "どちらもなければ、「出る − 入る」が最大の点を前へ",
    "後ろから前へ向かう辺が、消す辺になる",
  ],
  traits: [
    "保証: 戻る辺は、多くても 辺 ÷ 2 − 点 ÷ 6",
    "向き: 消す代わりに裏返しても、輪はなくなる",
  ],
  legend: { c: "いま並べた点", d: "並べ終わった点", s: "戻る辺", p: "前へ進む辺" },
  input: () => [7, [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 3], [5, 6], [1, 4], [6, 2]]],
  main: feedbackArcs,
  check: (out: int[], _n: int, edges: int[][]) => (() => { const pos = range(7).map((v) => out.indexOf(v)); return sorted(out).every((v, i) => v === i) && edges.filter(([u, v]) => pos[u] > pos[v]).length <= 3; })(),
};

import { $, Cells, Graph, circleXY, eq, fill, range, type Card, type int } from "../kit.ts";

function permutationPower(p: int[], times: int): int[] {
  const n = p.length, out = fill(n, -1);
  for (let s = 0; s < n; s++) {
    if (out[s] >= 0) continue;
    const ring = [s];
    let v = p[s];
    while (v !== s) {
      ring.push(v);
      v = p[v];
    }
    const go = times % ring.length;
    const $see = (say: string) => $(say, Graph("行き先の矢印", n, p.map((q, i) => [i, q] as [number, number]).filter(([a, b]) => a !== b), { c: ring, d: range(n).filter((i) => out[i] >= 0 && !ring.includes(i)) }, { p: p.map((q, i) => [i, q]).filter(([a, b]) => a !== b).flatMap(([a], k) => (ring.includes(a) ? [k] : [])) }, { dir: true, xy: circleXY(n) }), Cells("くり返した後の行き先", out.map((x) => (x < 0 ? "" : x)), { d: range(n).filter((i) => out[i] >= 0) }));
    $see(`${s} からたどると、${ring.join(" → ")} → ${s} で戻る。長さ ${ring.length} の輪。`);
    for (let i = 0; i < ring.length; i++) out[ring[i]] = ring[(i + go) % ring.length];
    $see(`${times} を ${ring.length} で割った余りは ${go}。輪の上を ${go} つ進めば済む。`);
  }
  return out;
}

export const card: Card = {
  id: "permutation-cycle-power",
  name: "並べ替えを何回もくり返す",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n)",
  summary: "同じ並べ替えを何億回くり返した結果を、並べ替えを「輪」に分けて、輪の長さで割った余りだけ進めることで一気に求める。",
  about: [
    "どんな並べ替えも、いくつかの輪に分かれる。長さ 3 の輪は、3 回で必ず元に戻る。だから何回くり返しても、余りの分だけ進めばよい。全部が元に戻るまでの回数は、輪の長さの最小公倍数になる。カードを切り混ぜて元に戻る回数も、これで分かる。",
  ],
  steps: [
    "まだ見ていない所から、行き先をたどる",
    "元の所に戻ったら、輪が 1 つできる",
    "回数を輪の長さで割った余りだけ、輪の上を進める",
  ],
  traits: [
    "元に戻るまで: 輪の長さの最小公倍数",
  ],
  legend: { c: "いまの輪", d: "行き先が決まった所", p: "たどる矢印" },
  input: () => [[2, 4, 5, 6, 1, 0, 7, 3, 8], 1000000001],
  main: permutationPower,
  check: (out: int[], p: int[], times: int) => (() => { const lap = 6; let v = range(9); for (let i = 0; i < times % lap; i++) v = v.map((x) => p[x]); return eq(out, v); })(),
};

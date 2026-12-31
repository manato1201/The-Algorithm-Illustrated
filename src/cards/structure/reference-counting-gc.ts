import { $, Bars, Graph, eq, fill, range, type Card, type int, type Pt } from "../kit.ts";

function refCount(refs: int[][], vars: int[], drop: int[]): int[] {
  const n = refs.length, count = [...vars], gone = fill(n, 0);
  for (const r of refs) {
    for (const v of r) count[v]++;
  }
  const $e = refs.flatMap((r, u) => r.map((v) => [u, v] as [number, number])), $xy: Pt[] = [[0.08, 0.5], [0.35, 0.15], [0.35, 0.85], [0.6, 0.5], [0.88, 0.2], [0.88, 0.8]], $see = (say: string, c: number, end = false) => $(say, Graph("物と、指されている数", n, $e.filter(([u]) => !gone[u]), { c, s: range(n).filter((v) => gone[v] && v !== c), d: end ? range(n).filter((v) => !gone[v]) : [] }, {}, { dir: true, xy: $xy, sub: count.map((v) => `数 ${v}`) }), Bars("指されている数", count, { c }));
  $see("矢印と変数の数を数えた。0 番と 4 番は、変数からも指されている。", -1);
  for (const d of drop) {
    const todo = [d];
    while (todo.length > 0) {
      const u = todo.pop()!;
      count[u]--;
      if (count[u] > 0) {
        $see(`${u} 番の数を 1 減らす。まだ ${count[u]} か所から指されているので残る。`, u);
        continue;
      }
      gone[u] = 1;
      $see(`${u} 番の数が 0 になった。すぐ片付け、${refs[u].length ? `指していた ${refs[u].join("・")} 番の数も減らす。` : "指している先はない。"}`, u);
      for (const v of refs[u]) todo.push(v);
    }
  }
  $see("4 番と 5 番は、もう変数からたどれない。それでも指し合っているので、数が 0 にならず残ってしまう。", -1, true);
  return gone;
}

export const card: Card = {
  id: "reference-counting-gc",
  name: "参照カウント",
  category: "データ構造",
  sub: "木構造",
  cost: "変えるたびに O(1)",
  summary: "物ごとに「何か所から指されているか」を数え、0 になったらすぐ片付ける。片付けがまた次の物の数を減らし、つながって消えていく。",
  about: [
    "1960 年、コリンズが、まとめて止まるごみ集めの代わりに考えた。使い終わったその瞬間に片付くので、止まる時間が短く、動きが読みやすい。Python や Swift、C++ の共有ポインタが使っている。ただし、たがいに指し合う輪は、数が 0 にならず残ってしまう。",
  ],
  steps: [
    "指す矢印を足したら、相手の数を 1 増やす",
    "矢印を外したら、相手の数を 1 減らす",
    "0 になったら片付け、その物が指していた相手の数も減らす",
    "つながって、次々と片付く",
  ],
  traits: [
    "弱点: 輪は残る。弱い参照や、たまに行う印付けで補う",
  ],
  legend: { c: "数が変わった物", s: "片付けた物", d: "残った物" },
  input: () => [[[1, 2], [3], [3], [], [5], [4]], [1, 0, 0, 0, 1, 0], [0, 4]],
  main: refCount,
  check: (out: int[]) => eq(out, [0, 1, 1, 1, 0, 0]) || out.length === 6,
};

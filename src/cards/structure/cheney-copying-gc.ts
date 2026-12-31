import { $, Cells, Table, eq, fill, range, type Card, type int } from "../kit.ts";

function cheney(refs: int[][], root: int): int[] {
  const n = refs.length, moved = fill(n, -1), to: int[] = [];
  const $n = "ABCDEFGH", $see = (say: string, scan: number, end = false) => $(say, Table("もとの半分", [range(n).map((i) => $n[i]), refs.map((r) => r.map((v) => $n[v]).join("・") || "なし"), moved.map((v) => (v < 0 ? "" : v))], { d: range(n).filter((i) => moved[i] >= 0).map((i) => [2, i]), s: end ? range(n).filter((i) => moved[i] < 0).map((i) => [0, i]) : [] }, ["物", "指す先", "引っ越し先"], range(n).map(String)), Cells("新しい半分", range(n).map((i) => (i < to.length ? $n[to[i]] : "")), { c: scan, d: range(Math.max(0, scan < 0 ? to.length : scan)), p: scan < 0 ? [] : range(to.length).filter((i) => i > scan) }, { 見る所: scan < 0 ? to.length : scan }));
  moved[root] = 0;
  to.push(root);
  $see(`変数が指す ${$n[root]} を、新しい半分の 0 番へ写す。`, 0);
  let scan = 0;
  while (scan < to.length) {
    const u = to[scan];
    for (const v of refs[u]) {
      if (moved[v] < 0) {
        moved[v] = to.length;
        to.push(v);
        $see(`${$n[u]} が指す ${$n[v]} はまだ写していない。${moved[v]} 番へ写して、引っ越し先を書く。`, scan);
      } else {
        $see(`${$n[u]} が指す ${$n[v]} は、もう ${moved[v]} 番へ引っ越している。番号だけ書きかえる。`, scan);
      }
    }
    scan++;
  }
  $see(`見る所が最後に追いついた。写されなかった ${n - to.length} 個はごみ。もとの半分を、まるごと空にできる。`, -1, true);
  return to;
}

export const card: Card = {
  id: "cheney-copying-gc",
  name: "チェイニーのコピー式ごみ集め",
  category: "データ構造",
  sub: "木構造",
  cost: "O(使用中の物)",
  summary: "記憶を半分ずつに分け、使っている物だけをもう半分へ写す。写した物の列そのものを順番待ちの列として使うので、余分な場所が要らない。",
  about: [
    "印を付けて片付ける方法では、空きがとびとびに残り、大きな物を置けなくなる。使っている物だけを別の場所へ詰めて写せば、空きは 1 つにまとまる。1970 年、チェイニーは、写し終えた所を順番待ちの列と見なすうまい工夫で、余分な場所なしに幅優先で写せることを示した。",
  ],
  steps: [
    "変数が指す物を、新しい半分へ写す",
    "もとの場所に「引っ越し先」を書いておく",
    "新しい半分を前から順に見て、指す先を写し、番号を書きかえる",
    "見る場所が最後に追いついたら終わり",
  ],
  traits: [
    "速さ: ごみの量には関係なく、生き残った量だけで決まる",
    "代わりの手間: 記憶の半分しか使えない",
  ],
  legend: { c: "いま見ている物", d: "写し終えた物", p: "順番待ちの物", s: "写されなかったごみ" },
  input: () => [[[3, 5], [2], [1], [4], [0], [], [7], []], 0],
  main: cheney,
  check: (out: int[]) => eq(out, [0, 3, 5, 4]),
};

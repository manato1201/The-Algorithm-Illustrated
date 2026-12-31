import { $, Cells, Plane, eq, fill, range, sortBy, type Card, type int } from "../kit.ts";

function solve(p: int[][], l: int, r: int, out: int[]): void {
  if (r - l < 2) return;
  const m = Math.floor((l + r) / 2);
  solve(p, l, m, out);
  solve(p, m, r, out);
  const a = range(r - l);
  for (let i = 0; i < a.length; i++) a[i] += l;
  sortBy(a, (i) => p[i][0]);
  const row = fill(10, 0);
  for (const i of a) {
    if (i < m) row[p[i][1]]++;
    else {
      for (let y = 0; y < p[i][1]; y++) out[i] += row[y];
      $(`前半 ${l}〜${m - 1} から後半 ${i} 番への影響。左下にある前半の点を足して、いま ${out[i]} 個。`, Plane("点(数字は時刻)", { box: [0, 0, 8.5, 8.5], pt: { i: p.filter((_, k) => k < l || k >= r), p: range(l, m).map((k) => p[k]), c: [p[i]] }, poly: { p: [[[0, 0], [p[i][0], 0], p[i], [0, p[i][1]]]] }, text: p.map((q, k) => [q[0] + 0.35, q[1] + 0.35, String(k)]) }), Cells("いままでに数えた個数", out, { c: i }));
    }
  }
}
function countDominated(p: int[][]): int[] {
  const out = fill(p.length, 0);
  solve(p, 0, p.length, out);
  $("自分より前に来て、左下にある点の数が、全部求まった。", Cells("いままでに数えた個数", out, { d: range(p.length) }));
  return out;
}

export const card: Card = {
  id: "cdq-divide-and-conquer",
  name: "CDQ 分割統治",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n log² n)",
  summary: "時刻の順の出来事を半分に分け、「前半が後半に与える影響」だけを、並べ替えながらまとめて数える。",
  about: [
    "「x も y も時刻も自分より小さいものの個数」のような 3 つの条件は、木を何重にも重ねると複雑になる。中国の競技者、陳丹琦が 2008 年に広めたこの方法は、時刻で半分に切り、前半から後半への影響だけを数える。1 つの条件が自然に消えて、2 つの条件の問題になる。",
  ],
  steps: [
    "出来事を前半と後半に分け、それぞれの中を先に解く",
    "前半の点が、後半の点に与える影響を数える",
    "x の順にたどりながら、y の数を表に足して数える",
  ],
  traits: [
    "計算量: 表をフェニック木にすると O(n log² n)",
    "条件: 質問を先に全部もらえること",
  ],
  legend: { c: "後半の点", p: "数えられた前半の点", d: "答えの決まった点" },
  input: () => [[[2, 3], [5, 1], [4, 6], [6, 4], [1, 5], [7, 7], [3, 2]]],
  main: countDominated,
  check: (out: int[], p: int[][]) => eq(out, p.map(([x, y], i) => p.slice(0, i).filter(([a, b]) => a < x && b < y).length)),
};

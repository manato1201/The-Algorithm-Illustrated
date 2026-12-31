import { $, Plane, range, sortBy, type Card, type int } from "../kit.ts";

function cutChocolate(down: int[], across: int[]): int {
  const a = [...down], b = [...across];
  sortBy(a, (x) => -x);
  sortBy(b, (x) => -x);
  let i = 0, j = 0, out = 0;
  const $v: number[] = [], $h: number[] = [], $pos = (list: number[], cost: number, used: number[]) => list.findIndex((x, k) => x === cost && !used.includes(k));
  while (i < a.length || j < b.length) {
    const $n = [$v.slice(), $h.slice()];
    if (j === b.length || (i < a.length && a[i] >= b[j])) {
      out += a[i] * (j + 1);
      const $k = $v.push($pos(down, a[i], $v));
      i++;
    } else {
      out += b[j] * (i + 1);
      const $k = $h.push($pos(across, b[j], $h));
      j++;
    }
    const $isV = $v.length > $n[0].length, $line = (k: number, vert: boolean) => (vert ? [k + 1, 0, k + 1, 4] : [0, k + 1, 6, k + 1]);
    $($isV ? `縦の線(値段 ${a[i - 1]})を切る。横に ${j + 1} つに分かれているので、${a[i - 1]} × ${j + 1}。` : `横の線(値段 ${b[j - 1]})を切る。縦に ${i + 1} つに分かれているので、${b[j - 1]} × ${i + 1}。`, Plane("チョコレート", { box: [-0.7, -0.5, 6.3, 4.6], poly: { i: [[[0, 0], [6, 0], [6, 4], [0, 4]]] }, seg: { p: [...range(5).filter((k) => !$v.includes(k)).map((k) => $line(k, true)), ...range(3).filter((k) => !$h.includes(k)).map((k) => $line(k, false))], d: [...$n[0].map((k) => $line(k, true)), ...$n[1].map((k) => $line(k, false))], c: [$isV ? $line($v[$v.length - 1], true) : $line($h[$h.length - 1], false)] }, text: [...down.map((v, k) => [k + 1, 4.25, `${v}`] as [number, number, string]), ...across.map((v, k) => [-0.4, k + 1, `${v}`] as [number, number, string])] }), { 合計: out });
  }
  return out;
}

export const card: Card = {
  id: "chocolate-cutting",
  name: "チョコレートを切る順番",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n log n)",
  summary: "線ごとに値段の違う板を全部切り離すとき、高い線から先に切ると、かかる値段がいちばん安くなる。",
  about: [
    "横に 1 回切ると、縦の線は 2 つの板に分かれて、2 回切らなければならなくなる。だから値段の高い線は、かけらが少ないうちに切ってしまいたい。となりどうしの順番を入れ替えて比べるだけで正しさを示せるので、「入れ替えの証明」の入門としてよく出される。",
  ],
  steps: [
    "縦と横の線の値段を、高い順に並べる",
    "高い方の線を 1 本選んで切る",
    "横に切る値段は、いまの縦の分かれた数を掛ける",
    "全部切るまでくり返す",
  ],
  traits: [
    "注意: 切る回数でなく、値段の合計を考えている",
  ],
  legend: { c: "いま切る線", d: "切り終わった線", p: "残っている線" },
  input: () => [[2, 1, 3, 1, 4], [4, 1, 2]],
  main: cutChocolate,
  check: (out: int) => out === 42,
};

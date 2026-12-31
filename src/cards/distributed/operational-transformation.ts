import { $, Cells, chr, range, str, type Card, type int, type bool } from "../kit.ts";

function shift(a: int[], b: int[], first: bool): int[] {
  // 操作 a を、先に当てた b の分だけずらす。[1 = 入れる / 0 = 消す, 場所, 文字]
  if (b[0] === 1 && (b[1] < a[1] || (b[1] === a[1] && (a[0] === 0 || !first)))) return [a[0], a[1] + 1, a[2]];
  if (b[0] === 0 && b[1] < a[1]) return [a[0], a[1] - 1, a[2]];
  return [a[0], a[1], a[2]];
}
function edit(text: str, op: int[]): str {
  if (op[0] === 1) return text.slice(0, op[1]) + chr(op[2]) + text.slice(op[1]);
  return text.slice(0, op[1]) + text.slice(op[1] + 1);
}
function transform(text: str, left: int[][], right: int[][]): str[][] {
  const out: str[][] = [], $n = (o: number[]) => (o[0] ? `${o[1]} に「${String.fromCharCode(o[2])}」を入れる` : `${o[1]} を消す`);
  for (let i = 0; i < left.length; i++) {
    const a = left[i], b = right[i];
    const $c = (o: number[], t: string) => [...t].length && o[0] ? { c: o[1] } : {};
    $(`${i + 1} 組目。A さんは「${$n(a)}」、B さんは「${$n(b)}」を同時に行う。`, Cells("A さんの文章", [...text], a[0] ? {} : { s: a[1] }), Cells("B さんの文章", [...text], b[0] ? {} : { s: b[1] }));
    let mine = edit(text, a), yours = edit(text, b);
    $("自分の操作は、すぐに当てる。ここでは 2 人の文章が違う。", Cells("A さんの文章", [...mine], $c(a, mine)), Cells("B さんの文章", [...yours], $c(b, yours)));
    const b2 = shift(b, a, false), a2 = shift(a, b, true);
    mine = edit(mine, b2);
    yours = edit(yours, a2);
    $(`相手の操作をずらして当てる。A さんの所では「${$n(b2)}」、B さんの所では「${$n(a2)}」。同じ文章になった。`, Cells("A さんの文章", [...mine], { d: range(mine.length).filter((k) => !b2[0] || k !== b2[1]), ...$c(b2, mine) }), Cells("B さんの文章", [...yours], { d: range(yours.length).filter((k) => !a2[0] || k !== a2[1]), ...$c(a2, yours) }));
    out.push([mine, yours]);
  }
  return out;
}

export const card: Card = {
  id: "operational-transformation",
  name: "操作変換(OT)",
  category: "分散システム",
  sub: "データ分散・整合性",
  cost: "変換 1 回が O(1)",
  summary: "同時に行われた編集の「場所の番号」を、相手の編集の分だけずらしてから当てはめ、2 人の文章を同じにする。",
  about: [
    "1989 年、エリスとギブスは、離れた人が同じ文章を同時に直す仕組みを作り、相手の操作をそのまま当てると場所がずれることに気付いた。そこで、操作の番号を直してから当てる方法を考えた。のちに、ブラウザで使う共同編集の文書にも採り入れられた。",
  ],
  steps: [
    "自分の操作は、待たずにすぐ当てる",
    "相手の操作が届いたら、自分の操作の分だけ場所をずらす",
    "ずらした操作を当てる",
  ],
  traits: [
    "守る式: A の後に「ずらした B」 = B の後に「ずらした A」",
    "弱点: 操作の種類や人数が増えると、ずらし方がとても難しくなる",
  ],
  legend: { c: "いま入れた文字", s: "次に消える文字", d: "そろった文章" },
  input: () => ["PLAN", [[1, 2, 73], [0, 3, 0], [1, 0, 65], [1, 4, 90]], [[1, 0, 88], [1, 1, 89], [0, 1, 0], [0, 2, 0]]],
  main: transform,
  check: (out: str[][]) => out.every((p) => p[0] === p[1]),
};

import { $, Cells, Table, chars, grid, range, str, text, type Card } from "../kit.ts";

function assemble(read: str[]): str {
  let part = [...read];
  while (part.length > 1) {
    const n = part.length;
    let bi = 0, bj = 1, best = -1;
    const $m = grid(n, n, null as number | null);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const a = chars(part[i]), b = chars(part[j]);
        let k = Math.min(a.length, b.length);
        while (k > 0 && text(a.slice(a.length - k, a.length)) !== text(b.slice(0, k))) k--;
        $m[i][j] = k;
        if (k > best) {
          best = k;
          bi = i;
          bj = j;
        }
      }
    }
    $(`いちばん長く重なるのは、${bi} の後ろと ${bj} の前の ${best} 文字。`, Cells("断片", part, { c: [bi, bj] }), Table("重なりの長さ(縦の後ろ × 横の前)", $m, { c: [[bi, bj]] }, range(n).map(String), range(n).map(String)));
    const tail = chars(part[bj]);
    const made = part[bi] + text(tail.slice(best, tail.length));
    const next: str[] = [];
    for (let i = 0; i < n; i++) {
      if (i !== bi && i !== bj) next.push(part[i]);
    }
    next.push(made);
    part = next;
    $(`重なりを 1 つにして、つないだ。`, Cells("断片", part, { d: part.length - 1 }));
  }
  return part[0];
}

export const card: Card = {
  id: "greedy-superstring-assembly",
  name: "貪欲な最短共通超文字列",
  category: "バイオインフォマティクス",
  sub: "ゲノムアセンブリ",
  cost: "O(n² × 長さ)",
  summary: "いちばん長く重なる 2 つの断片をつなぐことをくり返し、もとの長い配列を組み立てる。",
  about: [
    "DNA は一度に短い断片しか読めない。もとの長い並びに戻すには、端の重なりを手がかりにつなぐ。最短の答えを正確に求めるのは難しいが、いちばん長く重なる組から順につなぐだけで、多くの場合うまくいく。1990 年代のゲノム解読の道具も、この考えを土台にしていた。",
  ],
  steps: [
    "すべての断片の組で、端の重なりの長さを求める",
    "いちばん長く重なる組を 1 つにつなぐ",
    "1 本になるまでくり返す",
  ],
  traits: [
    "保証: 最短の 4 倍以内(2 倍以内と予想されている)",
    "弱点: 同じ並びのくり返しがあると、つなぎ間違える",
  ],
  legend: { c: "つないだ組", p: "重なりの長さ", d: "できた配列" },
  input: () => [["ATTAGACC", "GACCTGCC", "TGCCGGAA", "CCGGAATA"]],
  main: assemble,
  check: (out: str) => out === "ATTAGACCTGCCGGAATA",
};

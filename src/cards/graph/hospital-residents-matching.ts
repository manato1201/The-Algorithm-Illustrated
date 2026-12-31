import { $, Cells, Table, fill, range, type Card, type int } from "../kit.ts";

function assign(wish: int[][], rank: int[][], seats: int[]): int[] {
  const n = wish.length, at = fill(n, -1), next = fill(n, 0), free: int[] = [];
  for (let i = n - 1; i >= 0; i--) free.push(i);
  const $see = (c: number) => Table("病院ごとの仮の受け入れ", seats.map((q, h) => range(3).map((k) => { const w = range(n).filter((i) => at[i] === h); return k < q ? (w[k] === undefined ? "空き" : `医${w[k]}`) : null; })), { d: seats.flatMap((q, h) => range(n).filter((i) => at[i] === h).slice(0, q).map((i, k) => [h, k, i]).filter((e) => e[2] !== c)) }, seats.map((_, h) => `病院${h}`));
  while (free.length > 0) {
    const i = free.pop()!;
    if (next[i] >= wish[i].length) continue;
    const h = wish[i][next[i]];
    next[i]++;
    at[i] = h;
    let count = 0, worst = -1;
    for (let k = 0; k < n; k++) {
      if (at[k] === h) {
        count++;
        if (worst < 0 || rank[h].indexOf(k) > rank[h].indexOf(worst)) worst = k;
      }
    }
    if (count > seats[h]) {
      at[worst] = -1;
      free.push(worst);
      $(`医${i} が病院${h} に申し込む。定員を超えたので、順位の低い医${worst} が断られた。`, Table("研修医の希望", wish, { c: [[i, next[i] - 1]], s: [[worst, next[worst] - 1]] }, wish.map((_, k) => `医${k}`)), $see(i));
    } else $(`医${i} が病院${h} に申し込み、仮に受け入れられた。`, Table("研修医の希望", wish, { c: [[i, next[i] - 1]] }, wish.map((_, k) => `医${k}`)), $see(i));
  }
  $("申し込む人がいなくなったので、仮の受け入れが本決まりになる。", $see(-1), Cells("配属先", at.map((h) => (h < 0 ? "なし" : `病院${h}`)), { d: range(n) }));
  return at;
}

export const card: Card = {
  id: "hospital-residents-matching",
  name: "研修医の割り当て",
  category: "グラフ",
  sub: "最大流・マッチング",
  cost: "O(希望の総数)",
  summary: "定員のある病院と研修医を、どちらも抜け駆けしたくならないように組み合わせる。",
  about: [
    "安定結婚問題を、片方に定員がある形へ広げたもの。日本やアメリカの研修医の配属、学校の選択で実際に使われている。仮の受け入れをためておき、もっと良い人が来たら入れ替えるので、早い者勝ちにならない。",
  ],
  steps: [
    "まだ決まっていない研修医が、希望の上から順に申し込む",
    "病院は、定員まで仮に受け入れる",
    "定員を超えたら、いちばん順位の低い人を断る",
    "断られた人は、次の希望に申し込む",
  ],
  traits: [
    "結果: 研修医から見て、安定な組み合わせの中で最良になる",
    "正直: 研修医は、本当の希望を書くのが得になる",
    "決まらない人: どの安定な組み合わせでも、残る人は同じ(田舎の病院の定理)",
  ],
  legend: { c: "申し込んだ人", s: "断られた人", d: "仮の受け入れ" },
  input: () => [[[0, 1, 2], [0, 2, 1], [1, 0, 2], [0, 1, 2], [1, 2, 0]], [[3, 1, 0, 2, 4], [0, 4, 2, 1, 3], [2, 1, 4, 0, 3]], [1, 2, 1]],
  main: assign,
  check: (out: int[], wish: int[][], rank: int[][], seats: int[]) => out.every((h, i) => (h < 0 ? wish[i] : wish[i].slice(0, wish[i].indexOf(h))).every((g) => { const in_ = out.flatMap((x, k) => (x === g ? [k] : [])); return in_.length === seats[g] && in_.every((k) => rank[g].indexOf(k) < rank[g].indexOf(i)); })),
};

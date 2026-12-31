import { $, Cells, Table, eq, range, sortAsc, str, type Card, type int, type CellMarks } from "../kit.ts";

function invariant(code: str[][]): int[] {
  const inside = new Set<str>(), out: int[] = [];
  for (const c of code) inside.add(c[0]);
  const $see = (m: CellMarks) => Table("ループの中の命令(左 = 使う値 2 つ)", code, m, undefined, ["書く", "使う", "使う"]);
  $(`ループの中で書きかえられるのは ${code.map((c) => c[0]).join("・")}。w・h・k は外で決まっている。`, $see({ s: code.map((_, i) => [i, 0]) }));
  let again = true;
  while (again) {
    again = false;
    for (let i = 0; i < code.length; i++) {
      if (out.includes(i)) continue;
      const ok = !inside.has(code[i][1]) && !inside.has(code[i][2]);
      if (ok) {
        out.push(i);
        inside.delete(code[i][0]);
        again = true;
      }
      $(ok ? `${code[i][0]} は、変わらない値だけから計算している。外に出せる。` : `${code[i][0]} は、ループの中で変わる値を使っている。`, $see({ [ok ? "d" : "s"]: range(3).map((k) => [i, k]) }), Cells("外に出す命令", out.map((k) => `${code[k][0]} の計算`)));
    }
  }
  sortAsc(out);
  $(`${out.length} つの計算を、ループの前に移した。`, $see({ d: out.flatMap((i) => range(3).map((k) => [i, k])) }), Cells("外に出す命令", out.map((k) => `${code[k][0]} の計算`), { d: range(out.length) }));
  return out;
}

export const card: Card = {
  id: "loop-invariant-code-motion",
  name: "ループ不変式の移動",
  category: "コンパイラ・構文解析",
  sub: "コード生成・最適化",
  cost: "O(命令の数 × 回数)",
  summary: "ループの中で毎回同じ答えになる計算を見つけ、ループの前に 1 回だけ行うように動かす。",
  about: [
    "くり返しの中の 1 つの無駄は、回数だけ積み重なる。人が読みやすいように書いた「長さ × 幅」も、ループの中で変わらないなら、外で 1 回計算すれば十分。1957 年の最初の FORTRAN のときから行われている、効き目の大きい工夫。",
  ],
  steps: [
    "ループの中で書きかえられる変数を調べる",
    "使う値がすべて「外で決まる」か「不変と分かった計算」なら、その計算も不変",
    "増えなくなるまでくり返し、見つけた計算を前に移す",
  ],
  traits: [
    "計算量: 命令の数 × 見つかる段数",
    "注意: 0 回しか回らないとき、エラーになりうる計算は動かせない",
  ],
  legend: { c: "調べている命令", d: "外に出せる命令", s: "毎回変わる命令" },
  input: () => [[["a", "w", "h"], ["b", "i", "a"], ["c", "a", "k"], ["s", "s", "b"], ["d", "c", "w"], ["i", "i", "1"]]],
  main: invariant,
  check: (out: int[]) => eq(out, [0, 2, 4]),
};

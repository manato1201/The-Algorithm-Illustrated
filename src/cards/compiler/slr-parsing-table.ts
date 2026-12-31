import { $, Cells, Table, eq, range, str, type Card, type int } from "../kit.ts";

function slr(token: str[]): int[] {
  // 1: E→E+T 2: E→T 3: T→T*F 4: T→F 5: F→(E) 6: F→i
  const sym = ["i", "+", "*", "(", ")", "$"], size = [0, 3, 1, 3, 1, 3, 1], left = [0, 0, 0, 1, 1, 2, 2];
  // 正の数は読む(状態の番号)、負の数はまとめる(規則の番号)、99 は受理、0 は誤り
  const act = [[5, 0, 0, 4, 0, 0], [0, 6, 0, 0, 0, 99], [0, -2, 7, 0, -2, -2], [0, -4, -4, 0, -4, -4], [5, 0, 0, 4, 0, 0], [0, -6, -6, 0, -6, -6], [5, 0, 0, 4, 0, 0], [5, 0, 0, 4, 0, 0], [0, 6, 0, 0, 11, 0], [0, -1, 7, 0, -1, -1], [0, -3, -3, 0, -3, -3], [0, -5, -5, 0, -5, -5]];
  const go = [[1, 2, 3], [0, 0, 0], [0, 0, 0], [0, 0, 0], [8, 2, 3], [0, 0, 0], [0, 9, 3], [0, 0, 10], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const st: int[] = [0], out: int[] = [];
  const $r = ["", "E→E+T", "E→T", "T→T*F", "T→F", "F→(E)", "F→i"], $a = act.map((q) => q.map((v) => (v === 99 ? "受" : v > 0 ? `読${v}` : v < 0 ? `ま${-v}` : null)));
  let i = 0;
  while (true) {
    const s = st[st.length - 1], c = sym.indexOf(token[i]), a = act[s][c];
    if (a === 0 || a === 99) {
      $(a === 99 ? "受理。式として正しい。" : "表が空。構文の誤り。", Cells("残りの記号", token, { c: i }), Cells("積んだ状態", st), Table("表(縦: 状態)", $a, { c: [[s, c]] }, range(12).map(String), sym), Cells("使った規則", out.map((k) => $r[k]), { d: range(out.length) }));
      break;
    }
    if (a > 0) {
      st.push(a);
      i++;
      $(`状態 ${s} で「${token[i - 1]}」を見た。読んで、状態 ${a} を積む。`, Cells("残りの記号", token, { c: i - 1 }), Cells("積んだ状態", st, { p: st.length - 1 }), Table("表(縦: 状態)", $a, { c: [[s, c]] }, range(12).map(String), sym), Cells("使った規則", out.map((k) => $r[k])));
    } else {
      for (let k = 0; k < size[-a]; k++) st.pop();
      const back = st[st.length - 1];
      st.push(go[back][left[-a]]);
      out.push(-a);
      $(`規則 ${$r[-a]} でまとめる。${size[-a]} 個降ろし、状態 ${st.at(-1)} を積む。`, Cells("残りの記号", token, { c: i }), Cells("積んだ状態", st, { p: st.length - 1 }), Table("表(縦: 状態)", $a, { c: [[s, c]] }, range(12).map(String), sym), Cells("使った規則", out.map((k) => $r[k]), { d: out.length - 1 }));
    }
  }
  return out;
}

export const card: Card = {
  id: "slr-parsing-table",
  name: "SLR(1) 構文解析",
  category: "コンパイラ・構文解析",
  sub: "構文解析",
  cost: "O(記号の数)",
  summary: "状態を積みながら表を引き、「読む」か「まとめる」かを次の 1 文字だけで決める。",
  about: [
    "1965 年、クヌースは左から 1 度読むだけで広い範囲の文法を扱える LR 法を示したが、表が大きすぎた。1971 年、デレマーは FOLLOW 集合を使って表を小さくした SLR 法を作り、実用になった。表さえできれば、動かす部分はとても短い。",
  ],
  steps: [
    "いまの状態と次の文字で表を引く",
    "「読む」なら文字を進めて、新しい状態を積む",
    "「まとめる」なら規則の長さだけ降ろし、戻った状態から次の状態を引く",
  ],
  traits: [
    "計算量: 記号の数に比例",
    "関係: SLR(1) より細かく分けるのが LALR(1)、さらに細かいのが LR(1)",
  ],
  legend: { c: "引いた表のマス", p: "積んだ状態", d: "使った規則" },
  input: () => [["i", "+", "i", "*", "i", "$"]],
  main: slr,
  check: (out: int[]) => eq(out, [6, 4, 2, 6, 4, 6, 3, 1]),
};

import { $, Cells, Table, range, str, type Card, type int } from "../kit.ts";

function indentTokens(space: int[]): str[] {
  const st: int[] = [0], out: str[] = [];
  const $code = ["def f(x):", "    y = 0", "    while x:", "        y += x", "        x -= 1", "    return y", "if a:", "  f(3)", "end"];
  for (let i = 0; i < space.length; i++) {
    let n = 0;
    if (space[i] > st[st.length - 1]) {
      st.push(space[i]);
      out.push("INDENT");
      n++;
    }
    while (space[i] < st[st.length - 1]) {
      st.pop();
      out.push("DEDENT");
      n++;
    }
    out.push("LINE");
    $(n === 0 ? "字下げは前の行と同じ。" : out.at(-2) === "INDENT" ? `空白が ${space[i]} に増えた。まとまりが始まる。` : `空白が ${space[i]} に減った。${n} つのまとまりが終わる。`, Table("プログラム", $code.map((s) => [s.replace(/^ +/, (t) => "·".repeat(t.length))]), { c: [[i, 0]] }, range(space.length).map(String)), Cells("積んだ深さ", st, { p: st.length - 1 }), Cells("出した記号", out.map((s) => ({ INDENT: "始", DEDENT: "終", LINE: "行" })[s]!), { d: range(out.length - 1 - n, out.length - 1) }));
  }
  while (st.length > 1) {
    st.pop();
    out.push("DEDENT");
  }
  return out;
}

export const card: Card = {
  id: "indentation-tokenizer",
  name: "字下げの字句解析",
  category: "コンパイラ・構文解析",
  sub: "字句解析",
  cost: "O(行数)",
  summary: "行の頭の空白の数を積み、増えたら「始まり」、減ったら「終わり」の記号に変える。",
  about: [
    "Python は、かっこを使わず字下げでまとまりを表す。でも構文解析は、かっこのような記号がある方がずっと簡単。そこで字句解析の段階で、空白の増え減りを見えないかっこに置きかえてしまう。1966 年のランディンの構想に始まる工夫。",
  ],
  steps: [
    "行の頭の空白を数える",
    "積んである一番上より多ければ積み、「始まり」を出す",
    "少なければ、同じ深さに戻るまで降ろしながら「終わり」を出す",
  ],
  traits: [
    "計算量: 行の数に比例",
    "間違いの検出: 戻った深さが積んだ中になければ、字下げの誤り",
  ],
  legend: { c: "読んでいる行", p: "積んである深さ", d: "出した記号" },
  input: () => [[0, 4, 4, 8, 8, 4, 0, 2, 0]],
  main: indentTokens,
  check: (out: str[]) => out.filter((v) => v === "INDENT").length === out.filter((v) => v === "DEDENT").length && out.length === 15,
};

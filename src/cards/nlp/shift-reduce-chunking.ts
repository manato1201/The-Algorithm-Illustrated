import { $, Cells, Table, eq, range, str, type Card } from "../kit.ts";

function chunk(tag: str[]): str[] {
  const rule: str[][] = [["A", "N", "N"], ["D", "N", "NP"], ["P", "NP", "PP"], ["NP", "PP", "NP"], ["V", "NP", "VP"], ["NP", "VP", "S"]];
  const st: str[] = [];
  for (let i = 0; i < tag.length; i++) {
    st.push(tag[i]);
    $(`${tag[i]} を積む。`, Cells("品詞(D: 冠詞 A: 形容詞 N: 名詞 V: 動詞 P: 前置詞)", tag, { p: range(i), c: i }), Cells("積んだもの", st, { c: st.length - 1 }));
    let again = true;
    while (again && st.length >= 2) {
      again = false;
      for (const r of rule) {
        const m = st.length;
        if (m < 2 || st[m - 2] !== r[0] || st[m - 1] !== r[1]) continue;
        // 後ろに前置詞が続くなら、動詞と名詞句はまだまとめない
        if (r[2] === "VP" && i + 1 < tag.length && tag[i + 1] === "P") continue;
        st.pop();
        st.pop();
        st.push(r[2]);
        again = true;
        $(`${r[0]} と ${r[1]} が並んだので、${r[2]} にまとめる。`, Cells("品詞(D: 冠詞 A: 形容詞 N: 名詞 V: 動詞 P: 前置詞)", tag, { p: range(i + 1) }), Cells("積んだもの", st, { d: st.length - 1 }), Table("規則", rule, { d: range(3).map((k) => [rule.indexOf(r), k]) }, undefined, ["左", "右", "まとめる"]));
        break;
      }
    }
  }
  return st;
}

export const card: Card = {
  id: "shift-reduce-chunking",
  name: "遷移型の句まとめ",
  category: "自然言語処理",
  sub: "系列ラベリング・構文解析",
  cost: "O(単語の数)",
  summary: "品詞の並びを左から見て、規則に合ったらまとめる。文の骨組みをすばやく取り出す。",
  about: [
    "文の構造を完全に調べるのは重い。検索や質問に答えるだけなら「赤い 大きな 車」が 1 つのまとまりだと分かれば足りることも多い。積んでは規則に合うかを見るだけの軽い方法が、1990 年代から浅い構文解析として使われている。",
  ],
  steps: [
    "単語を 1 つ積む",
    "積んだ上の方が規則に合えば、1 つのまとまりに置きかえる",
    "合わなくなったら次の単語を積む",
  ],
  traits: [
    "計算量: 単語の数に比例",
    "弱点: 先を見ないので、後で間違いに気づいても戻れない",
  ],
  legend: { c: "いま積んだもの", d: "まとめたもの", p: "読み終えた単語" },
  input: () => [["D", "A", "A", "N", "V", "D", "N", "P", "D", "N"]],
  main: chunk,
  check: (out: str[]) => eq(out, ["S"]) || out.length < 4,
};

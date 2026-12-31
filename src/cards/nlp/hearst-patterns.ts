import { $, Cells, Table, eq, range, str, type Card } from "../kit.ts";

function hearst(lines: str[][]): str[] {
  const out: str[] = [];
  for (const w of lines) {
    let mark = -1, up = -1;
    for (let i = 0; i < w.length; i++) {
      if (w[i] === "and other" || w[i] === "is a") {
        mark = i;
        up = i + 1;
      }
      if (w[i] === "such as") {
        mark = i;
        up = i - 1;
      }
    }
    if (mark >= 0) {
      for (let i = 0; i < w.length; i++) {
        if (i !== mark && i !== up) out.push(w[i] + " < " + w[up]);
      }
    }
    const $c = new Map<string, number>(), $z = out.forEach((v) => $c.set(v, ($c.get(v) ?? 0) + 1)), $e = [...$c];
    $(mark < 0 ? "決まった言い回しがない。何も取り出さない。" : `「${w[mark]}」が見つかった。上位は「${w[up]}」、残りが下位。`, Cells("文", w, { c: mark, d: up, p: mark < 0 ? [] : range(w.length).filter((i) => i !== mark && i !== up) }), Table("集めた関係と回数", $e, { d: $e.flatMap(([, v], k) => (v > 1 ? [[k, 1]] : [])) }, undefined, ["下位 < 上位", "回数"]));
  }
  return out;
}

export const card: Card = {
  id: "hearst-patterns",
  name: "言い回しから上下の関係を集める",
  category: "自然言語処理",
  sub: "系列ラベリング・構文解析",
  cost: "O(語の数)",
  summary: "「A などの B」のような決まった言い回しを探すだけで、「A は B の仲間」という知識を文章から集める。",
  about: [
    "機械に「りんごは果物」と教えるには、人が 1 つずつ書くしかなかった。1992 年、ハーストは、辞書を作らなくても、文章に自然に現れる言い回しを探すだけで、上下の関係が大量に集まることを示した。言葉の意味の深い解析をせずに知識を取り出す、情報抽出の始まりになった。",
  ],
  steps: [
    "決まった言い回しを用意する",
    "文の中で、その印の語を探す",
    "前後の名詞を、下位と上位の組にする",
    "同じ組が何度も出るほど、確かだとみなす",
  ],
  traits: [
    "弱点: たとえ話や、間違った文も拾ってしまう。回数で確かめる",
  ],
  legend: { c: "言い回しの印", p: "下位の語", d: "上位の語" },
  model: "語に区切られた、名詞の印つきの短い文を使っている。",
  input: () => [[["apple", "banana", "and other", "fruit"], ["animal", "such as", "dog", "cat"], ["apple", "is a", "fruit"], ["dog", "and other", "animal"], ["sky", "over", "city"]]],
  main: hearst,
  check: (out: str[]) => eq(out, ["apple < fruit", "banana < fruit", "dog < animal", "cat < animal", "apple < fruit", "dog < animal"]),
};

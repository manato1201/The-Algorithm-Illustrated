import { $, Cells, Table, eq, range, str, type Card, type int } from "../kit.ts";

function findAll(textBody: str, word: str): int[] {
  const out: int[] = [];
  for (let i = 0; i <= textBody.length - word.length; i++) {
    let j = 0;
    while (j < word.length && textBody[i + j] === word[j]) j++;
    const hit = j === word.length;
    if (hit) out.push(i);
    $(hit ? `${i} 番から、全部の文字が合った。` : `${i} 番に重ねると、${j + 1} 文字目で違った。`, Table("重ね方", [[...textBody], range(textBody.length).map((k) => word[k - i] ?? null)], hit ? { d: range(word.length).map((k) => [1, i + k]) } : { c: range(j).map((k) => [1, i + k]), s: [[1, i + j]] }), Cells("見つかった場所", out, { d: range(out.length) }));
  }
  return out;
}

export const card: Card = {
  id: "naive-string-matching",
  name: "素朴な文字列照合",
  category: "文字列",
  sub: "パターンマッチング",
  cost: "O(nm)",
  summary: "本文のどの場所でも、頭から 1 文字ずつ比べて探す。",
  about: [
    "いちばん単純な探し方だが、ふつうの文章では最初の 1〜2 文字で違うと分かるので、意外に速い。遅くなるのは aaaa…ab のような繰り返しの多い文字列。ほかの方法が「何を省いているのか」を知るための出発点になる。",
  ],
  steps: [
    "本文の先頭に、探す語を重ねる",
    "左から 1 文字ずつ比べ、違ったら 1 つ右へずらす",
    "最後まで合えば見つかった",
  ],
  traits: [
    "計算量: 最悪 O(nm)、ふつうの文章では O(n) に近い",
    "覚えるもの: 何もいらない",
    "短い語なら: 準備がいらない分、これがいちばん速いこともある",
  ],
  legend: { c: "合った文字", s: "違った文字", d: "見つかった場所" },
  input: () => ["abababcab", "abc"],
  main: findAll,
  check: (out: int[]) => eq(out, [4]),
};

import { $, Cells, Table, eq, range, sortBy, str, type Card, type int } from "../kit.ts";

function keywords(word: str[], stop: str[], want: int): str[] {
  const skip = new Set<str>(), count = new Map<str, int>(), order: str[] = [];
  for (const s of stop) skip.add(s);
  for (let i = 0; i < word.length; i++) {
    if (skip.has(word[i])) {
      $(`「${word[i]}」はありふれた言葉なので、数えない。`, Cells("文章", word, { s: i }), Table("数", [order, order.map((w) => count.get(w)!)], undefined, ["単語", "回数"]));
      continue;
    }
    if (!count.has(word[i])) order.push(word[i]);
    count.set(word[i], (count.get(word[i]) ?? 0) + 1);
    $(`「${word[i]}」は ${count.get(word[i])!} 回目。`, Cells("文章", word, { c: i }), Table("数", [order, order.map((w) => count.get(w)!)], { c: [[1, order.indexOf(word[i])]] }, ["単語", "回数"]));
  }
  sortBy(order, (w) => -(count.get(w) ?? 0));
  $(`多い順に並べ、上から ${want} 個を選ぶ。`, Cells("文章", word, { d: range(word.length).filter((i) => order.slice(0, want).includes(word[i])) }), Table("数", [order, order.map((w) => count.get(w)!)], { d: range(want).map((i) => [0, i]) }, ["単語", "回数"]));
  return order.slice(0, want);
}

export const card: Card = {
  id: "stop-word-tf-keywords",
  name: "頻度によるキーワード抽出",
  category: "自然言語処理",
  sub: "要約・訂正",
  cost: "O(単語の数)",
  summary: "文章によく出る言葉を数え、どの文章にも出る言葉を除いて、話題の言葉を取り出す。",
  about: [
    "1958 年、IBM のルーンは、論文の要約を機械に作らせようとした。よく出る言葉が話題を表しそうだが、いちばん多いのは「の」や「は」のような言葉。そこで、ありふれた言葉を先に除いてから数えることにした。自動要約の始まりとされる。",
  ],
  steps: [
    "文を単語に分ける",
    "ありふれた言葉(ストップワード)を除く",
    "残りの言葉を数え、多い順に選ぶ",
  ],
  traits: [
    "計算量: 単語の数に比例(並べ替えを除く)",
    "発展: ほかの文章での多さも考えるのが TF-IDF",
  ],
  legend: { c: "数えた単語", s: "除いた単語", d: "選んだ言葉" },
  input: () => [["the", "cat", "saw", "the", "fish", "and", "the", "cat", "ate", "fish", "the", "fish", "was", "good"], ["the", "and", "was"], 2],
  main: keywords,
  check: (out: str[]) => eq(out, ["fish", "cat"]),
};

import { $, Cells, Table, code, eq, range, sorted, str, type Card, type int } from "../kit.ts";

function at(w: str, d: int): int {
  return d < w.length ? code(w[d]) : -1;
}
function multikey(words: str[], lo: int, hi: int, d: int): void {
  if (lo >= hi) return;
  const pivot = at(words[lo], d);
  let lt = lo, i = lo, gt = hi;
  while (i <= gt) {
    const c = at(words[i], d);
    if (c < pivot) {
      [words[lt], words[i]] = [words[i], words[lt]];
      lt++;
      i++;
    } else if (c > pivot) {
      [words[i], words[gt]] = [words[gt], words[i]];
      gt--;
    } else i++;
  }
  $(`${lo}〜${hi} を ${d + 1} 文字目の「${pivot < 0 ? "終わり" : String.fromCharCode(pivot)}」で分けた。同じ組は ${lt}〜${gt}。`, Table("単語", words.map((w) => [...w.padEnd(5, "·")]), { c: range(words.length).filter((k) => k >= lo && k <= hi).map((k) => [k, d]), d: range(words.length).filter((k) => k >= lt && k <= gt).map((k) => [k, d]) }, range(words.length)));
  multikey(words, lo, lt - 1, d);
  if (pivot >= 0) multikey(words, lt, gt, d + 1);
  multikey(words, gt + 1, hi, d);
}
function sortWords(words: str[]): str[] {
  const w = [...words];
  $("単語を 1 文字ずつの表と見る。", Table("単語", w.map((x) => [...x.padEnd(5, "·")]), undefined, range(w.length)));
  multikey(w, 0, w.length - 1, 0);
  $("辞書順に並んだ。", Cells("結果", w, { d: range(w.length) }));
  return w;
}

export const card: Card = {
  id: "multikey-quicksort",
  name: "多キークイックソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(n log n + 文字の総数)",
  summary: "文字列を 1 文字ずつ見ながら 3 つに分ける、文字列のためのクイックソート。",
  about: [
    "文字列をまるごと比べると、同じ先頭を何度も読み直す。1 文字だけを基準にして「小さい・同じ・大きい」に分け、同じ組だけが次の文字へ進めば、読む文字が減る。3 分探索木と同じ形の仕事をしている。",
  ],
  steps: [
    "いまの桁の文字で、基準より小さい・同じ・大きいに分ける",
    "小さい組と大きい組は、同じ桁のままもう一度分ける",
    "同じ組は、次の桁へ進める(文字が尽きた組はそのまま)",
  ],
  traits: [
    "計算量: 比べる文字の数は O(n log n + 先頭の一致の長さの合計)",
    "使いどころ: 単語や接尾辞の並べかえ。接尾辞配列を作るときにも使う",
    "関係: 分け方の木をそのまま残すと、3 分探索木になる",
  ],
  legend: { c: "見ている桁の範囲", d: "同じ文字の組", p: "基準" },
  input: () => [["sea", "she", "by", "see", "sells", "buy", "shell"]],
  main: sortWords,
  check: (out: str[], words: str[]) => eq(out, sorted(words)),
};

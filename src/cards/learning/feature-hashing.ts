import { $, Cells, Table, code, fill, range, str, sum, type Card, type int } from "../kit.ts";

function hashText(s: str, base: int): int {
  let h = 7;
  for (const c of s) h = (h * base + code(c)) % 1000003;
  return h;
}
function featureHashing(words: str[], size: int): int[] {
  const out = fill(size, 0);
  const $who: string[][] = range(size).map(() => []);
  for (const w of words) {
    const at = hashText(w, 131) % size;
    const sign = hashText(w, 257) % 2 === 0 ? 1 : -1;
    out[at] += sign;
    const $hit = $who[at].some((q) => q !== w), $q = $who[at].includes(w) ? 0 : $who[at].push(w);
    $(`「${w}」の列は ${at}、符号は ${sign > 0 ? "+1" : "−1"}。${$hit ? `「${$who[at].filter((q) => q !== w).join("・")}」とぶつかった。` : ""}`, Cells("語", words, { c: words.indexOf(w) }), Cells("決まった長さの列", out, { [$hit ? "p" : "c"]: at }), Table("この列に来た語", $who.map((r) => [r.join(" ")]), { [$hit ? "p" : "c"]: [[at, 0]] }, range(size).map((i) => `列 ${i}`)));
  }
  return out;
}

export const card: Card = {
  id: "feature-hashing",
  name: "特徴ハッシュ(辞書を持たない)",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "O(語の数)",
  summary: "語に番号を振る辞書を作らず、ハッシュの値をそのまま列の番号にして、決まった長さの表に押しこむ。",
  about: [
    "文章を数の列にするには、語ごとに列を割り当てる辞書が要る。語は際限なく増え、何百万行もの辞書を配るのも大変だ。2009 年、ワインバーガーたちは、ハッシュで列を決め、別のハッシュで符号を付ければ、ぶつかっても平均で打ち消し合うことを示した。",
  ],
  steps: [
    "語のハッシュで、列の番号を決める",
    "もう 1 つのハッシュで、+1 か −1 を決める",
    "その列に足す",
  ],
  traits: [
    "長所: 辞書がいらず、大きさがいつも同じ",
    "弱点: 列から元の語に戻せない。ぶつかりは避けられない",
  ],
  legend: { c: "いま足した列", p: "前にもこの列に来た語がある" },
  input: () => [["the", "cat", "sat", "on", "the", "red", "mat", "and", "the", "dog", "ran"], 8],
  main: featureHashing,
  check: (out: int[]) => sum(out.map((v) => Math.abs(v))) <= 11 && out.length === 8,
};

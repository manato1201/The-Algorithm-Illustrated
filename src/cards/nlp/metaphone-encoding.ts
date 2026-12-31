import { $, Cells, Table, chars, range, str, text, type Card, type ch } from "../kit.ts";

function metaphone(words: str[]): str[] {
  const out: str[] = [];
  for (const w of words) {
    const s = chars(w), code: ch[] = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i], next = i + 1 < s.length ? s[i + 1] : '-';
      let step = 1;
      let put = c;
      if (i === 0 && c === 'k' && next === 'n') put = '-';
      else if (c === 'p' && next === 'h') {
        put = 'f';
        step = 2;
      } else if (c === 't' && next === 'h') {
        put = '0';
        step = 2;
      } else if (c === 'g' && next === 'h') {
        put = '-';
        step = 2;
      } else if (c === 'c') {
        put = next === 'k' ? '-' : 'k';
      } else if ((c === 'a' || c === 'e' || c === 'i' || c === 'o' || c === 'u') && i > 0) {
        put = '-';
      }
      if (put !== '-' && (code.length === 0 || code[code.length - 1] !== put)) code.push(put);
      $(put === '-' ? `「${s.slice(i, i + step).join("")}」は書かない。` : `「${s.slice(i, i + step).join("")}」の音を ${put} と書く。`, Cells("つづり", s, { c: range(i, i + step) }), Cells("音の記号", code, { d: put === '-' || !code.length ? -1 : code.length - 1 }), Table("ここまでの結果", [words, words.map((_, k) => out[k] ?? "")], { c: [[0, out.length]] }, ["つづり", "記号"]));
      i += step;
    }
    out.push(text(code));
  }
  $("knight と nite、phone と fone が、同じ記号になった。", Table("ここまでの結果", [words, out], { d: [[1, 0], [1, 1], [1, 2], [1, 3]] }, ["つづり", "記号"]));
  return out;
}

export const card: Card = {
  id: "metaphone-encoding",
  name: "メタフォン",
  category: "自然言語処理",
  sub: "トークン化・前処理",
  cost: "O(文字数)",
  summary: "英語のつづりを発音に近い記号へ直し、書き方の違う同じ音の名前を見つける。",
  about: [
    "名前は、聞こえたとおりに書くと何通りにもつづられる。1918 年の Soundex は字ごとの番号だけで、「ph」が「f」と読まれることも知らない。1990 年、フィリップスは英語の読み方のきまりを取り入れ、より正確に音で探せるようにした。",
  ],
  steps: [
    "読まない字(kn の k など)や、2 字で 1 つの音になる組を直す",
    "同じ音の子音を、1 つの記号にそろえる",
    "先頭以外の母音を落とす",
  ],
  traits: [
    "計算量: 文字数に比例",
    "使いどころ: 名簿の検索、つづり間違いの候補",
  ],
  legend: { c: "読んでいる文字", d: "できた記号" },
  model: "主なきまりだけを取り出した簡単な版です。",
  input: () => [["knight", "nite", "phone", "fone", "thick", "smith"]],
  main: metaphone,
  check: (out: str[]) => out[0] === out[1] && out[2] === out[3] && out[4] !== out[5],
};

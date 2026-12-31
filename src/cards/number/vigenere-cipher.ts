import { $, Table, chr, code, range, str, text, type Card, type ch } from "../kit.ts";

function vigenere(plain: str, word: str): str {
  const out: ch[] = [];
  const $k = [...plain].map((_, i) => word[i % word.length]), $see = (i: number) => Table("文・合言葉・暗号文", [[...plain], $k, range(plain.length).map((x) => out[x] ?? null)], { c: [[0, i], [2, i]], p: [[1, i]], d: range(i).map((x) => [2, x]) }, ["文", "合言葉", "暗号文"]);
  $("合言葉を繰り返して、文の下に並べる。", $see(-1));
  for (let i = 0; i < plain.length; i++) {
    const shift = code(word[i % word.length]) - code('A');
    out.push(chr(code('A') + (code(plain[i]) - code('A') + shift) % 26));
    $(`${plain[i]} を、${$k[i]} の分の ${shift} だけずらして ${out[i]}。`, $see(i));
  }
  return text(out);
}

export const card: Card = {
  id: "vigenere-cipher",
  name: "ヴィジュネル暗号",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(n)",
  summary: "合言葉の文字を順に使い、1 文字ごとに違う数だけずらす暗号。",
  about: [
    "シーザー暗号は、E のようによく出る文字がそのまま目立つ。場所ごとにずらす数を変えれば、同じ文字が違う文字になり、出やすさがならされる。16 世紀に考えられ、300 年ほど「解けない暗号」と呼ばれた。",
  ],
  steps: [
    "合言葉を、文の長さまで繰り返して並べる",
    "文字の番号に、合言葉の文字の番号を足す",
    "26 で割った余りを文字に戻す",
  ],
  traits: [
    "弱点: 合言葉の長さが分かれば、シーザー暗号の集まりに分けられる",
    "解かれ方: 同じ並びの間隔から長さを当てる(カシスキー検査)",
    "極限: 合言葉が文と同じ長さで使い捨てなら、解けない暗号になる",
  ],
  legend: { c: "いまの場所", d: "変え終わった文字", p: "使った合言葉の文字" },
  input: () => ["ATTACKATDAWN", "LEMON"],
  main: vigenere,
  check: (out: str) => out === "LXFOPVEFRNHR",
};

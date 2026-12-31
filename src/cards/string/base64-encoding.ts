import { $, Cells, Table, range, str, text, type Card, type int, type ch } from "../kit.ts";

function base64(bytes: int[], table: str): str {
  const out: ch[] = [];
  const $b = bytes.map((v) => v.toString(2).padStart(8, "0"));
  $("文字の番号を 8 ビットずつ並べる。", Table("もとのデータ", [bytes.map((v) => String.fromCharCode(v)), bytes, $b], undefined, ["文字", "番号", "ビット"]), Cells("できた文字", out));
  for (let i = 0; i < bytes.length; i += 3) {
    const left = bytes.length - i;
    const v = bytes[i] * 65536 + (left > 1 ? bytes[i + 1] * 256 : 0) + (left > 2 ? bytes[i + 2] : 0);
    const $six = range(4).map((k) => v.toString(2).padStart(24, "0").slice(k * 6, k * 6 + 6));
    $(`${i} 番からの ${Math.min(3, left)} バイトを、6 ビットずつに切り直した。`, Table("もとのデータ", [bytes.map((x) => String.fromCharCode(x)), bytes, $b], { c: range(Math.min(3, left)).map((k) => [2, i + k]) }, ["文字", "番号", "ビット"]), Cells("6 ビットずつ", $six));
    out.push(table[Math.floor(v / 262144)]);
    out.push(table[Math.floor(v / 4096) % 64]);
    out.push(left > 1 ? table[Math.floor(v / 64) % 64] : '=');
    out.push(left > 2 ? table[v % 64] : '=');
    $(`表の文字に置きかえた。${left < 3 ? "足りない分は = にする。" : ""}`, Cells("6 ビットずつ", $six, { s: range(4) }), Cells("できた文字", out, { s: range(4).map((k) => out.length - 4 + k) }));
  }
  return text(out);
}

export const card: Card = {
  id: "base64-encoding",
  name: "Base64",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(n)",
  summary: "どんなデータも、64 種類の文字だけで書き表す。",
  about: [
    "電子メールは昔、英語の文字しか安全に運べなかった。画像などを送るために、3 バイト(24 ビット)を 6 ビットずつ 4 つに切り直し、文字に置きかえる。長さは 3 分の 4 倍になるが、どこを通っても壊れない。",
  ],
  steps: [
    "3 バイトをつなげて 24 ビットにする",
    "6 ビットずつ 4 つに切り、表の文字に置きかえる",
    "余りが出たら 0 を詰め、足りない文字の数だけ = を付ける",
  ],
  traits: [
    "大きさ: 約 1.33 倍になる",
    "注意: 暗号ではない。誰でも戻せる",
    "使いどころ: メールの添付、ウェブページへの画像の埋め込み",
  ],
  legend: { c: "いまの 3 バイト", s: "できた 4 文字" },
  input: () => [[77, 97, 110, 121], "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"],
  main: base64,
  check: (out: str, bytes: int[]) => out === btoa(String.fromCharCode(...bytes)),
};

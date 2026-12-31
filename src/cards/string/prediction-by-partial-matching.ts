import { $, Bars, Cells, Table, chr, f, range, str, type Card, type int, type float } from "../kit.ts";

function ppm(s: str): float {
  let bits = 0.0;
  const book = new Map<str, int>();
  const $h: number[] = [];
  for (let i = 0; i < s.length; i++) {
    let cost = 0.0, done = false;
    let $used = -1, $rows: (string | number)[][] = [["", ""]], $ctx = "";
    for (let k = Math.min(2, i); k >= 0; k--) {
      const ctx = s.slice(i - k, i) + ">";
      // この文脈の後に出た文字の数と種類
      let all = 0, kinds = 0;
      for (let c = 97; c < 123; c++) {
        const key = ctx + chr(c);
        if (book.has(key)) {
          all += book.get(key)!;
          kinds++;
        }
      }
      if (all === 0) continue;
      const key = ctx + s[i];
      if (book.has(key)) {
        cost -= Math.log2(book.get(key)! / (all + kinds));
        done = true;
        $used = k;
        $ctx = s.slice(i - k, i);
        $rows = [..."abcdefghijklmnopqrstuvwxyz"].filter((c) => book.has(ctx + c)).map((c) => [c, book.get(ctx + c)!]);
        break;
      }
      cost -= Math.log2(kinds / (all + kinds));
    }
    if (!done) cost += 4.7;
    bits += cost;
    for (let k = 0; k <= Math.min(2, i); k++) {
      const key = s.slice(i - k, i) + ">" + s[i];
      book.set(key, (book.has(key) ? book.get(key)! : 0) + 1);
    }
    const $q = $h.push(cost);
    $($used < 0 ? `「${s[i]}」は、ここまでに出ていない。文字そのものを書くので ${f(cost, 1)} ビット。` : `${$used === 0 ? "文脈なし" : `「${$ctx}」の後`}で「${s[i]}」が来た回数から割合を出す。${f(cost, 1)} ビット。`, Cells("文", [...s], { c: i, p: range(Math.max(0, $used)).map((k) => i - 1 - k) }), Table("この文脈の後に来た文字", $rows, $used < 0 ? {} : { c: $rows.map((r, k) => [k, r[0] === s[i] ? 1 : -1]).filter(([, x]) => x > 0) }, undefined, ["文字", "回数"]), Bars("1 文字ごとのビット数", $h.map((v) => +v.toFixed(1)), { d: i }), { 合計: f(bits, 1), "1 文字 4.7 ビットなら": f((i + 1) * 4.7, 1) });
  }
  return bits;
}

export const card: Card = {
  id: "prediction-by-partial-matching",
  name: "PPM(前の文字から次を当てる圧縮)",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(文字数 × 文脈の長さ)",
  summary: "直前の 2 文字が同じだった所で、次に何が来たかを数えておき、よく当たる文字ほど短く書く圧縮。",
  about: [
    "「q」の次はほとんど「u」のように、前の文字を見れば次をかなり当てられる。1984 年、クリアリーとウィッテンは、長い文脈から試し、だめなら短い文脈へ下りる方法を作った。当時の圧縮の中でとびぬけて小さくなり、文章の圧縮の目標とされてきた。いまの言葉を扱う AI の「次の語を当てる」考えにも通じる。",
  ],
  steps: [
    "直前の 2 文字の後に来た文字の数を見る",
    "次の文字がその中にあれば、その割合で書く",
    "なければ「逃げる」印を書いて、直前の 1 文字で試す",
    "割合が大きいほど、使うビットは少ない(−log2)",
  ],
  traits: [
    "仕上げ: 割合を、算術符号でビットにする",
  ],
  legend: { c: "いまの文字", p: "文脈", d: "使ったビット" },
  input: () => ["abracadabraabracadabra"],
  main: ppm,
  check: (out: float) => out < 22 * 4.7,
};

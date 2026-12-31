import { $, Cells, Lanes, chr, code, range, str, text, type Card, type int, type ch } from "../kit.ts";

function rans(s: str, freq: int[]): str {
  const start: int[] = [0];
  for (const f0 of freq) start.push(start[start.length - 1] + f0);
  const total = start[start.length - 1];
  let x = 1;
  $(`a は ${freq[0]} 回、b は ${freq[1]} 回、c は ${freq[2]} 回。`, Lanes("7 目盛りの分け方", [["文字", freq.map((q, i) => [start[i], start[i + 1], "abc"[i], "i"])]]), Cells("文字列", [...s]), { x: x });
  for (let i = s.length - 1; i >= 0; i--) {
    const c = code(s[i]) - code('a');
    x = Math.floor(x / freq[c]) * total + (x % freq[c]) + start[c];
    $(`後ろから ${s[i]} を積む。x は ${x} になった。`, Cells("文字列", [...s], { c: i }), { x: x, ビット数: x.toString(2).length });
  }
  const out: ch[] = [];
  $(`全体が 1 つの数 ${x} になった。ここから戻す。`, Cells("戻した文字列", out), { x: x });
  while (out.length < s.length) {
    const r = x % total;
    let c = 0;
    while (start[c + 1] <= r) c++;
    x = freq[c] * Math.floor(x / total) + r - start[c];
    out.push(chr(code('a') + c));
    $(`余りは ${r} なので ${out.at(-1)}。x を ${x} に戻す。`, Cells("戻した文字列", out, { d: range(out.length) }), Lanes("7 目盛りの分け方", [["文字", freq.map((q, i) => [start[i], start[i + 1], "abc"[i], i === c ? "c" : "i"])]], r + 0.5), { x: x });
  }
  return text(out);
}

export const card: Card = {
  id: "rans-entropy-coding",
  name: "rANS 符号",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(n)",
  summary: "文字の並び全体を、1 つの大きな数に積み上げて圧縮する。",
  about: [
    "ハフマン符号は 1 文字に最低 1 ビット使うので、出やすさが 90% の文字で損をする。算術符号は無駄がないが遅い。2014 年ごろに広まったこの方法は、整数の掛け算と割り算だけで、算術符号と同じくらい縮み、ハフマン符号のように速い。",
  ],
  steps: [
    "文字ごとの回数から、区間の始まりと幅を決める",
    "いまの数 x を、文字の回数で割った商と余りで、新しい x に置きかえる",
    "戻すときは、x を合計で割った余りから文字が分かる",
  ],
  traits: [
    "順番: 積み上げなので、最後に入れた文字が最初に出てくる",
    "名前: 非対称数体系(ANS)の、範囲を使う形",
    "使いどころ: Zstandard、JPEG XL など",
  ],
  legend: { c: "いまの文字", d: "戻した文字" },
  big: true,
  input: () => ["abacaba", [4, 2, 1]],
  main: rans,
  check: (out: str, s: str) => out === s,
};

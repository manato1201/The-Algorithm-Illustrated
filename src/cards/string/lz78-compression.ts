import { $, Cells, Table, code, range, str, type Card, type int } from "../kit.ts";

function lz78(s: str): int[][] {
  const dict = new Map<str, int>(), out: int[][] = [];
  let i = 0;
  const $w: string[] = [""];
  $("辞書は、0 番の「空」だけから始める。", Cells("もとの文字列", [...s]), Table("辞書", [$w.map((_, k) => k), $w], undefined, ["番号", "並び"]));
  while (i < s.length) {
    let cur = "", id = 0;
    const $from = i;
    while (i < s.length && dict.has(cur + str(s[i]))) {
      cur += str(s[i]);
      id = dict.get(cur)!;
      i++;
    }
    const next = i < s.length ? str(s[i]) : "";
    i++;
    if (next !== "") dict.set(cur + next, dict.size + 1);
    out.push([id, next === "" ? 0 : code(s[i - 1])]);
    if (next !== "") $w.push(cur + next);
    $(next ? `「${cur || "空"}」は ${id} 番。次の ${next} と合わせて (${id}, ${next}) を出し、${cur + next} を辞書に加える。` : `最後の「${cur}」は ${id} 番。`, Cells("もとの文字列", [...s], { c: range(s.length).filter((x) => x >= $from && x < i), d: range($from) }), Table("辞書", [$w.map((_, k) => k), $w], next ? { s: [[1, $w.length - 1]] } : undefined, ["番号", "並び"]), Cells("出力", out.map((o) => `${o[0]}${o[1] ? String.fromCharCode(o[1]) : ""}`)));
  }
  return out;
}

export const card: Card = {
  id: "lz78-compression",
  name: "LZ78 圧縮",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(n)",
  summary: "出てきた並びを番号付きの辞書にためながら、「番号 + 次の 1 文字」で書き表す。",
  about: [
    "LZ77 は「何文字前から何文字」と書くが、LZ78 は辞書の番号で書く。文を読みながら辞書を育てるので、前もって辞書を送る必要がない。受け取る側も、同じ順番で同じ辞書を作れる。GIF に使われた LZW のもとになった。",
  ],
  steps: [
    "辞書にある並びを、できるだけ長く読む",
    "「その番号 + 次の文字」を出力する",
    "その並びに次の文字を付けたものを、新しく辞書に加える",
  ],
  traits: [
    "計算量: トライ木で辞書を持てば O(n)",
    "発展: LZW は、初めから 1 文字を全部辞書に入れて番号だけを送る",
  ],
  legend: { c: "いま読んだ部分", d: "読み終えた部分", s: "辞書に加えた" },
  input: () => ["ababcababab"],
  main: lz78,
  check: (out: int[][], s: str) => (() => { const d = [""]; for (const [k, c] of out) d.push(d[k] + (c ? String.fromCharCode(c) : "")); return d.join("") === s; })(),
};

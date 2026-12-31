import { $, Cells, Table, chars, range, str, text, type Card } from "../kit.ts";

function removeLeftRecursion(rule: str[][]): str[][] {
  const out: str[][] = [];
  const $t = (rs: string[][]) => rs.map((r) => [r[0], r.slice(1).join(" | ")]);
  $("E と T は、自分自身から始まる規則を持っている。", Table("もとの規則", $t(rule), { s: [[0, 1], [1, 1]] }));
  for (const r of rule) {
    const loop: str[] = [], rest: str[] = [], name = r[0];
    for (let i = 1; i < r.length; i++) {
      const c = chars(r[i]);
      if (c[0] === chars(name)[0] && c.length > 1) loop.push(text(c.slice(1)));
      else rest.push(r[i]);
    }
    $(loop.length ? `${name} の規則を、自分から始まるもの ${loop.length} 個と、それ以外 ${rest.length} 個に分けた。` : `${name} には、自分から始まる規則がない。`, Table("もとの規則", $t(rule), { c: [[rule.indexOf(r), 1]] }), Cells("自分から始まる規則の続き", loop, { s: range(loop.length) }), Cells("それ以外", rest, { p: range(rest.length) }));
    if (loop.length === 0) {
      out.push(r);
    } else {
      const a: str[] = [name], b: str[] = [name + "'"];
      for (const x of rest) a.push(x + " " + name + "'");
      for (const x of loop) b.push(x + " " + name + "'");
      b.push("(なし)");
      out.push(a);
      out.push(b);
    }
    $(loop.length ? `${name} と ${name}' の 2 つに書きかえた。` : "そのまま使う。", Table("もとの規則", $t(rule), { c: [[rule.indexOf(r), 1]] }), Table("直した規則", $t(out), { d: range(loop.length ? out.length - 2 : out.length - 1, out.length).flatMap((i) => [[i, 0], [i, 1]]) }));
  }
  return out;
}

export const card: Card = {
  id: "left-recursion-elimination",
  name: "左再帰の除去",
  category: "コンパイラ・構文解析",
  sub: "構文解析",
  cost: "O(規則の数)",
  summary: "「E → E + T」のように自分から始まる規則を、同じ言葉を表す別の形に直す。",
  about: [
    "再帰下降の構文解析では、E を調べるために E を呼ぶと、1 文字も進まずに永久に呼び続けてしまう。「T の後に + T が何度でも続く」と読みかえれば、必ず先に文字を読む形になり、同じ式を正しく読める。",
  ],
  steps: [
    "自分から始まる規則 A → A α と、そうでない規則 A → β に分ける",
    "A → β A' と、A' → α A'、A' → (何もなし)に書きかえる",
    "すべての左辺で行う",
  ],
  traits: [
    "注意: 左から順に計算する意味は、木を作るときに補う",
    "必要ない方法: LR 構文解析は、左再帰のままで読める",
  ],
  legend: { s: "左再帰の規則", p: "ほかの規則", d: "直した規則" },
  input: () => [[["E", "E + T", "E - T", "T"], ["T", "T * F", "F"], ["F", "( E )", "i"]]],
  main: removeLeftRecursion,
  check: (out: str[][]) => out.length === 5 && out[0].length === 2 && !out.some((r) => r.slice(1).some((x) => x.startsWith(r[0] + " "))),
};

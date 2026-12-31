import { $, Cells, code, eq, fill, range, str, type Card, type int } from "../kit.ts";

function isomorphic(pairs: str[][]): int[] {
  const out: int[] = [];
  for (const [a, b] of pairs) {
    const x = fill(26, -1), y = fill(26, -1);
    let same = 1;
    for (let i = 0; i < a.length; i++) {
      const p = x[code(a[i]) - 97], q = y[code(b[i]) - 97];
      if (p !== q) same = 0;
      $(p === q ? `「${a[i]}」と「${b[i]}」。${p < 0 ? "どちらも初めて出た。" : `どちらも、前に出たのは ${p} 番。`}` : `「${a[i]}」は${p < 0 ? "初めて" : `前に ${p} 番`}、「${b[i]}」は${q < 0 ? "初めて" : `前に ${q} 番`}。形が違う。`, Cells("1 つ目", [...a], { [p === q ? "c" : "s"]: i, p }), Cells("2 つ目", [...b], { [p === q ? "c" : "s"]: i, p: q }), Cells("答え", [...out.map((v) => (v ? "同じ形" : "違う形"))], { d: range(out.length) }));
      if (same === 0) break;
      x[code(a[i]) - 97] = i;
      y[code(b[i]) - 97] = i;
    }
    out.push(same);
  }
  return out;
}

export const card: Card = {
  id: "isomorphic-strings",
  name: "置きかえで同じになる文字列",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(文字数)",
  summary: "文字を 1 対 1 に置きかえるだけで同じになるかを、「前に出た場所」が一致し続けるかどうかで調べる。",
  about: [
    "「egg」と「add」は、e を a に、g を d に替えれば同じになる。置きかえの表を両方向に持てば調べられるが、もっと簡単な見方がある。それぞれの文字が「最後に出た場所」を比べれば、形が同じかどうかだけが残る。暗号の文で、同じ言葉らしい所を探すときにも使われた考え。",
  ],
  steps: [
    "それぞれの文字について、最後に出た場所を覚える",
    "同じ番号の 2 文字の「最後に出た場所」を比べる",
    "違えば、形が違う",
    "最後まで同じなら、1 対 1 で置きかえられる",
  ],
  traits: [
    "片方向だけの表では: 2 つの文字が同じ文字になるのを見落とす",
  ],
  legend: { c: "いま比べた文字", p: "前に出た場所", s: "食い違い", d: "同じと分かった文字" },
  input: () => [[["paper", "title"], ["foobar", "bazaar"], ["egg", "add"]]],
  main: isomorphic,
  check: (out: int[]) => eq(out, [1, 0, 1]),
};

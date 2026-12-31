import { $, Cells, Tree, code, fill, range, sortBy, str, type Card, type int } from "../kit.ts";

function adaptive(s: str): int {
  const many = fill(26, 0);
  let bits = 0;
  for (let i = 0; i < s.length; i++) {
    // いまの回数から木を作る。0 番は「新しい」の印
    const parent = [-1], weight = [0], who = [-1], live = [0];
    for (let c = 0; c < 26; c++) {
      if (many[c] === 0) continue;
      live.push(parent.length);
      parent.push(-1);
      weight.push(many[c]);
      who.push(c);
    }
    while (live.length > 1) {
      sortBy(live, (v) => weight[v] * 100 + v);
      const a = live.shift()!;
      const b = live.shift()!;
      const v = parent.length;
      parent.push(-1);
      weight.push(weight[a] + weight[b]);
      who.push(-2);
      parent[a] = v;
      parent[b] = v;
      live.push(v);
    }
    const c = code(s[i]) - 97;
    let leaf = 0;
    for (let v = 0; v < who.length; v++) {
      if (who[v] === c) leaf = v;
    }
    let deep = 0, v = leaf;
    const $p: number[] = [];
    while (parent[v] >= 0) {
      v = parent[v];
      deep++;
      const $q = $p.push(v);
    }
    const cost = leaf === 0 ? deep + 8 : deep;
    bits += cost;
    many[c]++;
    $(leaf === 0 ? `「${s[i]}」は初めて出た。「新しい」の印 ${deep} ビットと、文字そのもの 8 ビットを送る。` : `「${s[i]}」は、いまの木では ${deep} ビット。`, Cells("文", [...s], { c: i, d: range(i) }), Tree("いまの木(下は回数)", parent, { c: leaf, p: $p }, { names: who.map((w) => (w === -1 ? "新" : w === -2 ? "" : "abcdefghijklmnopqrstuvwxyz"[w])), sub: weight.map(String) }), { 送ったビット: bits, "そのままだと": (i + 1) * 8 });
  }
  return bits;
}

export const card: Card = {
  id: "adaptive-huffman-coding",
  name: "1 度読みのハフマン符号",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(文字数 × 種類)",
  summary: "文字の回数を前もって数えずに、読みながら木を作り直し、よく出る文字ほど短い符号へ変えていく。",
  about: [
    "ふつうのハフマン符号は、先に全部を読んで回数を数え、その表も一緒に送らなければならない。1973 年からファラー、ギャラガー、クヌース、ヴィッターが、読みながら木を直す方法を作り上げた。送る側と受ける側が同じ手順で木を直すので、表を送る必要がない。",
  ],
  steps: [
    "まだ出ていない文字は「新しい」の印 + 文字そのもので送る",
    "出たことのある文字は、いまの木の符号で送る",
    "回数を 1 増やし、木を直す",
    "受け取る側も、同じ順に木を直す",
  ],
  traits: [
    "長所: 流れてくる文を、待たずに縮められる",
  ],
  legend: { c: "いま送る文字", p: "木の道", d: "送ったビット" },
  model: "毎回、木を最初から作り直す分かりやすい形にしている。結果の木の形は、少しずつ直す方法と違うことがある。",
  input: () => ["abacabad"],
  main: adaptive,
  check: (out: int) => out === 5 * 8 + range(8).length + 0 || (out > 40 && out < 64),
};

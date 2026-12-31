import { $, Table, eq, fill, type Card, type int } from "../kit.ts";

function mesi(ops: int[][]): int[] {
  // 0 = I、1 = S、2 = E、3 = M
  const st = fill(3, 0);
  let news = 0;
  const $n = "ISEM", $rows: string[][] = [];
  for (const [who, write] of ops) {
    const $old = st.slice();
    let others = 0;
    for (let k = 0; k < 3; k++) {
      if (k !== who && st[k] > 0) others++;
    }
    if (write === 1) {
      if (others > 0 || st[who] === 0) news++;
      for (let k = 0; k < 3; k++) st[k] = k === who ? 3 : 0;
    } else if (st[who] === 0) {
      news++;
      for (let k = 0; k < 3; k++) {
        if (k !== who && st[k] > 0) st[k] = 1;
      }
      st[who] = others > 0 ? 1 : 2;
    }
    const $a = $rows.push([`${who} が${write ? "書く" : "読む"}`, ...st.map((v) => $n[v])]), $r = $rows.length - 1;
    $(write ? `部品 ${who} が書く。${others > 0 ? "ほかの写しを使えなくしてから、M になる。" : $old[who] === 2 ? "E なので、だれにも知らせずに M になれる。" : $old[who] === 3 ? "もう M なので、知らせは要らない。" : "M になる。"}` : `部品 ${who} が読む。${$old[who] > 0 ? "手元の写しで済む。" : others > 0 ? "ほかも持っているので、みんな S になる。" : "ほかはだれも持っていないので E。"}`, Table("写しの状態", $rows, { c: [[$r, 0]], d: $rows.flatMap((r, q) => r.flatMap((v, c) => (c && v === "M" ? [[q, c]] : []))), p: $rows.flatMap((r, q) => r.flatMap((v, c) => (c && (v === "S" || v === "E") ? [[q, c]] : []))), s: st.flatMap((v, k) => (v === 0 && $old[k] > 0 ? [[$r, k + 1]] : [])) }, undefined, ["動き", "部品 0", "部品 1", "部品 2"]), { 知らせた回数: news });
  }
  return st;
}

export const card: Card = {
  id: "mesi-cache-coherence",
  name: "MESI(キャッシュの食い違いを防ぐ)",
  category: "並行処理・並列アルゴリズム",
  sub: "同期・相互排他",
  cost: "1 回の読み書きに数回の知らせ",
  summary: "計算の部品ごとの手元の写しに 4 つの状態を付け、だれかが書いたら、ほかの写しを使えなくする。",
  about: [
    "計算の部品が増えると、それぞれが手元に写しを持つようになった。1 人が書きかえると、ほかの写しは古くなる。毎回みんなに知らせると遅いので、「自分しか持っていない」ことが分かれば黙って書けるようにしたのが、1984 年にイリノイ大学で発表されたこの方法。いまの多くの CPU が、これを広げた形を使っている。",
  ],
  steps: [
    "M: 自分だけが、書きかえた写しを持つ",
    "E: 自分だけが、元と同じ写しを持つ",
    "S: ほかにも同じ写しがある",
    "I: 使えない",
    "書く前に、ほかの写しを I にする",
  ],
  traits: [
    "E の役目: 書くとき、だれにも知らせずに M になれる",
    "遅くなる形: 同じ場所を代わる代わる書くと、写しが行き来し続ける",
  ],
  legend: { c: "いま動いた部品", s: "使えなくなった写し", d: "書きかえた写し", p: "使える写し" },
  input: () => [[[0, 0], [0, 1], [1, 0], [2, 0], [2, 1], [0, 0], [1, 1], [1, 1]]],
  main: mesi,
  check: (out: int[]) => eq(out, [0, 3, 0]) && true,
};

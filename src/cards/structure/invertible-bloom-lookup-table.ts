import { $, Cells, Table, eq, fill, nextRand, range, sortAsc, type Card, type int } from "../kit.ts";

function decode(a: int[], b: int[], m: int): int[] {
  const many = fill(m, 0), mix = fill(m, 0), out: int[] = [], third = Math.floor(m / 3);
  const $see = (say: string, c: number[], p: number[]) => $(say, Table("引き算した表", [many, mix], { c: c.flatMap((i) => [[0, i], [1, i]]), p: p.flatMap((i) => [[0, i], [1, i]]) }, ["個数", "XOR"], range(m)), Cells("見つかった違い(+ は A だけ、− は B だけ)", out.map((v) => (v > 0 ? `+${v}` : `${v}`)), { d: range(out.length) }));
  for (let k = 0; k < a.length + b.length; k++) {
    const mine = k < a.length;
    const v = mine ? a[k] : b[k - a.length];
    const h = nextRand(nextRand(v));
    for (let t = 0; t < 3; t++) {
      const c = t * third + (Math.floor(h / Math.pow(7, t + 1)) % third);
      many[c] += mine ? 1 : -1;
      mix[c] ^= v;
    }
    if (k === a.length - 1) $see("A の番号を、3 つずつのマスに入れた。", range(m).filter((i) => many[i] > 0), []);
  }
  $see("B の番号を引く。同じ番号は消えて、違いだけが残る。", range(m).filter((i) => many[i] !== 0 || mix[i] !== 0), []);
  let moved = true;
  while (moved) {
    moved = false;
    for (let c = 0; c < m; c++) {
      if (many[c] !== 1 && many[c] !== -1) continue;
      const sign = many[c], v = mix[c];
      const h = nextRand(nextRand(v));
      let mine = false;
      for (let t = 0; t < 3; t++) {
        if (t * third + (Math.floor(h / Math.pow(7, t + 1)) % third) === c) mine = true;
      }
      if (!mine) continue;
      const $c: number[] = [];
      for (let t = 0; t < 3; t++) {
        const q = t * third + (Math.floor(h / Math.pow(7, t + 1)) % third);
        many[q] -= sign;
        mix[q] ^= v;
        const $q = $c.push(q);
      }
      out.push(sign * v);
      moved = true;
      $see(`マス ${c} には 1 つだけ残っていた。番号は ${v}(${sign > 0 ? "A" : "B"} だけにある)。ほかのマスからも消す。`, [c], $c.filter((q) => q !== c));
    }
  }
  return out;
}

export const card: Card = {
  id: "invertible-bloom-lookup-table",
  name: "取り出せるブルームフィルタ(IBLT)",
  category: "データ構造",
  sub: "確率的・キャッシュ構造",
  cost: "O(違いの数)",
  summary: "2 つの大きな集合の違いだけを、違いの数に比例する小さな表を 1 回送るだけで見つけ出す。",
  about: [
    "2 台の機械が持つ 100 万件のうち、違うのは数件だけ。全部を送るのはむだだ。2011 年、グッドリッチとミッツェンマッハーは、足したり引いたりできる表を考えた。片方の表からもう片方を引くと、同じ物は消えて、違いだけが残る。1 つだけ残ったマスから、順にほどいていく。",
  ],
  steps: [
    "マスごとに「個数」と「番号の XOR」を持つ",
    "番号ごとに 3 つのマスへ入れる",
    "相手の表を引くと、同じ番号は打ち消し合う",
    "個数が ±1 のマスから番号を取り出し、ほかの 2 マスからも消す。くり返す",
  ],
  traits: [
    "大きさ: 違いの数の 1.5 倍ほどのマスで足りる",
    "失敗: 1 つだけのマスがなくなると、途中で止まる",
  ],
  legend: { c: "いま取り出したマス", p: "一緒に消すマス", d: "見つかった違い" },
  model: "番号が正しいかを確かめる値は省いている。",
  big: true,
  input: () => [[12, 25, 31, 47, 58, 63], [12, 25, 36, 47, 58, 70], 12],
  main: decode,
  check: (out: int[]) => eq(sortAsc([...out]), [-70, -36, 31, 63]),
};

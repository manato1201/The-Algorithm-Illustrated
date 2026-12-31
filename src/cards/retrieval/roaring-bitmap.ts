import { $, Table, eq, range, type Card, type int } from "../kit.ts";

function roaring(ids: int[], blocks: int, size: int): int[] {
  const out: int[] = [], $r: (string | number)[][] = range(blocks).map((b) => [`${b * size}〜`, "", "", "", ""]);
  for (let b = 0; b < blocks; b++) {
    let many = 0, runs = 0, last = -5;
    for (const v of ids) {
      if (Math.floor(v / size) !== b) continue;
      many++;
      if (v !== last + 1) runs++;
      last = v;
    }
    const list = many * 4, bits = size, run = runs * 8;
    const best = Math.min(list, Math.min(bits, run));
    out.push(best);
    const $draw = (say: string, m: object) => $(say, Table("番号の有る無し(1 行 = 1 区間)", range(blocks).map((q) => range(size).map((k) => (ids.includes(q * size + k) ? 1 : 0))), { p: ids.map((v) => [Math.floor(v / size), v % size]).filter(([q]) => q !== b), c: ids.map((v) => [Math.floor(v / size), v % size]).filter(([q]) => q === b) }), Table("入れ物ごとの大きさ(ビット)", $r, m, undefined, ["区間", "列", "ビット", "始めと長さ", "選んだ物"]));
    $r[b] = [`${b * size}〜`, list, bits, run, ""];
    $draw(`区間 ${b}。${many} 個が、${runs} つの続きになっている。`, { c: [1, 2, 3].map((k) => [b, k]) });
    $r[b][4] = best === list ? "列" : best === run ? "始めと長さ" : "ビット";
    $draw(`いちばん小さいのは「${$r[b][4]}」で ${best} ビット。`, { d: [[b, best === list ? 1 : best === run ? 3 : 2], [b, 4]] });
  }
  return out;
}

export const card: Card = {
  id: "roaring-bitmap",
  name: "ローリングビットマップ",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "まとまりごとに O(1)〜O(個数)",
  summary: "番号の集合を区間に分け、少ない区間は番号の列、混んだ区間はビットの列、続きの区間は「始めと長さ」で、いちばん小さく持つ。",
  about: [
    "条件に合う何億件もの番号を持つとき、1 件 1 ビットなら速いが、まばらだと大半が 0 でむだになる。2014 年ごろ、シャンビやルミアたちは、区間ごとに入れ物の形を選ぶだけで、小ささと速さを両立できることを示した。いま多くの検索やデータベースの部品になっている。",
  ],
  steps: [
    "番号の上の桁で、区間に分ける",
    "区間ごとの個数と並びを見て、入れ物を選ぶ",
    "合わせるときは、同じ区間どうしだけを比べる",
  ],
  traits: [
    "選び方: 個数が少なければ列、多ければビット、続いていれば始めと長さ",
    "本物の大きさ: 1 区間は 65536 個、境目は 4096 個",
  ],
  legend: { c: "いま見ている区間", d: "選んだ入れ物", p: "入っている番号" },
  model: "区間を 16 個、番号 1 つを 4 ビット、続きの組を 8 ビットとして数えている。",
  input: () => [[1, 9, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 32, 34, 35, 38, 39, 41, 42, 44, 47, 50, 62], 4, 16],
  main: roaring,
  check: (out: int[]) => eq(out, [8, 8, 16, 8]),
};

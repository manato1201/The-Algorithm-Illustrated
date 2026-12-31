import { $, Cells, Table, eq, popcount, range, sortAsc, type Card, type int } from "../kit.ts";

function multiIndex(codes: int[], ask: int, parts: int, limit: int): int[] {
  const out: int[] = [], seen: int[] = [];
  const $b = (v: number) => range(12).map((k) => (v >> (11 - k)) & 1), $hit: number[][] = [];
  const $see = (say: string, c: number[][], bad: number[]) => $(say, Table("指紋(12 ビットを 3 つに切る)", [...codes.map($b), $b(ask)], { c, d: out.flatMap((i) => range(12).map((k) => [i, k])).filter(([i, k]) => !c.some(([a, b]) => a === i && b === k)), s: bad.flatMap((i) => range(12).map((k) => [i, k])).filter(([i, k]) => !c.some(([a, b]) => a === i && b === k)) }, [...codes.map((_, i) => `${i}`), "探す"]), Cells("見つかった物", out, { d: range(out.length) }), { 調べた数: seen.length });
  const $bad: number[] = [];
  for (let p = 0; p < parts; p++) {
    const shift = 8 - p * 4, key = (ask >> shift) & 15;
    const found: int[] = [];
    for (let i = 0; i < codes.length; i++) {
      if (((codes[i] >> shift) & 15) === key) found.push(i);
    }
    $see(`${p + 1} つ目のかけらが同じなのは ${found.length ? `${found.join("・")} 番` : "無い"}。`, [...found, codes.length].flatMap((i) => range(4).map((k) => [i, p * 4 + k])), $bad);
    for (const i of found) {
      if (seen.includes(i)) continue;
      seen.push(i);
      const d = popcount(codes[i] ^ ask);
      if (d <= limit) out.push(i);
      const $q = d <= limit ? 0 : $bad.push(i);
      $see(`${i} 番の本当の違いは ${d} ビット。${d <= limit ? `${limit} 以下なので見つかり。` : "多すぎる。"}`, [], $bad);
    }
  }
  return out;
}

export const card: Card = {
  id: "multi-index-hashing",
  name: "マルチインデックスハッシュ",
  category: "情報検索・ランキング",
  sub: "近似検索",
  cost: "かけらの数だけ表を引く",
  summary: "ビットの列をいくつかのかけらに切り、「違いが r 個以内なら、どれかのかけらはほぼ同じ」ことを使って、候補だけを調べる。",
  about: [
    "写真を 64 ビットの指紋で表すと、似た写真は数ビットだけ違う。だが「3 ビット以内で違う全部の指紋」を 1 つずつ引くと何万回にもなる。2012 年、ノルージたちは、はとの巣の考えを使い、指紋を切って別々の表に入れれば、ぴったり同じかけらを引くだけで候補が集まるとした。",
  ],
  steps: [
    "指紋を m 個のかけらに切り、かけらごとの表に入れる",
    "違いが m − 1 個までなら、少なくとも 1 つのかけらは全く同じ",
    "同じかけらを持つ物を集めて、本当の違いを数える",
  ],
  traits: [
    "長所: 取りこぼしが絶対にない",
    "条件: 許す違いが、かけらの数より少ないこと",
  ],
  legend: { c: "同じかけら", d: "見つかった物", s: "違いが多すぎた物" },
  input: () => [[2740, 2742, 1365, 2708, 3951, 644, 2676, 2996], 2741, 3, 2],
  main: multiIndex,
  check: (out: int[], codes: int[], ask: int) => eq(sortAsc(out), range(8).filter((i) => popcount(codes[i] ^ ask) <= 2)),
};

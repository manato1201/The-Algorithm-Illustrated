import { $, Cells, eq, range, type Card, type int } from "../kit.ts";

function skipIntersect(long: int[], short: int[]): int[] {
  const out: int[] = [], gap = Math.floor(Math.sqrt(long.length));
  let i = 0, looks = 0;
  for (const want of short) {
    const $see = (say: string, m: object) => $(say, Cells("長い列(下の印は飛び石)", long, m, { 石: i }), Cells("短い列", short, { c: short.indexOf(want) }), Cells("両方にある番号", out, { d: range(out.length) }), { 見た数: looks });
    while (i < long.length && long[i] < want) {
      looks++;
      if (i % gap === 0 && i + gap < long.length && long[i + gap] <= want) {
        $see(`${long[i]} の飛び先 ${long[i + gap]} は、まだ ${want} 以下。間を見ずに飛ぶ。`, { c: i, p: i + gap, i: range(gap - 1).map((k) => i + 1 + k) });
        i += gap;
      } else {
        $see(`${long[i]} は ${want} より小さい。1 つ進む。`, { c: i });
        i++;
      }
    }
    if (i < long.length && long[i] === want) out.push(want);
    looks++;
    $see(i < long.length && long[i] === want ? `${want} は両方にある。` : `${want} は長い列に無い。`, i < long.length ? { [long[i] === want ? "d" : "c"]: i } : {});
  }
  return out;
}

export const card: Card = {
  id: "skip-pointer-intersection",
  name: "スキップポインタ",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "O(√長さ) ずつ飛べる",
  summary: "長い文書番号の列に「ここまで飛べる」印を付けておき、短い列と合わせるときに、見なくてよい所を飛ばす。",
  about: [
    "めずらしい語とよくある語を両方含む文書を探すとき、よくある語の長い列を 1 つずつ見るのはむだだ。1996 年、モファットとゾーベルは、列に飛び石を置いて、目標より小さいと分かる区間を丸ごと飛ばす方法で、検索の手間が大きく減ることを示した。",
  ],
  steps: [
    "長い列に、√長さ ごとの飛び石を置く",
    "短い列の値を順に取り、長い列の飛び先を見る",
    "飛び先がまだ目標以下なら、一気に飛ぶ",
    "行き過ぎそうなら、1 つずつ進む",
  ],
  traits: [
    "長所: 片方がとても短いとき、ほとんどを見ずに済む",
    "目安: 長さ P なら、√P おきに置く",
  ],
  legend: { c: "いま見ている所", p: "飛んだ所", d: "両方にある番号", i: "飛ばした所" },
  input: () => [[2, 3, 5, 8, 11, 14, 17, 19, 23, 26, 29, 31, 37, 41, 43, 47], [8, 30, 41]],
  main: skipIntersect,
  check: (out: int[]) => eq(out, [8, 41]),
};

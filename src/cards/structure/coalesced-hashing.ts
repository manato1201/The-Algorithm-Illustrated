import { $, Table, fill, range, sum, type Card, type int } from "../kit.ts";

function coalesced(keys: int[], m: int): int[] {
  const val = fill(m, -1), next = fill(m, -1);
  let free = m - 1;
  for (const k of keys) {
    let at = k % m;
    const $home = at, $p: number[] = [];
    if (val[at] >= 0) {
      const $a = $p.push(at);
      while (next[at] >= 0) {
        at = next[at];
        const $b = $p.push(at);
      }
      while (val[free] >= 0) free--;
      next[at] = free;
      at = free;
    }
    val[at] = k;
    $($p.length ? `${k} の場所は ${$home} だが、ふさがっている。鎖の終わり ${$p[$p.length - 1]} から、後ろの空き ${at} へつなぐ。` : `${k} を 11 で割った余りは ${at}。空いているので置く。`, Table("ハッシュ表", [val.map((v) => (v < 0 ? "" : v)), next.map((v) => (v < 0 ? "" : `→${v}`))], { c: [[0, at]], p: $p.map((i) => [1, i]), d: range(m).filter((i) => val[i] >= 0 && i !== at).map((i) => [0, i]) }, ["値", "次"], range(m)));
  }
  return val;
}

export const card: Card = {
  id: "coalesced-hashing",
  name: "合体ハッシュ法",
  category: "データ構造",
  sub: "確率的・キャッシュ構造",
  cost: "平均 O(1)",
  summary: "表の空いている所にぶつかった値を置き、「次はどこ」という番号でつなぐ、鎖と空き探しのいいとこ取りのハッシュ表。",
  about: [
    "外に鎖をのばす方法は場所を余分に使い、空きを順に探す方法は、かたまりができて遅くなる。1965 年、ウィリアムズは、表の中の空きを使いながら番号でつなぐ方法を考えた。違う鎖が途中で合わさることから「合体」と呼ばれる。表がほとんど埋まっても、速さが落ちにくい。",
  ],
  steps: [
    "ハッシュで決まる場所が空いていれば、そこに置く",
    "ふさがっていれば、鎖の終わりまで進む",
    "表の後ろから空きを探して置く",
    "鎖の終わりから、そこへ番号でつなぐ",
  ],
  traits: [
    "名前の由来: 別の鎖の途中に置かれた値で、鎖が合わさる",
    "改良: ぶつかり専用の場所を少し用意しておく",
  ],
  legend: { c: "いま置いた所", p: "たどった鎖", d: "入っている値" },
  input: () => [[21, 34, 10, 43, 55, 32, 20], 11],
  main: coalesced,
  check: (out: int[]) => sum(out.map((v) => (v >= 0 ? 1 : 0))) === 7,
};

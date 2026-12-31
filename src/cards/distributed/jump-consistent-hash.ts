import { $, Cells, nextRand, range, type Card, type int } from "../kit.ts";

function jumpHash(keys: int[], n: int): int[] {
  const out: int[] = [];
  for (const key of keys) {
    let s = nextRand(nextRand(key)), b = -1, j = 0;
    const $step: number[] = [];
    while (j < n) {
      b = j;
      s = nextRand(s);
      j = Math.floor((b + 1) * (2147483647 / s));
      $step.push(b);
      $(j < n ? `キー ${key}。台 ${b} にいる。くじを引くと、次に引っ越すのは台が ${j + 1} 台になったとき。` : `キー ${key}。次に引っ越すのは ${n} 台より先。台 ${b} に決まり。`, Cells("台", range(n), { i: $step.slice(0, -1), [j < n ? "c" : "d"]: b, p: j < n ? j : -1 } as Record<string, number | number[]>), Cells("決まった置き場所", [...out, ...(j < n ? [] : [b])]));
    }
    out.push(b);
  }
  return out;
}

export const card: Card = {
  id: "jump-consistent-hash",
  name: "ジャンプ一貫ハッシュ",
  category: "分散システム",
  sub: "データ分散・整合性",
  cost: "O(log 台数)",
  summary: "表を 1 つも持たず、短い式で「次に引っ越す台数」へ飛びながら、キーの置き場所を決める。",
  about: [
    "コンシステントハッシュは、輪の上に点を何千個も置く表が要る。2014 年、グーグルのランピングとヴィーチは、「台数が 1 つ増えるたび、キーは 1/台数 の確率で新しい台へ引っ越す」ことを、くじを引きながら一気に飛んで調べる 5 行ほどの式にした。",
  ],
  steps: [
    "キーを種にして、くじを引く",
    "くじから、次に引っ越す台数へ飛ぶ",
    "台数を超えたら、最後にいた台が置き場所",
  ],
  traits: [
    "長所: 表が要らず、台を足したときの引っ越しが最も少ない",
    "弱点: 台は番号の最後だけで増減できる",
  ],
  legend: { c: "いまの場所", p: "飛び先", d: "決まった場所", i: "通った所" },
  big: true,
  input: () => [[7, 21, 35, 58, 90, 123], 10],
  main: jumpHash,
  check: (out: int[]) => out.length === 6 && out.every((v) => v >= 0 && v < 10),
};

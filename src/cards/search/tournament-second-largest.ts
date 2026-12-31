import { $, INF, Tree, eq, fill, range, sorted, type Card, type int } from "../kit.ts";

function firstAndSecond(a: int[]): int[] {
  const n = a.length, tree = fill(2 * n, 0);
  for (let i = 0; i < n; i++) tree[n + i] = a[i];
  const $par = range(2 * n - 1).map((i) => (i ? Math.floor((i + 1) / 2) - 1 : -1)), $nm = () => tree.slice(1).map((x) => x || "?");
  for (let i = n - 1; i >= 1; i--) {
    tree[i] = Math.max(tree[2 * i], tree[2 * i + 1]);
    $(`${tree[2 * i]} と ${tree[2 * i + 1]} が戦い、${tree[i]} が勝ち上がる。`, Tree("勝ち抜き戦", $par, { c: [2 * i - 1, 2 * i], s: i - 1 }, { names: $nm() }));
  }
  let at = 1, second = -INF;
  const $lost: int[] = [];
  // 1 位の道をたどり、負かした相手の最大を取る
  while (at < n) {
    const left = tree[2 * at] === tree[1];
    second = Math.max(second, left ? tree[2 * at + 1] : tree[2 * at]);
    $lost.push(left ? 2 * at : 2 * at - 1);
    at = left ? 2 * at : 2 * at + 1;
    $(`1 位の ${tree[1]} が負かした ${tree[$lost.at(-1)! + 1]} を候補に入れる。`, Tree("勝ち抜き戦", $par, { s: $lost, d: range(2 * n - 1).filter((k) => tree[k + 1] === tree[1]) }, { names: $nm() }), { いまの2位: second });
  }
  $(`候補 ${$lost.length} 人の最大 ${second} が 2 位。`, Tree("勝ち抜き戦", $par, { p: range(2 * n - 1).filter((k) => tree[k + 1] === second), d: 0 }, { names: $nm() }));
  return [tree[1], second];
}

export const card: Card = {
  id: "tournament-second-largest",
  name: "勝ち抜き戦で 2 番目を求める",
  category: "探索",
  sub: "配列探索",
  cost: "比較 n + ⌈log₂ n⌉ − 2 回",
  summary: "勝ち抜き戦で 1 位を決め、1 位に負けた相手だけから 2 位を選ぶ。",
  about: [
    "2 番目に大きい値を素直に求めると、比較が約 2n 回かかる。2 位は必ず 1 位と直接当たって負けているので、勝ち抜き戦の記録を残しておけば、候補は log₂ n 人しかいない。これより少ない回数では求められないことも証明されている。",
  ],
  steps: [
    "隣どうしを戦わせ、勝った方を次の回へ進める",
    "最後に残った 1 位について、負かした相手を集める",
    "その中の最大が 2 位",
  ],
  traits: [
    "比較の回数: 1 位に n−1 回、2 位に ⌈log₂ n⌉−1 回",
    "歴史: 1883 年に、ルイス・キャロルがテニス大会の 2 位の決め方の不公平さとして論じた",
    "一般化: 続ければ勝ち抜き戦ソートになる",
  ],
  legend: { c: "戦った", d: "1 位", s: "1 位に負けた相手", p: "2 位" },
  input: () => [[6, 3, 8, 5, 9, 2, 7, 4]],
  main: firstAndSecond,
  check: (out: int[], a: int[]) => eq(out, sorted(a).reverse().slice(0, 2)),
};

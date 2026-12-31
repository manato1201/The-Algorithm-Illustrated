import { $, Cells, eq, nextRand, range, sorted, type Card, type int } from "../kit.ts";

function shuffleBag(kinds: int, n: int, seed: int): int[] {
  let bag: int[] = [], s = seed;
  const out: int[] = [];
  const $raw: number[] = [];
  let $r = seed + 4;
  for (let i = 0; i < n; i++) {
    if (bag.length === 0) bag = range(kinds);
    s = nextRand(s);
    const k = Math.floor(s / 64) % bag.length;
    const v = bag[k];
    bag.splice(k, 1);
    out.push(v);
    $r = nextRand($r);
    $raw.push(Math.floor($r / 64) % kinds);
    const $n = (a: number[]) => a.map((q) => "赤青緑黄紫"[q]);
    $(`袋から「${$n([v])[0]}」を引いた。${bag.length ? `残りは ${bag.length} 枚。` : "空になったので、次は全部入れ直す。"}`, Cells("袋の中", $n(bag), { d: range(bag.length) }), Cells("袋から引いた列", $n(out), { c: i }), Cells("ただの乱数の列(くらべるため)", $n($raw), { s: range(1, i + 1).filter((q) => $raw[q] === $raw[q - 1]) }));
  }
  return out;
}

export const card: Card = {
  id: "shuffle-bag-randomizer",
  name: "シャッフルバッグ(袋から引く乱数)",
  category: "ゲーム/競技プログラミング",
  sub: "ゲームバランス・乱数制御",
  cost: "1 回が O(1)",
  summary: "札を全部入れた袋から 1 枚ずつ引き、空になったら入れ直すことで、かたよりの少ない乱数にする。",
  about: [
    "本当の乱数は、人には「かたよっている」と感じられる。同じ物が 5 回続いたり、ほしい物が 20 回出なかったりするからだ。落ち物パズルの公式ルールでは、7 種類を袋に入れて引く「7 種 1 巡」を使い、どの形も必ず 12 個以内に 1 度は来るようにしている。",
  ],
  steps: [
    "全種類の札を袋に入れる",
    "くじで 1 枚引き、袋から出す",
    "空になったら、全種類を入れ直す",
  ],
  traits: [
    "保証: 7 種類なら、同じ物の間は最大 12 個",
    "調整: 札の数を増やすと、本当の乱数に近づく",
  ],
  legend: { c: "いま引いた札", d: "袋に残った札", s: "ただの乱数で続いた" },
  big: true,
  input: () => [5, 15, 31],
  main: shuffleBag,
  check: (out: int[]) => range(3).every((k) => eq(sorted(out.slice(k * 5, k * 5 + 5)), [0, 1, 2, 3, 4])),
};

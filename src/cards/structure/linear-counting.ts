import { $, Plot, Table, f, fill, nextRand, range, series, type Card, type int, type float } from "../kit.ts";

function countDistinct(ids: int[], m: int): float {
  const on = fill(m, 0), guess: float[] = [], $real: number[] = [], $set = new Set<number>();
  for (const v of ids) {
    const h = Math.floor(nextRand(nextRand(v)) / 8) % m;
    on[h] = 1;
    let zero = 0;
    for (const b of on) {
      if (b === 0) zero++;
    }
    guess.push(-m * Math.log(zero / m));
    const $a = $set.add(v), $q = $real.push($set.size);
    $(`${v} はマス ${h} に当たる。0 のマスは ${zero} 個。見積もりは ${f(guess[guess.length - 1], 1)} 種類。`, Table("ビットの表", range(4).map((r) => on.slice(r * 8, r * 8 + 8)), { c: [[Math.floor(h / 8), h % 8]], p: range(m).filter((i) => on[i] && i !== h).map((i) => [Math.floor(i / 8), i % 8]) }), Plot("種類の数(横は見た件数)", { box: [0, 0, ids.length, 24], line: { d: [series(guess, 1)], i: [series($real, 1)] } }), { 本当の種類: $set.size });
  }
  return guess[guess.length - 1];
}

export const card: Card = {
  id: "linear-counting",
  name: "線形カウンティング",
  category: "データ構造",
  sub: "確率的・キャッシュ構造",
  cost: "O(件数)",
  summary: "番号を小さなビットの表に当て、「まだ 0 のままのマスの割合」だけから、何種類あったかを見積もる。",
  about: [
    "重なりのある大量の番号が何種類かを、番号を覚えずに知りたい。1990 年、ワンたちは、当たったマスの数を数えるのではなく、「空いているマスの割合」から逆算すれば、ぶつかった分まで補えることを示した。種類が少ないときは、いまも高度な方法の中で一緒に使われている。",
  ],
  steps: [
    "番号からマスを決め、1 にする",
    "0 のマスの割合 V を数える",
    "−(マスの数) × log V が、種類の見積もり",
  ],
  traits: [
    "得意: 種類がマスの数の数倍までのとき",
    "多すぎると: 0 のマスがなくなり、計算できない",
  ],
  legend: { c: "いま当たったマス", p: "1 のマス", d: "見積もり", i: "本当の種類" },
  big: true,
  input: () => [[3, 17, 3, 42, 8, 25, 17, 61, 9, 33, 8, 54, 71, 25, 88, 90, 14, 3, 66, 29, 37, 42], 32],
  main: countDistinct,
  check: (out: float, ids: int[]) => Math.abs(out - new Set(ids).size) < 3,
};

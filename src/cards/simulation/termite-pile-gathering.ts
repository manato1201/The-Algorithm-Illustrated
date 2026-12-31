import { $, Bars, Table, fill, nextRand, range, sum, type Card, type int } from "../kit.ts";

function termites(n: int, ants: int, steps: int, seed: int): int[] {
  const wood = fill(n, 0), at: int[] = [], hold = fill(ants, 0);
  let s = seed, left = 14;
  while (left > 0) {
    s = nextRand(nextRand(s));
    const i = s % n;
    if (wood[i] === 0) {
      wood[i] = 1;
      left--;
    }
  }
  for (let k = 0; k < ants; k++) at.push(k * Math.floor(n / ants));
  const $piles: number[] = [], $count = () => range(n).filter((i) => wood[i] && !wood[(i + n - 1) % n]).length, $see = (say: string) => { const z = $piles.push($count()); $(say, Table("世界(● は木くず。12 マスずつ折り返し)", range(3).map((r) => range(12).map((c) => (wood[r * 12 + c] ? "●" : ""))), { c: at.map((i) => [Math.floor(i / 12), i % 12]), p: range(n).filter((i) => wood[i] && !at.includes(i)).map((i) => [Math.floor(i / 12), i % 12]) }), Bars("固まりの数", $piles, { d: z - 1 }), { 運んでいる木くず: sum(hold) }); };
  $see("14 個の木くずが散らばっている。");
  for (let t = 1; t <= steps; t++) {
    for (let k = 0; k < ants; k++) {
      s = nextRand(nextRand(s));
      const go = s % 2 === 0 ? 1 : -1;
      at[k] = (at[k] + go + n) % n;
      if (wood[at[k]] === 0) continue;
      if (hold[k] === 0) {
        hold[k] = 1;
        wood[at[k]] = 0;
        // 拾ったら、少し離れた所へ跳ぶ
        s = nextRand(nextRand(s));
        at[k] = (at[k] + (s % n)) % n;
      } else {
        let i = at[k];
        while (wood[i] === 1) i = (i + go + n) % n;
        wood[i] = 1;
        hold[k] = 0;
        s = nextRand(nextRand(s));
        at[k] = (at[k] + (s % n)) % n;
      }
    }
    if (t <= 30 && t % 10 === 0 || t % 300 === 0) $see(`${t} 歩目。拾っては、別の木くずの横に置く。固まりは ${$count()} 個。`);
  }
  // 持ったままの分を、固まりの横に置く
  for (let k = 0; k < ants; k++) {
    if (hold[k] === 0) continue;
    let i = at[k];
    while (wood[i] === 0) i = (i + 1) % n;
    while (wood[i] === 1) i = (i + 1) % n;
    wood[i] = 1;
    hold[k] = 0;
  }
  $see("運んでいた分も置いた。");
  return wood;
}

export const card: Card = {
  id: "termite-pile-gathering",
  name: "シロアリの山作り",
  category: "シミュレーション・群知能",
  sub: "群れ行動シミュレーション",
  cost: "1 歩が O(アリの数)",
  summary: "木くずに当たったら拾い、別の木くずに当たったらその横に置く。だれも命令しないのに、散らばった木くずが山に集まる。",
  about: [
    "シロアリは、設計図も指揮者もなしに、人の背より高い塚を作る。1994 年、レズニックは、子どもも試せる言葉 StarLogo で、「拾う・置く」の 2 つの決まりだけのシロアリを見せた。山は消えることはあっても新しくはできないので、必ず数が減っていく。集まりの知恵を学ぶ見本になっている。",
  ],
  steps: [
    "でたらめに歩く",
    "手ぶらで木くずに当たったら、拾う",
    "持っているときに別の木くずに当たったら、となりの空き地に置く",
    "くり返すと、山の数が減っていく",
  ],
  traits: [
    "理由: 山は消えることはあっても、新しくできることはない",
    "仲間: 似た物どうしを集める形にすると、データの分類に使える",
  ],
  legend: { c: "シロアリ", p: "木くず", d: "固まりの数" },
  model: "横 1 列の世界で、置くときは近くの空き地を探す形にしている。",
  big: true,
  input: () => [36, 6, 3000, 5],
  main: termites,
  check: (out: int[]) => sum(out) === 14,
};

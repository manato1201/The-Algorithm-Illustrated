import { $, Cells, Table, type Card, type int } from "../kit.ts";

function powMod(a: int, e: int, n: int): int {
  let r = 1, b = a % n, k = e;
  while (k > 0) {
    if (k % 2 === 1) r = (r * b) % n;
    b = (b * b) % n;
    k = Math.floor(k / 2);
  }
  return r;
}
function paillierSum(p: int, q: int, votes: int[], noise: int[]): int {
  const n = p * q, nn = n * n, lam = (p - 1) * (q - 1);
  let all = 1;
  const $c: number[] = [];
  $(`n = ${n}。箱には n² = ${nn} より小さい数が入る。`, Table("票", [votes, votes.map(() => null)], undefined, ["中身", "暗号文"]), { 積: all });
  for (let i = 0; i < votes.length; i++) {
    const c = (powMod(n + 1, votes[i], nn) * powMod(noise[i], n, nn)) % nn;
    $c.push(c);
    $(`${votes[i]} を、乱数 ${noise[i]} で隠して ${c} にした。`, Table("票", [votes, votes.map((_, k) => $c[k] ?? null)], { c: [[1, i]] }, ["中身", "暗号文"]));
    all = (all * c) % nn;
    $(`暗号文のまま掛け合わせて ${all}。`, Table("票", [votes, votes.map((_, k) => $c[k] ?? null)], { s: [[1, i]] }, ["中身", "暗号文"]), { 積: all });
  }
  // L(x) = (x - 1) / n。λ の逆数を掛けて中身を取り出す
  const v = Math.floor((powMod(all, lam, nn) - 1) / n);
  let inv = 1;
  while ((inv * lam) % n !== 1) inv++;
  const total = (v * inv) % n;
  $(`掛けた結果だけを開くと ${total}。1 票ごとの中身は開いていない。`, Cells("開いた合計", [total], { d: 0 }));
  return total;
}

export const card: Card = {
  id: "paillier-encryption",
  name: "ペイエ暗号",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(log n)",
  summary: "暗号のまま掛け算すると、中身が足し算される公開鍵暗号。",
  about: [
    "投票の集計をしたいが、1 票ごとの中身は誰にも見せたくない。1999 年のこの暗号は、暗号文どうしを掛けてから開くと、中身の合計だけが出てくる。中身を見ずに計算する「準同型暗号」の代表。",
  ],
  steps: [
    "素数 p, q から n を作り、g = n + 1 とする",
    "暗号文は gᵐ × rⁿ を n² で割った余り(r は乱数)",
    "暗号文どうしを掛けると、中身の m が足される",
    "秘密の値 λ を使って開く",
  ],
  traits: [
    "できる計算: 足し算と、決まった数を掛けること",
    "乱数 r の役目: 同じ中身でも、違う暗号文になる",
    "使いどころ: 電子投票、合計だけを知りたい集計",
  ],
  legend: { c: "いま作った暗号文", s: "掛け合わせた暗号文", d: "開いた合計" },
  model: "素数はとても小さくしてある。",
  big: true,
  input: () => [5, 7, [3, 8, 6], [2, 3, 4]],
  main: paillierSum,
  check: (out: int) => out === 17,
};

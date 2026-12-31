import { $, Cells, Table, fill, nextRand, range, type Card, type int } from "../kit.ts";

function senseBarrier(people: int, rounds: int, seed: int): int {
  const mine = fill(people, 0), wait = fill(people, 0), done = fill(people, 0);
  let flag = 0, count = 0, open = 0, s = seed;
  while (open < rounds) {
    s = nextRand(nextRand(s));
    const who = s % people;
    if (wait[who] === 1) {
      // 旗が自分の向きになったかを見る
      if (flag !== mine[who]) continue;
      wait[who] = 0;
    }
    mine[who] = 1 - mine[who];
    done[who]++;
    count++;
    if (count === people) {
      count = 0;
      flag = mine[who];
      open++;
      for (let k = 0; k < people; k++) wait[k] = 0;
    } else wait[who] = 1;
    const $last = count === 0;
    $($last ? `${who} 番が最後に着いた。人数を 0 に戻し、旗を ${flag} に裏返す。全員が通れる。` : `${who} 番が着いて、自分の向きを ${mine[who]} にする。旗はまだ ${flag} なので待つ。`, Table("人", [mine, done], { [$last ? "d" : "c"]: $last ? range(people).flatMap((k) => [[0, k], [1, k]]) : [[0, who]], s: $last ? [] : range(people).filter((k) => wait[k] === 1 && k !== who).map((k) => [0, k]) }, ["自分の向き", "着いた回数"], range(people).map((k) => `${k} 番`)), Cells("みんなの旗", [flag], { [$last ? "d" : "s"]: 0 }), { 着いた人数: count, そろった回数: open });
  }
  return open;
}

export const card: Card = {
  id: "sense-reversing-barrier",
  name: "向きを変える待ち合わせ",
  category: "並行処理・並列アルゴリズム",
  sub: "同期・相互排他",
  cost: "1 回に 人数分の知らせ",
  summary: "全員がそろうまで待つ場所を、旗の向きを毎回裏返すことで、何回でも続けて安全に使えるようにする。",
  about: [
    "人数を数えて 0 に戻すだけの待ち合わせでは、足の速い人が次の回に入ってしまい、遅い人が前の回から出られなくなることがある。1988 年ごろ、待つ合図を「0 か 1 か」ではなく「前と逆の向きか」にすれば、戻す手間もなく、回どうしが混ざらないことが示された。",
  ],
  steps: [
    "自分の向きを裏返す",
    "着いた人数を 1 増やす",
    "最後の人なら、人数を 0 に戻し、みんなの旗を自分の向きにする",
    "最後でなければ、旗が自分の向きになるまで待つ",
  ],
  traits: [
    "長所: 旗を元に戻す時間が要らない",
    "人数が多いとき: 木の形に集めると、取り合いが減る",
  ],
  legend: { c: "いま着いた人", s: "待っている人", d: "通れるようになった人" },
  big: true,
  input: () => [4, 3, 9],
  main: senseBarrier,
  check: (out: int) => out === 3,
};

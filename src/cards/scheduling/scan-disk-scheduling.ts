import { $, Cells, Plot, eq, sortAsc, sortBy, type Card, type int } from "../kit.ts";

function elevator(request: int[], start: int): int[] {
  const up: int[] = [], down: int[] = [], out: int[] = [];
  for (const r of request) {
    if (r >= start) up.push(r);
    else down.push(r);
  }
  sortAsc(up);
  sortBy(down, (r) => -r);
  let at = start, moved = 0;
  const $path: [number, number][] = [[start, 0]];
  $(`いまは ${start} の場所。上にも下にも要求がある。`, Plot("読み取り部の動き(縦は順番)", { line: { c: [$path] }, pt: { p: request.map((r) => [r, 0]), c: [[start, 0]] } }));
  for (const list of [up, down]) {
    for (const r of list) {
      moved += Math.abs(r - at);
      at = r;
      out.push(r);
      $path.push([r, -out.length]);
      $(`${r} へ${list === up ? "上りながら" : "下りながら"}寄る。動いた距離は ${moved}。`, Plot("読み取り部の動き(縦は順番)", { line: { c: [$path] }, pt: { p: request.filter((q) => !out.includes(q)).map((q) => [q, 0]), d: $path.slice(1, -1), c: [$path.at(-1)!] } }), Cells("こなした順", out, { d: out.length - 1 }));
    }
  }
  return out;
}

export const card: Card = {
  id: "scan-disk-scheduling",
  name: "エレベーター法(SCAN)",
  category: "スケジューリング",
  sub: "CPUスケジューリング",
  cost: "O(n log n)",
  summary: "ディスクの読み取り部を、エレベーターのように片道ずつ往復させ、途中の要求をまとめてこなす。",
  about: [
    "回る円盤のディスクでは、読み取り部を動かす時間がいちばん長い。近い順に行くと、遠い要求がいつまでも待たされる。エレベーターのように、上りきってから下れば、動く距離も短く、誰も置き去りにならない。1960 年代からディスクの制御で使われた。",
  ],
  steps: [
    "いまの場所より先にある要求を、近い順にこなす",
    "その向きの要求がなくなったら、向きを変える",
    "戻りながら、残りをこなす",
  ],
  traits: [
    "長所: 待ち時間の最悪が、往復 1 回分に収まる",
    "いま: SSD には動く部分がないので、この並べ替えはいらない",
  ],
  legend: { c: "いまの場所", p: "残っている要求", d: "こなした要求" },
  input: () => [[98, 183, 37, 122, 14, 124, 65, 67], 53],
  main: elevator,
  check: (out: int[]) => eq(out, [65, 67, 98, 122, 124, 183, 37, 14]),
};

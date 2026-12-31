import { $, Bars, Cells, fill, range, type Card, type int } from "../kit.ts";

function tinyLfu(request: int[], size: int, reset: int): int {
  const count = fill(8, 0), box: int[] = [];
  let hit = 0;
  for (let t = 0; t < request.length; t++) {
    const p = request[t];
    count[p]++;
    if (t > 0 && t % reset === 0) {
      for (let i = 0; i < 8; i++) count[i] = Math.floor(count[i] / 2);
      $("決まった回数が来たので、数を全部半分にして、昔の人気を薄める。", Cells("要求", request, { c: t }), Bars("おおまかな人気", count, { c: range(8) }), Cells("キャッシュ(左が古い)", box), { 当たり: hit });
    }
    if (box.includes(p)) {
      hit++;
      const i = box.indexOf(p);
      box.splice(i, 1);
      box.push(p);
      $(`${p} は当たり。`, Cells("要求", request, { c: t }), Bars("おおまかな人気", count, { c: p }), Cells("キャッシュ(左が古い)", box, { d: box.length - 1 }), { 当たり: hit });
    } else if (box.length < size) {
      box.push(p);
      $(`空きがあるので ${p} を入れる。`, Cells("要求", request, { c: t }), Bars("おおまかな人気", count, { c: p }), Cells("キャッシュ(左が古い)", box, { c: box.length - 1 }), { 当たり: hit });
    } else {
      const old = box[0], win = count[p] > count[old];
      if (win) {
        box.shift();
        box.push(p);
      }
      $(win ? `${p}(${count[p]} 回)は、候補の ${old}(${count[old]} 回)より人気がある。入れ替える。` : `${p}(${count[p]} 回)は、候補の ${old}(${count[old]} 回)に勝てない。キャッシュには入れない。`, Cells("要求", request, { c: t }), Bars("おおまかな人気", count, { c: p, p: old }), Cells("キャッシュ(左が古い)", box, { d: win ? box.length - 1 : 0 }), { 当たり: hit });
    }
  }
  return hit;
}

export const card: Card = {
  id: "tinylfu-admission",
  name: "TinyLFU の入場審査",
  category: "スケジューリング",
  sub: "キャッシュ置換ポリシー",
  cost: "1 回が O(1)",
  summary: "新しく来た物と追い出される物の「最近の人気」を比べ、勝った方だけをキャッシュに置く。",
  about: [
    "キャッシュの多くは「何を追い出すか」だけを考え、新しく来た物は無条件に入れてしまう。2017 年ごろのアインジガーたちは「入れる価値があるか」を先に調べることにした。人気は小さな表でおおまかに数え、ときどき半分にして、昔の人気を忘れさせる。",
  ],
  steps: [
    "すべての要求を、小さな数え表に足す",
    "満員のとき、新しい物と、追い出す候補の回数を比べる",
    "新しい物が多いときだけ入れ替える。一定の回数ごとに、全部の数を半分にする",
  ],
  traits: [
    "長所: 少ないメモリで、当たる割合がとても高い",
    "注意: 急に人気の出た物が入りにくいので、小さな LRU を前に置く",
  ],
  legend: { c: "新しく来た物", p: "追い出しの候補", s: "負けた物", d: "残った物" },
  input: () => [[1, 1, 2, 2, 1, 3, 4, 2, 5, 3, 3, 3], 2, 10],
  main: tinyLfu,
  check: (out: int) => out === 4,
};

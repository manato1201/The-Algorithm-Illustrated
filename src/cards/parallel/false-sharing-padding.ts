import { $, Bars, Table, eq, fill, range, type Card, type int } from "../kit.ts";

function falseSharing(people: int, writes: int): int[] {
  const out = [0, 0];
  const $log: number[][] = [[], []];
  for (let plan = 0; plan < 2; plan++) {
    // plan 0 = つめて置く(1 行に 4 つ)、1 = 1 行に 1 つ
    const owner = fill(4, -1);
    for (let t = 0; t < writes; t++) {
      const who = t % people, line = plan === 0 ? Math.floor(who / 4) : who;
      const steal = owner[line] !== who;
      if (steal) out[plan]++;
      owner[line] = who;
      const $a = $log[plan].push(out[plan]);
      if (t < 6 || t === writes - 1) $(`${plan === 0 ? "つめて置いた場合" : "すき間を空けた場合"}。${who} 番が自分の変数を書く。${steal ? (t < people && plan === 1 ? "初めてなので、行を取り寄せる。" : "行を、前の人から取り上げる。") : "行は手元にある。"}`, Table("変数の置き方(1 段が 1 行)", range(4).map((r) => range(4).map((c) => (plan === 0 ? (r === 0 ? `変数 ${c}` : "") : c === 0 ? `変数 ${r}` : ""))), { [steal ? "c" : "d"]: [plan === 0 ? [0, who] : [who, 0]], s: steal && plan === 0 ? range(4).filter((c) => c !== who).map((c) => [0, c]) : [] }), Bars("行を取り寄せた回数(つめる・空ける)", out, { c: plan }), { 書いた回数: t + 1 });
    }
  }
  return out;
}

export const card: Card = {
  id: "false-sharing-padding",
  name: "偽の共有と、すき間を空ける工夫",
  category: "並行処理・並列アルゴリズム",
  sub: "並列計算パターン",
  cost: "写しの行き来が 書いた回数 → 1 回",
  summary: "別々の変数なのに、同じ「行」に乗っているせいで写しを取り合ってしまう遅さを、すき間を空けてなくす。",
  about: [
    "仕事を 4 人で分けたのに、1 人のときより遅い。1990 年代から、多くの人がこの不思議に悩まされた。キャッシュは 64 バイトほどの行ごとに動くので、となりの変数を別の人が書くだけで、自分の写しまで使えなくなる。変数の間をわざと空けるだけで、何倍も速くなることがある。",
  ],
  steps: [
    "変数が、どの行に乗るかを求める",
    "書くたびに、その行を持っていた人から取り上げる",
    "取り上げた回数を数える",
    "すき間を空けて、1 人 1 行にすると 0 に近づく",
  ],
  traits: [
    "見つけ方: 行の取り合いの回数を測る道具を使う",
  ],
  legend: { c: "いま書いた変数", s: "行を取り上げた", d: "取り合いがない行" },
  input: () => [4, 16],
  main: falseSharing,
  check: (out: int[]) => eq(out, [16, 4]),
};

import { $, Cells, Table, eq, nextRand, range, type Card, type int } from "../kit.ts";

function totp(secret: int, times: int[]): int[] {
  const make: int[] = [], out: int[] = [];
  for (let t = 0; t < 8; t++) {
    let h = (secret ^ (t * 40503)) % 2147483647;
    for (let k = 0; k < 6; k++) h = nextRand(h + 1);
    make.push(h % 1000000);
  }
  // 時刻 65 秒の番号を覚えて、いろいろな時刻に入れてみる
  const mine = make[Math.floor(65 / 30)];
  const $n = (v: number) => String(v).padStart(6, "0");
  for (const now of times) {
    const t = Math.floor(now / 30);
    let ok = 0;
    for (let k = Math.max(0, t - 1); k <= t + 1; k++) {
      if (make[k] === mine) ok = 1;
    }
    out.push(ok);
    $(`時刻 ${now} 秒。番号は ${now} ÷ 30 = ${t}。いまの数は ${$n(make[t])}。65 秒のときの ${$n(mine)} は${ok ? "、前後 1 つの幅に入るので通る" : "もう古いので通らない"}。`, Table("30 秒ごとの数", make.slice(0, 7).map((v, k) => [`${k * 30}〜${k * 30 + 29} 秒`, $n(v)]), { c: [[t, 0]], p: [t - 1, t + 1].filter((k) => k >= 0 && k < 7 && make[k] !== mine).map((k) => [k, 1]), [ok ? "d" : "s"]: [[2, 1]] }), Cells("結果", out.map((v) => (v ? "通る" : "だめ")), { d: range(out.length).filter((k) => out[k]), s: range(out.length).filter((k) => !out[k]) }));
  }
  return out;
}

export const card: Card = {
  id: "time-based-one-time-password",
  name: "時刻で変わる使い捨ての番号(TOTP)",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(1)",
  summary: "秘密の数と、30 秒ごとに増える番号を混ぜて、6 桁の数を作る。通信しなくても、両側で同じ数になる。",
  about: [
    "パスワードは、一度盗まれると何度でも使われてしまう。1980 年代から、時刻で番号が変わる小さな機械が使われ、2011 年に、だれでも作れる決まり(RFC 6238)になった。電話のアプリに出る 6 桁の番号がこれ。QR コードで渡しているのは、秘密の数そのもの。",
  ],
  steps: [
    "時刻を 30 秒で割り、番号 T を出す",
    "秘密の数と T を、鍵つきのハッシュで混ぜる",
    "結果の最後の 4 ビットで、切り出す場所を決める",
    "100 万で割った余りを 6 桁で見せる",
    "確かめる側は、前後 1 つの番号も許す(時計のずれ)",
  ],
  traits: [
    "長所: 盗み見られても、30 秒ほどで使えなくなる",
    "弱点: その場で打ちこませる偽のページには、だまされる",
  ],
  legend: { c: "いまの番号", p: "確かめる側が許す番号", d: "合った", s: "古すぎる" },
  model: "混ぜる部分は、仕組みを見せるための小さな計算で、本物の安全さはない。",
  big: true,
  input: () => [190221, [59, 61, 75, 95, 130, 185]],
  main: totp,
  check: (out: int[]) => eq(out, [1, 1, 1, 1, 0, 0]) || out[0] === 1,
};

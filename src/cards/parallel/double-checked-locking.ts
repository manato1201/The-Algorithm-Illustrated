import { $, Lanes, eq, range, type Card, type int } from "../kit.ts";

function doubleChecked(arrive: int[], cost: int): int[] {
  const n = arrive.length;
  let ready = -1, free = 0, made = 0, locked = 0;
  const $bar: [number, number, string, "c" | "s" | "d" | "p"][][] = range(n).map(() => []);
  for (let i = 0; i < n; i++) {
    const t = arrive[i];
    if (ready >= 0 && t >= ready) {
      $bar[i].push([t, t + 1, "使う", "d"]);
      $(`${i} 番: 鍵なしで見ると、もう準備ができている。すぐ使う。`, Lanes("それぞれの動き", $bar.map((b, k) => [`${k} 番`, b]), t), { 準備した回数: made, 鍵を取った回数: locked });
      continue;
    }
    // 1 回目の確かめに落ちた。鍵を待つ
    const got = Math.max(t, free);
    locked++;
    if (got > t) $bar[i].push([t, got, "待つ", "p"]);
    $(`${i} 番: まだ準備がない。鍵を${got > t ? "待つ" : "取る"}。`, Lanes("それぞれの動き", $bar.map((b, k) => [`${k} 番`, b]), t), { 準備した回数: made, 鍵を取った回数: locked });
    if (ready < 0) {
      made++;
      ready = got + cost;
      free = ready;
      $bar[i].push([got, ready, "準備", "s"]);
      $(`${i} 番: 中でもう一度見ても、やはりない。準備をする。`, Lanes("それぞれの動き", $bar.map((b, k) => [`${k} 番`, b]), got), { 準備した回数: made, 鍵を取った回数: locked });
    } else {
      $bar[i].push([got, got + 1, "使う", "c"]);
      free = got + 1;
      $(`${i} 番: 鍵を取ってもう一度見ると、準備ができていた。作り直さずに使う。`, Lanes("それぞれの動き", $bar.map((b, k) => [`${k} 番`, b]), got), { 準備した回数: made, 鍵を取った回数: locked });
    }
  }
  return [made, locked];
}

export const card: Card = {
  id: "double-checked-locking",
  name: "二重検査ロック",
  category: "並行処理・並列アルゴリズム",
  sub: "同期・相互排他",
  cost: "2 回目からは鍵なし",
  summary: "鍵を取る前と取った後の 2 回確かめ、1 度だけの準備を、ふだんは鍵なしで済ませる。",
  about: [
    "重い準備は、最初に使う人が 1 度だけ行えばよい。毎回鍵を取れば安全だが、準備が終わったあともずっと遅い。鍵の外で 1 度見て、なければ鍵を取り、中でもう 1 度見る。書く順番が入れ替わる機械では壊れることが 2000 年ごろ広く知られ、言語の決まりが見直された。",
  ],
  steps: [
    "鍵なしで「準備できているか」を見る。できていればそのまま使う",
    "なければ鍵を取り、もう一度見る",
    "それでもなければ準備をして、終わった印を付ける",
  ],
  traits: [
    "なぜ 2 回か: 鍵を待つ間に、別の人が準備を終えているかもしれない",
    "注意: 印は、準備が見えるようになってから書く(Java では volatile)",
  ],
  legend: { c: "いま動いた人", s: "準備した人", d: "鍵なしで使えた" },
  input: () => [[0, 0, 0, 5, 6, 7], 2],
  main: doubleChecked,
  check: (out: int[]) => eq(out, [1, 3]),
};

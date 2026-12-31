import { $, Cells, type Card, type int } from "../kit.ts";

function eliasFano(a: int[], limit: int, ask: int): int {
  let l = 0;
  while (a.length * (1 << (l + 1)) <= limit) l++;
  const low: int[] = [], high: int[] = [];
  let now = 0;
  const $see = (say: string, i: number, h: number, d = false) => $(say, Cells("数の列", a, { [d ? "d" : "c"]: i }), Cells(`下の ${l} 桁`, low.map((v) => v.toString(2).padStart(l, "0")), { [d ? "d" : "c"]: i }), Cells("上の桁(個数だけ 1、区切りに 0)", high, { [d ? "d" : "c"]: h, p: high.map((v, k) => (v && k !== h ? k : -1)) }), { ビット数: low.length * l + high.length, "そのままだと": a.length * 6 });
  for (let i = 0; i < a.length; i++) {
    const up = a[i] >> l;
    low.push(a[i] & ((1 << l) - 1));
    while (now < up) {
      high.push(0);
      now++;
    }
    high.push(1);
    $see(`${a[i]} = ${a[i].toString(2).padStart(6, "0")}。下の ${l} 桁と、上の ${up} に分ける。上の桁が変わった分だけ 0 を書いてから 1。`, i, high.length - 1);
  }
  let seen = -1, at = 0;
  for (let k = 0; k < high.length; k++) {
    if (high[k] === 1) seen++;
    if (seen === ask) {
      at = k;
      break;
    }
  }
  const out = ((at - ask) << l) | low[ask];
  $see(`${ask} 番目を読む。${ask} 番目の 1 は場所 ${at}。${at} − ${ask} = ${at - ask} が上の桁で、下の桁 ${low[ask]} と合わせて ${out}。`, ask, at, true);
  return out;
}

export const card: Card = {
  id: "elias-fano-encoding",
  name: "イライアス・ファノ符号",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "1 個が約 2 + log(範囲 ÷ 個数) ビット",
  summary: "だんだん大きくなる数の列を、下の桁はそのまま、上の桁は「何個ずつあるか」で書き、縮めたまま i 番目をすぐ読めるようにする。",
  about: [
    "大きな索引では、増えていく番号の列が場所の大半を使う。差を取って縮めると小さくなるが、i 番目を読むには初めから足さなければならない。1970 年代にイライアスとファノが考えたこの形は、ほとんど限界まで小さいのに、どこでもすぐ読める。2010 年代に検索の道具として見直された。",
  ],
  steps: [
    "それぞれの数を、下の l 桁と、残りの上の桁に分ける",
    "下の桁は、そのまま並べる",
    "上の桁の値ごとに、個数だけ 1 を書き、最後に 0 を書く",
    "i 番目は、i 番目の 1 の場所から i を引けば上の桁になる",
  ],
  traits: [
    "l の決め方: log2(範囲 ÷ 個数) の切り捨て",
    "長所: x 以上の最初の数を探すのも速い",
  ],
  legend: { c: "いま書いた数", p: "上の桁の 1", d: "読み出した数" },
  input: () => [[3, 4, 7, 13, 14, 15, 21, 25, 36, 38], 40, 7],
  main: eliasFano,
  check: (out: int) => out === 25,
};

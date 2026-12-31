import { $, Seq, Table, type Card, type int, type Mark } from "../kit.ts";

function transfer(key: int[], msg: int[], x: int[], want: int, k: int): int {
  const n = key[0], e = key[1], d = key[2];
  const $log: [number, number, string, Mark][] = [], $t: (string | number)[][] = [["", ""], ["", ""], ["", ""]], $see = (say: string, m: object) => $(say, Seq("やりとり", ["送る人", "受け取る人"], $log.map((r, i) => [r[0], r[1], r[2], i === $log.length - 1 ? "c" : "i"] as [number, number, string, Mark])), Table("送る人の手元", $t, m, ["でたらめの数 x", "解いた k", "送る数"], ["文 0", "文 1"]));
  $t[0] = [...x];
  let $q = $log.push([0, 1, `x = ${x.join(", ")}`, "c"]);
  $see(`送る人が、公開の鍵と 2 つの数 ${x.join("・")} を渡す。`, { c: [[0, 0], [0, 1]] });
  let v = 1;
  for (let i = 0; i < e; i++) v = (v * k) % n;
  v = (v + x[want]) % n;
  $q = $log.push([1, 0, `v = ${v}`, "c"]);
  $see(`文 ${want} が欲しい。秘密の ${k} を暗号化し、x${want} を足した ${v} を返す。`, {});
  const sent: int[] = [];
  for (let b = 0; b < 2; b++) {
    const c = (v - x[b] + n) % n;
    let kk = 1;
    for (let i = 0; i < d; i++) kk = (kk * c) % n;
    sent.push((msg[b] + kk) % n);
    $t[1][b] = kk;
    $see(`v から x${b} を引いて解くと ${kk}。どちらが本物の k か、送る人には分からない。`, { c: [[1, b]], p: [[0, b]] });
  }
  $t[2] = [...sent];
  $q = $log.push([0, 1, sent.join(", "), "c"]);
  $see(`それぞれの文に、解いた数を足して両方送る。`, { c: [[2, 0], [2, 1]] });
  const got = (sent[want] - k + n) % n;
  $see(`受け取る人は ${k} を引いて、文 ${want} の ${got} だけを読める。もう片方は読めない。`, { d: [[2, want]], s: [[2, 1 - want]] });
  return got;
}

export const card: Card = {
  id: "oblivious-transfer",
  name: "紛失通信(どちらを受け取ったか分からない)",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "べき乗を数回",
  summary: "送る人は 2 つの文を用意し、受け取る人は片方だけを読める。しかも送る人には、どちらが読まれたか分からない。",
  about: [
    "1981 年にラビンが考え、1985 年にエヴェンたちが今の形にした。「2 つのうち 1 つだけ教えるが、どちらを選んだかは知りたくない」という不思議な約束が、実は、秘密を見せずに一緒に計算する技術の土台になることが、のちに証明された。",
  ],
  steps: [
    "送る人が、RSA の鍵と 2 つのでたらめな数 x0, x1 を出す",
    "受け取る人は、欲しい方の x に、自分の秘密 k を暗号化して足して返す",
    "送る人は、両方の x を引いて、それぞれ秘密の鍵で解く",
    "2 つの文に、それぞれの答えを足して送る。k を知る方だけが読める",
  ],
  traits: [
    "送る人から見ると: どちらの k も、もっともらしい",
    "受け取る人から見ると: もう片方は、でたらめにしか見えない",
  ],
  legend: { c: "いま送った数", p: "秘密の数", d: "読めた文" },
  input: () => [[33, 3, 7], [12, 25], [5, 19], 1, 4],
  main: transfer,
  check: (out: int) => out === 25,
};

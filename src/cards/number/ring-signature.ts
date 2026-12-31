import { $, Graph, Table, circleXY, fill, nextRand, range, type Card, type int } from "../kit.ts";

function power(b: int, x: int): int {
  let r = 1, v = b % 467, k = x;
  while (k > 0) {
    if (k % 2 === 1) r = (r * v) % 467;
    v = (v * v) % 467;
    k = Math.floor(k / 2);
  }
  return r;
}
function digest(msg: int, r: int): int {
  return (((msg * 31 + r) * 7919) % 104729) % 233;
}
function ringSign(secrets: int[], me: int, seed: int): int[] {
  // 467 = 2 × 233 + 1。4 は 233 回掛けると 1 に戻る
  const n = secrets.length, msg = 77, open: int[] = [], e = fill(n, 0), s = fill(n, 0);
  let r = nextRand(nextRand(seed));
  for (const x of secrets) open.push(power(4, x));
  const $on = fill(n, 0), $sg = fill(n, 0), $see = (say: string, c: number, m: "c" | "d", edge: number) => $(say, Graph("仲間の輪(下は鎖の数 e)", n, range(n).map((i) => [i, (i + 1) % n] as [number, number]), m === "d" ? { d: range(n) } : { c, p: range(n).filter((i) => $sg[i] && i !== c) }, { [m]: edge }, { dir: true, xy: circleXY(n), names: range(n).map((i) => `${i} 番`), sub: range(n).map((i) => ($on[i] ? String(e[i]) : "")) }), Table("署名の中身", [open, range(n).map((i) => ($on[i] ? e[i] : "")), range(n).map((i) => ($sg[i] ? s[i] : ""))], m === "d" ? { d: range(n).map((i) => [2, i]) } : { c: [[2, c]] }, ["公開の鍵", "鎖の数 e", "答え s"], range(n).map((i) => `${i} 番`)));
  const k = (r % 232) + 1;
  let at = (me + 1) % n;
  e[at] = digest(msg, power(4, k));
  const $a = $on.splice(at, 1, 1);
  $see(`${me} 番が署名する。でたらめな数 ${k} で約束を作り、次の ${at} 番の鎖の数を ${e[at]} に決める。`, me, "c", me);
  while (at !== me) {
    r = nextRand(nextRand(r));
    s[at] = r % 233;
    const next = (at + 1) % n;
    e[next] = digest(msg, (power(4, s[at]) * power(open[at], e[at])) % 467);
    const $b = $sg.splice(at, 1, 1), $c = $on.splice(next, 1, 1);
    $see(`${at} 番の答えは、でたらめに ${s[at]} とする。公開の鍵だけを使って、次の鎖の数 ${e[next]} を出す。`, at, "c", at);
    at = next;
  }
  s[me] = (k + 233 * 233 - secrets[me] * e[me]) % 233;
  const $d = $sg.splice(me, 1, 1);
  $see(`1 周して戻った。${me} 番だけが、自分の秘密の数を使って、輪が閉じる答え ${s[me]} を出せる。`, me, "c", me);
  let v = e[0];
  for (let i = 0; i < n; i++) v = digest(msg, (power(4, s[i]) * power(open[i], v)) % 467);
  $see(`確かめる人は e = ${e[0]} から 1 周する。${v} に戻ったので本物。4 人のだれが閉じたかは、見分けられない。`, -1, "d", 0);
  return [e[0], v];
}

export const card: Card = {
  id: "ring-signature",
  name: "リング署名(仲間のだれかの署名)",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(人数)",
  summary: "仲間のだれか 1 人が署名したことは確かめられるが、だれかは分からない署名。輪のように計算をつなぎ、秘密を持つ人だけが輪を閉じられる。",
  about: [
    "2001 年、リベスト、シャミア、タウマンは「秘密をどうやって漏らすか」という題の論文で、内閣のだれかからの情報だと証明しつつ、名前は明かさない方法を示した。手品のように 1 か所だけ秘密の計算で帳尻を合わせると、外からはどこで合わせたのかが見えない。匿名の投票や、支払いの仕組みにも使われる。",
  ],
  steps: [
    "自分の番に、でたらめな数で「約束」を作る",
    "次の人から順に、でたらめな答えと、その人の公開の鍵で、輪をつないでいく",
    "自分に戻ったら、秘密の数で答えを合わせて輪を閉じる",
    "確かめる人は、1 周して初めの値に戻るかを見る",
  ],
  traits: [
    "仲間の許し: 要らない。公開の鍵さえあれば、だれでも輪に入れられる",
    "仲間: 2 度使うと分かる形にすると、匿名の支払いに使える",
  ],
  legend: { c: "いま計算した人", p: "でたらめな答えの人", d: "輪が閉じた" },
  model: "小さな数で仕組みだけを見せている。本物はとても大きな数を使う。",
  big: true,
  input: () => [[57, 101, 23, 160], 2, 12],
  main: ringSign,
  check: (out: int[]) => out[0] === out[1],
};

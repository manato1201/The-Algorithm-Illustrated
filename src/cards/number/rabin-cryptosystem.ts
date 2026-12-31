import { $, Cells, Table, type Card, type int } from "../kit.ts";

function rabin(p: int, q: int, m: int): int[] {
  const n = p * q, c = (m * m) % n, out: int[] = [];
  const $r: (string | number)[][] = [["n = p × q", n], ["暗号文", ""], ["p での平方根", ""], ["q での平方根", ""]], $see = (say: string, k: number) => $(say, Table("計算", $r, { c: [[k, 1]] }), Cells("候補", out.length ? out : ["", "", "", ""], { d: out.indexOf(m), c: out.length && out[out.length - 1] !== m ? out.length - 1 : -1 }), { 秘密の素数: `${p} と ${q}` });
  $see(`p = ${p}、q = ${q}。公開するのは n = ${n} だけ。`, 0);
  $r[1][1] = c;
  $see(`文 ${m} を 2 乗し、${n} で割った余り ${c} を送る。`, 1);
  let rp = 1, rq = 1;
  for (let i = 0; i < Math.floor((p + 1) / 4); i++) rp = (rp * c) % p;
  for (let i = 0; i < Math.floor((q + 1) / 4); i++) rq = (rq * c) % q;
  $r[2][1] = `${rp} と ${p - rp}`;
  $see(`${p} の世界で、2 乗すると ${c % p} になる数は ${rp} と ${p - rp}。`, 2);
  $r[3][1] = `${rq} と ${q - rq}`;
  $see(`${q} の世界では ${rq} と ${q - rq}。`, 3);
  for (const a of [rp, p - rp]) {
    for (const b of [rq, q - rq]) {
      let x = a;
      while (x % q !== b) x += p;
      out.push(x);
      $see(`${p} で割って ${a} 余り、${q} で割って ${b} 余る数は ${x}。${x === m ? "これが元の文。" : ""}`, 3);
    }
  }
  return out;
}

export const card: Card = {
  id: "rabin-cryptosystem",
  name: "ラビン暗号",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(log n) 回のかけ算",
  summary: "2 乗して n で割った余りを暗号文にする。解くには素因数が要ることが証明されていて、答えが 4 つ出るのが特徴。",
  about: [
    "RSA 暗号は、破るのが素因数分解と同じ難しさかどうか、まだ証明されていない。1979 年、ラビンは、2 乗だけを使えば「破れるなら素因数分解もできる」と証明できる暗号を作った。その代わり、平方根が 4 つ出るので、どれが本物かを見分ける印が要る。",
  ],
  steps: [
    "4 で割って 3 余る素数 p と q を選び、n = pq を公開する",
    "暗号文 = m² を n で割った余り",
    "p と q のそれぞれで、(n + 1) ÷ 4 乗を使って平方根を求める",
    "中国の余りの定理で合わせると、4 つの候補になる",
  ],
  traits: [
    "見分け方: 決まった形の印を、元の文に付けておく",
    "弱点: 好きな暗号文を解いてもらえると、鍵が破られる",
  ],
  legend: { c: "いま求めた数", p: "秘密の素数", d: "元の文" },
  input: () => [7, 11, 20],
  main: rabin,
  check: (out: int[]) => out.includes(20) && out.every((r) => (r * r) % 77 === 400 % 77),
};

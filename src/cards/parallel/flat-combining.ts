import { $, Bars, Table, eq, range, type Card, type int } from "../kit.ts";

function combine(rounds: int[][]): int[] {
  let total = 0, locks = 0;
  for (let r = 0; r < rounds.length; r++) {
    const job = [...rounds[r]], n = job.length, left = n > 0 ? [...job] : [0];
    let boss = 0;
    while (job[boss] === 0) boss++;
    locks++;
    const $see = (say: string, k: number) => $(say, Table("1 人ずつの紙", [job.map((v) => (v ? `+${v}` : "")), job.map((v, i) => (v ? (left[i] ? "待ち" : "済み") : ""))], { c: [[0, boss]], p: job.flatMap((v, i) => (v && i !== boss && left[i] ? [[0, i]] : [])), d: job.flatMap((v, i) => (v && !left[i] ? [[1, i]] : [])) }, ["仕事", "様子"], range(n).map((i) => (i === boss ? `${i} まとめ役` : `${i} 番`))), Bars("共有の合計", [total], { [k < 0 ? "p" : "d"]: 0 }), { 鍵を取った回数: locks });
    $see(`${r + 1} 回目。みんなが仕事を紙に書く。鍵を取れた ${boss} 番がまとめ役。`, -1);
    for (let i = 0; i < n; i++) {
      if (left[i] === 0) continue;
      total += left[i];
      left[i] = 0;
      $see(`まとめ役が ${i} 番の「+${job[i]}」を${i === boss ? "" : "代わりに"}片付ける。合計は ${total}。`, i);
    }
  }
  return [total, locks];
}

export const card: Card = {
  id: "flat-combining",
  name: "まとめ役が代わりに片付ける",
  category: "並行処理・並列アルゴリズム",
  sub: "ロックフリー構造・分散協調",
  cost: "1 回の鍵で たまった仕事の全部",
  summary: "鍵を取れた 1 人が、待っている全員の仕事をまとめて片付ける。鍵の取り合いと、写しの行き来が減る。",
  about: [
    "みんなが 1 つの列を取り合うと、鍵の受け渡しだけで時間が過ぎる。2010 年、ヘンドラーたちは、鍵を取れなかった人は仕事を紙に書いて待ち、取れた人が全員分を片付ける方が速いことを示した。データがまとめ役の手元に留まるので、細かく鍵を分けるより速いこともある。",
  ],
  steps: [
    "仕事を、自分の紙に書く",
    "鍵を取ろうとする",
    "取れた人は、全部の紙を見て、代わりに片付ける",
    "取れない人は、自分の答えが書かれるのを待つ",
  ],
  traits: [
    "さらに速く: 足す仕事と引く仕事は、共有の物に触れずに打ち消せる",
  ],
  legend: { c: "まとめ役", p: "紙に書いた仕事", d: "片付いた仕事" },
  input: () => [[[5, 0, 3, 0], [2, 7, 0, 4], [0, 1, 6, 8]]],
  main: combine,
  check: (out: int[]) => eq(out, [36, 3]),
};

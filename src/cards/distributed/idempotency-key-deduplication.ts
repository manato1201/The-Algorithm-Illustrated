import { $, Cells, Seq, eq, type Card, type int, type Mark } from "../kit.ts";

function pay(jobs: int[][], luck: int[], start: int): int[] {
  // luck: 0 = 知らせが消える、1 = 無事、2 = 返事だけが消える
  let money = start, tries = 0;
  const seen: int[] = [], reply: int[] = [], $m: [number, number, string, Mark][] = [];
  for (const [key, cost] of jobs) {
    let ok = false;
    while (!ok) {
      const l = tries < luck.length ? luck[tries] : 1;
      tries++;
      const $see = (say: string) => $(say, Seq("やりとり", ["お客さん", "銀行"], $m.slice(-8)), Cells("覚えている番号", seen, { d: seen.length - 1 }), { 残高: money, 送った回数: tries });
      if (l === 0) {
        const $a = $m.push([0, 1, `${key} 番: ${cost} 円`, "s"]);
        $see(`${key} 番の知らせが途中で消えた。返事がないので、同じ番号で送り直す。`);
        continue;
      }
      const $b = $m.push([0, 1, `${key} 番: ${cost} 円`, "c"]), $old = seen.includes(key);
      if (!seen.includes(key)) {
        money -= cost;
        seen.push(key);
        reply.push(money);
      }
      const answer = reply[seen.indexOf(key)];
      const $c = $m.push([1, 0, `済み。残り ${answer} 円`, l === 2 ? "s" : $old ? "p" : "d"]);
      if (l === 2) {
        $see(`お金は送られたが、返事が消えた。お客さんには、済んだか分からない。`);
        continue;
      }
      ok = true;
      $see($old ? `${key} 番はもう済んでいる。お金は動かさず、前の答えだけを返す。` : `${key} 番は初めて。${cost} 円を送り、番号を覚える。`);
    }
  }
  return [money, tries];
}

export const card: Card = {
  id: "idempotency-key-deduplication",
  name: "冪等キーによる重複よけ",
  category: "分散システム",
  sub: "データ分散・整合性",
  cost: "1 件が O(1)",
  summary: "やり直しの知らせに同じ番号を付け、受け取る側が番号を覚えておくことで、2 度届いても 1 度だけ行う。",
  about: [
    "「お金を送って」の返事が来ないとき、届かなかったのか、返事だけが消えたのかは、送った側には分からない。やり直すと 2 度送るかもしれず、やめると送られていないかもしれない。番号を付けて「もう済んだか」を受け取る側に見分けてもらえば、安心して何度でもやり直せる。",
  ],
  steps: [
    "送る側は、仕事ごとに 1 つの番号を付ける",
    "返事がなければ、同じ番号のまま送り直す",
    "受け取る側は、覚えている番号なら、前の答えだけを返す",
  ],
  traits: [
    "考え方: 「必ず 1 度だけ届く」は作れないが、「何度でも届く + 重複よけ」で同じ結果になる",
    "注意: 番号の記録と仕事は、まとめて 1 度に書きこむ",
  ],
  legend: { c: "送った知らせ", s: "途中で消えた", d: "済んだ仕事", p: "前の答えを返した" },
  input: () => [[[101, 30], [102, 50], [103, 20], [104, 40]], [1, 0, 2, 1, 1, 2, 0, 1], 200],
  main: pay,
  check: (out: int[]) => eq(out, [60, 8]),
};

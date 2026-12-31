import { $, Cells, Table, fill, range, type Card, type int } from "../kit.ts";

function maglev(size: int, like: int[][], down: int): int[] {
  const n = like.length;
  let before = fill(size, -1), changed = 0;
  for (const gone of [-1, down]) {
    const seat = fill(size, -1), next = fill(n, 0);
    let full = 0;
    const $see = (say: string, m: object) => $(say, Cells("席の割り当て(3 台のとき)", gone < 0 ? seat.map((v) => (v < 0 ? "" : "ABC"[v])) : before.map((v) => "ABC"[v]), gone < 0 ? m : {}), Cells("席の割り当て(B が抜けたとき)", gone < 0 ? range(size).map(() => "") : seat.map((v) => (v < 0 ? "" : "ABC"[v])), gone < 0 ? {} : m), Table("好きな順番", like.map(([a, b]) => range(size).map((j) => (a + j * b) % size)), { c: next.map((v, i) => [i, v - 1]).filter(([, v]) => v >= 0) }, ["A", "B", "C"]));
    while (full < size) {
      for (let i = 0; i < n; i++) {
        if (i === gone || full === size) continue;
        let c = (like[i][0] + next[i] * like[i][1]) % size;
        while (seat[c] >= 0) {
          next[i]++;
          c = (like[i][0] + next[i] * like[i][1]) % size;
        }
        seat[c] = i;
        next[i]++;
        full++;
        if (gone < 0 || full % 3 === 0) $see(`台 ${"ABC"[i]} が、好きな順で空いている席 ${c} を取る。`, { c });
      }
    }
    if (gone < 0) before = seat;
    else {
      for (let c = 0; c < size; c++) {
        if (seat[c] !== before[c]) changed++;
      }
      $see(`B が抜けても、変わったのは ${changed} 席。ほかの席は同じ台のまま。`, { d: range(size).filter((c) => seat[c] === before[c]), s: range(size).filter((c) => seat[c] !== before[c]) });
    }
  }
  return [changed];
}

export const card: Card = {
  id: "maglev-hashing",
  name: "マグレブハッシュ(割り当て表)",
  category: "分散システム",
  sub: "データ分散・整合性",
  cost: "表作りに O(表の大きさ × log)",
  summary: "台ごとの「好きな順番」で空いた席を交互に取らせ、均等で、台が減ってもほとんど変わらない表を作る。",
  about: [
    "通信を何台ものサーバーに振り分ける装置が、途中で別の台へ送ってしまうと、つながりが切れる。2016 年、グーグルは、全部の振り分け装置が相談なしに同じ表を作り、台が減っても残りの割り当てをほとんど変えない方法を発表した。",
  ],
  steps: [
    "台ごとに「初めの席」と「飛ばす数」をハッシュで決める",
    "順番に、自分の好きな順で空いた席を 1 つ取る",
    "席が全部埋まるまで回る",
    "届いた物は、ハッシュ % 席の数 の台へ送る",
  ],
  traits: [
    "長所: どの台もほぼ同じ数の席を持ち、調べるのは 1 回",
    "決まり: 席の数は素数にする(好きな順が全部の席を回る)",
  ],
  legend: { c: "いま取った席", d: "前と同じ割り当て", s: "変わった席" },
  input: () => [13, [[3, 4], [0, 2], [3, 1]], 1],
  main: maglev,
  check: (out: int[]) => out[0] <= 8,
};

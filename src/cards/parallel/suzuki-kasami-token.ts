import { $, Cells, Graph, Table, circleXY, eq, fill, range, sorted, type Card, type int, type Marks } from "../kit.ts";

function suzukiKasami(n: int, want: int[]): int[] {
  const ask = fill(n, 0), done = fill(n, 0), queue: int[] = [], out: int[] = [];
  const wait = [...want];
  let token = 0, mail = 0;
  const $see = (m: Marks, e: [number, number][] = [], em: Marks = {}) => Graph("計算機", n, e, m, em, { dir: true, xy: circleXY(n), names: range(n).map((i) => `${i}${i === token ? " 札" : ""}`) });
  while (wait.length > 0) {
    // 2 台までが、同時に頼む
    const batch: int[] = [];
    while (batch.length < 2 && wait.length > 0) {
      const w = wait.shift()!;
      batch.push(w);
    }
    for (const i of batch) {
      ask[i]++;
      if (i !== token) mail += n - 1;
      $(i === token ? `${i} 番は札を持っているので、だれにも頼まずに入れる。` : `${i} 番が、全員に「${ask[i]} 回目の頼み」を送る。`, $see({ p: i, d: token }, i === token ? [] : range(n).filter((k) => k !== i).map((k) => [i, k]), { c: i === token ? [] : range(n - 1) }), Table("札に書いた数と、頼みの数", [ask, done], { p: [[0, i]] }, ["頼んだ回数", "済んだ回数"]), Cells("札の中の列", queue), { 手紙: mail });
    }
    for (let k = 0; k < n; k++) {
      const i = (token + k) % n;
      if (ask[i] === done[i] + 1 && !queue.includes(i)) queue.push(i);
    }
    while (queue.length > 0) {
      const to = queue.shift()!;
      const $from = token;
      if (to !== token) mail++;
      token = to;
      out.push(to);
      done[to] = ask[to];
      $($from === to ? `${to} 番が札を持ったまま仕事をする。` : `札を ${$from} 番から ${to} 番へ渡す。${to} 番が仕事をする。`, $see({ d: to }, $from === to ? [] : [[$from, to]], { d: $from === to ? [] : [0] }), Table("札に書いた数と、頼みの数", [ask, done], { d: [[1, to]] }, ["頼んだ回数", "済んだ回数"]), Cells("札の中の列", queue), { 手紙: mail });
    }
  }
  return out;
}

export const card: Card = {
  id: "suzuki-kasami-token",
  name: "鈴木・笠見のトークン法",
  category: "並行処理・並列アルゴリズム",
  sub: "ロックフリー構造・分散協調",
  cost: "O(n) 通",
  summary: "1 つしかない札を持つ計算機だけが仕事をでき、頼まれた札を順番に渡していく。",
  about: [
    "離れた計算機どうしには、共通の鍵を置く場所がない。1985 年、鈴木と笠見は「札を持つ人だけが入れる」方法で、頼む手紙を全員に送り、札の中に順番の列を入れておくことを示した。札を持っていれば、通信なしで何度でも入れる。",
  ],
  steps: [
    "入りたい計算機は、全員に番号付きの頼みを送る",
    "札を持つ計算機は、仕事が終わったら、待っている計算機を札の列に加える",
    "列の先頭に札を渡す",
  ],
  traits: [
    "通信の数: 札がなければ n 通、持っていれば 0 通",
    "見分け方: 頼みの番号と済んだ番号を比べ、古い頼みを捨てる",
  ],
  legend: { d: "札を持つ", p: "頼んでいる", c: "手紙の送り先" },
  input: () => [4, [2, 1, 3, 1]],
  main: suzukiKasami,
  check: (out: int[]) => out.length === 4 && eq(sorted(out), [1, 1, 2, 3]),
};

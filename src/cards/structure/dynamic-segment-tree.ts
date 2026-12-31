import { $, Tree, range, type Card, type int } from "../kit.ts";

function dynamicTree(size: int, puts: int[][], l: int, r: int): int {
  const left = [-1], right = [-1], all = [0], lo = [0], hi = [size];
  const $see = (say: string, m: object) => $(say, Tree("作った節(下は番号の範囲)", range(left.length).map((v) => range(left.length).findIndex((u) => left[u] === v || right[u] === v)), m, { names: all.map(String), sub: lo.map((a, i) => (hi[i] - a === 1 ? `${a}` : `${a}〜${hi[i] - 1}`)) }), { 節の数: left.length });
  for (const [at, v] of puts) {
    let x = 0;
    const $p: number[] = [], $new: number[] = [];
    while (true) {
      all[x] += v;
      const $a = $p.push(x);
      if (hi[x] - lo[x] === 1) break;
      const mid = Math.floor((lo[x] + hi[x]) / 2), goLeft = at < mid;
      let y = goLeft ? left[x] : right[x];
      if (y < 0) {
        y = left.length;
        left.push(-1);
        right.push(-1);
        all.push(0);
        lo.push(goLeft ? lo[x] : mid);
        hi.push(goLeft ? mid : hi[x]);
        if (goLeft) left[x] = y;
        else right[x] = y;
        const $b = $new.push(y);
      }
      x = y;
    }
    $see(`番号 ${at} に ${v} を足す。無かった節を ${$new.length} 個作った。`, { c: $new, p: $p.filter((q) => !$new.includes(q)) });
  }
  let total = 0;
  const stack = [0], $use: number[] = [];
  while (stack.length > 0) {
    const x = stack.pop()!;
    if (x < 0 || hi[x] <= l || r <= lo[x]) continue;
    if (l <= lo[x] && hi[x] <= r) {
      total += all[x];
      const $a = $use.push(x);
      $see(`${l}〜${r - 1} の合計。範囲に収まる節の ${all[x]} を足して ${total}。`, { d: $use });
      continue;
    }
    stack.push(right[x]);
    stack.push(left[x]);
  }
  return total;
}

export const card: Card = {
  id: "dynamic-segment-tree",
  name: "必要な所だけ作るセグメント木",
  category: "データ構造",
  sub: "区間・累積クエリ構造",
  cost: "O(log 範囲)",
  summary: "番号の範囲が 10 億もあっても、値を入れた道の節だけを作ることで、少ない場所で区間の合計を答える。",
  about: [
    "ふつうのセグメント木は、番号の範囲の 2 倍の場所を先に用意する。番号が時刻や座標だと、とても置けない。先に番号を全部集めて詰め直す方法もあるが、後から来る分には使えない。「触った所だけ作る」なら、1 回の書きこみで増えるのは範囲の log だけで済む。",
  ],
  steps: [
    "根だけの木から始める",
    "書きこむ番号へ下りながら、無い節を作る",
    "通った節の合計に足す",
    "合計を聞くときは、無い節を 0 とみなす",
  ],
  traits: [
    "場所: 書きこみの回数 × log(範囲)",
    "応用: 節を写しながら作れば、永続にもなる",
  ],
  legend: { c: "新しく作った節", p: "通った節", d: "合計に使った節" },
  input: () => [16, [[3, 5], [12, 4], [2, 7], [13, 1]], 2, 13],
  main: dynamicTree,
  check: (out: int) => out === 16,
};

import { $, Cells, Tree, fill, range, type Card, type int } from "../kit.ts";

function findParity(up: int[], odd: int[], v: int): int[] {
  let r = v, p = 0;
  while (up[r] !== r) {
    p ^= odd[r];
    r = up[r];
  }
  return [r, p];
}
function firstConflict(n: int, enemy: int[][]): int {
  const up = range(n), odd = fill(n, 0);
  for (let i = 0; i < enemy.length; i++) {
    const [a, b] = enemy[i];
    const [ra, pa] = findParity(up, odd, a), [rb, pb] = findParity(up, odd, b);
    if (ra === rb && pa === pb) {
      $(`${a} と ${b} は味方のはずなのに、敵だという。${i} 番の情報で矛盾した。`, Tree("素集合(下の字は代表との関係)", up.map((x, k) => (x === k ? -1 : x)), { s: [a, b] }, { sub: range(n).map((v) => (findParity(up, odd, v)[1] ? "反対" : "同じ")) }));
      return i;
    }
    if (ra !== rb) {
      up[rb] = ra;
      odd[rb] = pa ^ pb ^ 1;
    }
    $(`${a} と ${b} は敵。${ra === rb ? "いままでの関係と合っている" : "2 つの組を、反対の関係で合わせた"}。`, Tree("素集合(下の字は代表との関係)", up.map((x, k) => (x === k ? -1 : x)), { c: [a, b] }, { sub: range(n).map((v) => (findParity(up, odd, v)[1] ? "反対" : "同じ")) }), Cells("敵の情報", enemy.map((e) => e.join("×")), { c: i, d: range(i) }));
  }
  return -1;
}

export const card: Card = {
  id: "parity-union-find",
  name: "パリティつき素集合",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "ほぼ O(1)",
  summary: "「同じ組」「反対の組」という関係を足していき、矛盾が出たらその場で見つける。",
  about: [
    "「A と B は敵」「B と C は敵」と分かれば、A と C は味方になる。素集合に「代表と同じか反対か」の 1 ビットを持たせると、新しい情報が来るたびに、二部グラフのままかどうかをすぐ答えられる。",
  ],
  steps: [
    "代表までの道で、反対の回数の偶奇を足す",
    "別の組なら、関係が合うように偶奇を決めて合わせる",
    "同じ組なら、偶奇が合うかを確かめる。合わなければ矛盾",
  ],
  traits: [
    "二部グラフの判定との差: 辺が 1 本ずつ増えても、作り直さなくてよい",
    "一般化: 偶奇を「差」にすると、重みつき素集合(ポテンシャルつき)になる",
    "計算量: 道を縮めれば、ほぼ定数",
  ],
  legend: { c: "いまの情報", d: "同じ組", s: "矛盾" },
  input: () => [6, [[0, 1], [1, 2], [3, 4], [2, 3], [4, 5], [0, 4], [0, 2]]],
  main: firstConflict,
  check: (out: int) => out === 5,
};

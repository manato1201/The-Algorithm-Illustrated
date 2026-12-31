import { $, Cells, eq, fill, range, sorted, type Card, type int, type Marks } from "../kit.ts";

function sparseSet(adds: int[], drops: int[], n: int): int[] {
  const dense = fill(n, 0), sparse = fill(n, 0);
  let size = 0;
  const $see = (d: Marks, s: Marks) => [Cells("dense(入っている値)", dense.map((v, i) => (i < size ? v : "")), d), Cells("sparse(値 → dense の場所)", sparse, s)] as const;
  for (const v of adds) {
    dense[size] = v;
    sparse[v] = size;
    size++;
    $(`${v} を dense の ${size - 1} 番に置き、sparse の ${v} 番に「${size - 1}」と書く。`, ...$see({ c: size - 1, d: range(size - 1) }, { c: v }), { 個数: size });
  }
  for (const v of drops) {
    const at = sparse[v], last = dense[size - 1];
    dense[at] = last;
    sparse[last] = at;
    size--;
    $(at === size ? `${v} は最後にあったので、数を 1 減らすだけで消える。` : `${v} を消す。最後の ${last} を ${at} 番へ移し、数を 1 減らす。`, ...$see({ s: at < size ? at : -1, d: range(size).filter((i) => i !== at) }, { s: last }), { 個数: size });
  }
  const out: int[] = [];
  for (let i = 0; i < size; i++) out.push(dense[i]);
  $("残った値を、詰まった配列からそのまま読む。", ...$see({ d: range(size) }, {}));
  return out;
}

export const card: Card = {
  id: "sparse-set",
  name: "疎集合",
  category: "データ構造",
  sub: "確率的・キャッシュ構造",
  cost: "どの操作も O(1)",
  summary: "2 枚の配列で互いを指し合い、追加・削除・全消し・列挙を全部速くする集合。",
  about: [
    "印の配列は調べるのが速いが、全部消すのに時間がかかる。ここでは「入れた順の配列」と「値が何番目にあるかの配列」が互いに合っているかで判定するので、数を 0 に戻すだけで全部消える。ゲームの部品の管理(ECS)でよく使われる。",
  ],
  steps: [
    "dense に値を詰めて並べ、sparse にその場所を書く",
    "入っているかは「sparse の指す場所に、本当に自分がいるか」で調べる",
    "消すときは、最後の値をその場所へ移す",
  ],
  traits: [
    "計算量: 追加・削除・検査・全消しが O(1)",
    "列挙: 詰まっているので、入っている数だけ読めばよい",
    "短所: 値の範囲の分だけ場所がいる",
  ],
  legend: { c: "入れた", s: "移した", d: "入っている値" },
  input: () => [[5, 2, 7, 1], [2, 7], 8],
  main: sparseSet,
  check: (out: int[]) => eq(sorted(out), [1, 5]),
};

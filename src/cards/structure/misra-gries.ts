import { $, Cells, Table, keys, range, sortAsc, str, type Card, type int, type ch } from "../kit.ts";

function heavyHitters(s: str, k: int): ch[] {
  const count = new Map<ch, int>();
  let $i = 0;
  for (const c of s) {
    let $what = "";
    if (count.has(c)) {
      count.set(c, count.get(c)! + 1);
      $what = `${c} の札に 1 足す。`;
    } else if (count.size < k) {
      count.set(c, 1);
      $what = `${c} の札を新しく作る。`;
    } else {
      for (const x of keys(count)) {
        const left = count.get(x)! - 1;
        if (left === 0) count.delete(x);
        else count.set(x, left);
      }
      $what = `札が余っていないので、${c} は捨てて、全部の札から 1 引く。`;
    }
    $($what, Cells("流れてくる値", [...s], { c: $i }), Table("札", [range(k).map((q) => [...count.keys()].sort()[q] ?? null), range(k).map((q) => count.get([...count.keys()].sort()[q]) ?? null)], undefined, ["値", "数"]));
    $i++;
  }
  const out = keys(count);
  sortAsc(out);
  $(`残った ${out.join("・")} が、よく出る値の候補。`, Cells("流れてくる値", [...s], { d: range(s.length).filter((i) => out.includes(s[i])) }));
  return out;
}

export const card: Card = {
  id: "misra-gries",
  name: "ミスラ・グリースのアルゴリズム",
  category: "データ構造",
  sub: "確率的・キャッシュ構造",
  cost: "O(n)、場所 O(k)",
  summary: "k 個の数え札だけで、全体の 1/(k+1) を超えて現れる値を逃さず見つける。",
  about: [
    "何億件もの記録から「よく出るもの」を探したいが、全部の種類を数える場所はない。札を持たない値が来たら、全部の札から 1 ずつ引く。よく出る値は、引かれても引かれても残る。多数決のアルゴリズムを、k 個に広げた形(1982 年)。",
  ],
  steps: [
    "値の札があれば 1 足す。なくて札が余っていれば、新しく作る",
    "札が全部使われていたら、全部の札から 1 引き、0 になった札を捨てる",
    "最後に残った札が候補",
  ],
  traits: [
    "保証: 出る回数が n/(k+1) を超える値は、必ず残る",
    "足りない分: 札の数は、本当の回数より多くて n/(k+1) 少ない",
    "仕上げ: もう 1 回読めば、正しい回数が分かる",
  ],
  legend: { c: "いまの値", d: "残っている札" },
  input: () => ["abacabadaebaf", 2],
  main: heavyHitters,
  check: (out: ch[], _s: str, k: int) => out.includes("a") && out.length <= k,
};

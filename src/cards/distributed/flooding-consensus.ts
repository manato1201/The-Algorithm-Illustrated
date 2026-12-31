import { $, Cells, INF, Table, copy2, fill, grid, range, type Card, type int } from "../kit.ts";

function floodingConsensus(value: int[], crash: int[][]): int[] {
  // crash[r] = [r 回目に止まる台, その台が最後に送れた相手]
  const n = value.length, know = grid(n, n, 0), dead = fill(n, 0);
  for (let i = 0; i < n; i++) know[i][i] = 1;
  const $all = range(n * n).map((i) => [Math.floor(i / n), i % n]), $see = (say: string, c: number[][], d: (string | number)[]) => $(say, Table("行 = 台、列 = 知っている値", know.map((r) => r.map((v, j) => (v ? value[j] : ""))), { c, s: $all.filter(([y]) => dead[y]), d: $all.filter(([y, x]) => !dead[y] && know[y][x] && !c.some(([a, b]) => a === y && b === x)) }, range(n).map((i) => `台 ${i}`)), Cells("選んだ値", d));
  $see("初めは、自分の値しか知らない。", [], range(n).map(() => ""));
  for (let r = 0; r <= crash.length; r++) {
    const next = copy2(know), $c: number[][] = [];
    const bad = r < crash.length ? crash[r][0] : -1, only = r < crash.length ? crash[r][1] : -1;
    for (let i = 0; i < n; i++) {
      if (dead[i] === 1) continue;
      for (let k = 0; k < n; k++) {
        if (dead[k] === 1 || (i === bad && k !== only)) continue;
        for (let j = 0; j < n; j++) {
          if (know[i][j] === 1 && next[k][j] === 0) {
            next[k][j] = 1;
            const $q = $c.push([k, j]);
          }
        }
      }
    }
    if (bad >= 0) dead[bad] = 1;
    for (let i = 0; i < n; i++) know[i] = next[i];
    $see(bad >= 0 ? `${r + 1} 回目。台 ${bad} は、台 ${only} にだけ送った所で止まった。知識が食い違う。` : `${r + 1} 回目。だれも止まらなかったので、残りの全員が同じ値を知った。`, $c.filter(([y]) => !dead[y]), range(n).map(() => ""));
  }
  const out: int[] = [];
  for (let i = 0; i < n; i++) {
    let low = INF;
    for (let j = 0; j < n; j++) {
      if (know[i][j] === 1) low = Math.min(low, value[j]);
    }
    out.push(dead[i] === 1 ? -1 : low);
  }
  $see("いちばん小さい値を選ぶ。残った台の答えは、すべて同じ。", [], out.map((v) => (v < 0 ? "止" : v)));
  return out;
}

export const card: Card = {
  id: "flooding-consensus",
  name: "洪水方式の合意",
  category: "分散システム",
  sub: "合意形成",
  cost: "O(故障の数 + 1) 回",
  summary: "知っている値を全員に配り合うことを「止まる台の数 + 1」回くり返せば、途中で台が止まっても、残りが同じ値を選ぶ。",
  about: [
    "時計がそろって動く世界でさえ、台が「配っている途中」で止まると、一部だけに知らせが届いて食い違う。回数を f + 1 にすれば、少なくとも 1 回は「だれも止まらない回」があり、そこで全員の知識がそろう。これより少ない回数では必ず失敗する場合があることも、証明されている。",
  ],
  steps: [
    "自分の値だけを知っているところから始める",
    "知っている値を全部、全員に送る",
    "f + 1 回くり返す",
    "知っている値の最小を選ぶ",
  ],
  traits: [
    "条件: 知らせの遅れに上限があること",
    "上限がない場合: 1 台の故障でも、必ず決まる方法は作れない(FLP の結果)",
  ],
  legend: { c: "この回で初めて知った値", d: "知っている値", s: "止まった台" },
  input: () => [[1, 5, 7, 4, 9], [[0, 1], [1, 2]]],
  main: floodingConsensus,
  check: (out: int[]) => out.every((v) => v === 1 || v === -1) && out.filter((v) => v === 1).length === 3,
};

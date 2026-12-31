import { $, Table, eq, range, str, type Card, type int } from "../kit.ts";

function valueNumber(code: str[][]): int[] {
  const num = new Map<str, int>(), table = new Map<str, int>(), out: int[] = [];
  let next = 0;
  const $rows: string[][] = [];
  for (let i = 0; i < code.length; i++) {
    const c = code[i];
    for (const v of [c[1], c[3]]) {
      if (!num.has(v)) {
        num.set(v, next);
        next++;
      }
    }
    let a = num.get(c[1])!, b = num.get(c[3])!;
    if (c[2] !== "-" && a > b) [a, b] = [b, a];
    const key = str(a) + c[2] + str(b);
    const hit = table.has(key);
    if (hit) out.push(i);
    else {
      table.set(key, next);
      $rows.push([key, String(next)]);
      next++;
    }
    num.set(c[0], table.get(key)!);
    $(hit ? `${c[1]} ${c[2]} ${c[3]} は、番号で書くと ${key}。表にあるので、計算しなくてよい。` : `${c[1]} ${c[2]} ${c[3]} は、番号で書くと ${key}。新しい値 ${table.get(key)} として表に書く。`, Table("命令", code.map((q) => [q[0], "=", q[1], q[2], q[3]]), { [hit ? "d" : "c"]: range(5).map((k) => [i, k]) }), Table("計算の表", $rows, { [hit ? "p" : "c"]: [[$rows.findIndex((r) => r[0] === key), 0], [$rows.findIndex((r) => r[0] === key), 1]] }, undefined, ["計算", "番号"]), Table("変数の番号", [[...num.keys()], [...num.values()]], { c: [[1, [...num.keys()].indexOf(c[0])]] }));
  }
  return out;
}

export const card: Card = {
  id: "global-value-numbering",
  name: "値の番号付け",
  category: "コンパイラ・構文解析",
  sub: "コード生成・最適化",
  cost: "O(命令の数)",
  summary: "同じ計算には同じ番号を付け、名前が違っても答えが同じ計算を見つけて省く。",
  about: [
    "「a + b」と「b + a」、別の名前に写しただけの値。文字の並びが違うと、同じ計算だと気づけない。1970 年ごろ、コックとシュワルツは、値に番号を付け、「番号 演算 番号」の組で比べる方法をまとめた。名前ではなく中身で比べるのがこつ。",
  ],
  steps: [
    "変数に、いま入っている値の番号を付ける",
    "計算を「番号・演算・番号」の組に直し、表を引く",
    "同じ組があれば、計算をやめてその値を使う",
  ],
  traits: [
    "計算量: 命令の数にほぼ比例(表はハッシュ)",
    "こつ: 足し算は順番をそろえてから表を引く",
  ],
  legend: { c: "読んでいる命令", d: "省ける命令", p: "表で見つかった組" },
  input: () => [[["c", "a", "+", "b"], ["d", "b", "+", "a"], ["e", "c", "*", "d"], ["a", "c", "-", "b"], ["f", "a", "+", "b"], ["g", "d", "*", "c"]]],
  main: valueNumber,
  check: (out: int[]) => eq(out, [1, 5]),
};

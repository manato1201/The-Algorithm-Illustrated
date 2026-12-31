import { $, Cells, Table, range, type Card, type int } from "../kit.ts";

function weekday(y: int, m: int, d: int): int {
  let year = y, month = m;
  const $w = ["土", "日", "月", "火", "水", "木", "金"], $r: [string, string | number][] = [["日", ""], ["月の分", ""], ["年", ""], ["うるう年", ""], ["合計", ""]];
  const $see = (say: string, k: number, end = -1) => $(say, Table("足していく数", $r, { c: end < 0 ? [[k, 1]] : [], p: range(k).map((i) => [i, 1]), d: end < 0 ? [] : [[4, 1]] }), Cells("7 で割った余り", $w, { d: end }));
  if (month < 3) {
    month += 12;
    year--;
  }
  $r[0][1] = d;
  $see(m < 3 ? `${y} 年 ${m} 月は、${year} 年の ${month} 月とみなす。日はそのまま ${d}。` : `日はそのまま ${d}。`, 0);
  let sum = d;
  const a = Math.floor((13 * (month + 1)) / 5);
  sum += a;
  $r[1][1] = a;
  $see(`月の分は 13 × ${month + 1} ÷ 5 = ${a}(切り捨て)。`, 1);
  sum += year;
  $r[2][1] = year;
  $see(`1 年は 365 日で、7 で割ると 1 余る。だから年の数 ${year} をそのまま足す。`, 2);
  const leap = Math.floor(year / 4) - Math.floor(year / 100) + Math.floor(year / 400);
  sum += leap;
  $r[3][1] = leap;
  $see(`うるう年は ${Math.floor(year / 4)} − ${Math.floor(year / 100)} + ${Math.floor(year / 400)} = ${leap} 回あった。`, 3);
  $r[4][1] = sum;
  $see(`合計は ${sum}。7 で割ると ${sum % 7} 余り、${$w[sum % 7]}曜日。`, 4, sum % 7);
  return sum % 7;
}

export const card: Card = {
  id: "zeller-congruence",
  name: "ツェラーの公式(曜日の計算)",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(1)",
  summary: "年月日を式に入れるだけで、暦を見ずに曜日を出す。3 月を年の初めと考えるのがこつ。",
  about: [
    "1882 年、牧師のツェラーが、どんな日付の曜日も 1 つの式で出せることを発表した。面倒なのは、うるう年の 2 月 29 日と、月ごとに違う日数。1 月と 2 月を前の年の 13 月と 14 月にすれば、うるう日は年の終わりに来る。月の日数の並びも、割り算の切り捨てで作れる。",
  ],
  steps: [
    "1 月・2 月は、前の年の 13 月・14 月とみなす",
    "月の分: 13 × (月 + 1) ÷ 5 の切り捨て",
    "年の分: 年 + 年 ÷ 4 − 年 ÷ 100 + 年 ÷ 400",
    "全部を足して 7 で割った余り。0 が土曜日",
  ],
  traits: [
    "なぜ 13/5: 3 月からの日数の並び 31, 30, 31, 30, 31 が 5 か月で 153 日になるから",
    "注意: いまの暦(グレゴリオ暦)だけで使える",
  ],
  legend: { c: "いま足した分", p: "足し終わった分", d: "答えの曜日" },
  input: () => [2024, 2, 29],
  main: weekday,
  check: (out: int, y: int, m: int, d: int) => out === (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 1) % 7,
};

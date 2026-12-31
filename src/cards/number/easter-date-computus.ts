import { $, Table, eq, range, type Card, type int } from "../kit.ts";

function easter(y: int): int[] {
  const $r: [string, number | string][] = [], $see = (say: string, k: string, v: number | string, p: number[] = [], end = false) => { $r.push([k, v]); $(say, Table("計算した数", range(9).map((i) => $r[i] ?? ["", ""]), { [end ? "d" : "c"]: [[$r.length - 1, 1]], p: p.map((i) => [i, 1]) })); };
  const a = y % 19;
  $see(`${y} を 19 で割った余りは ${a}。月の満ち欠けの 19 年周期の、どこかが分かる。`, "周期の中の位置", a);
  const b = Math.floor(y / 100), c = y % 100;
  $see(`百年の位は ${b}、残りは ${c}。`, "百年の位", b);
  const skip = b - Math.floor(b / 4);
  $see(`400 で割れない百年の年は、うるう年にならない。その分のずれは ${skip}。`, "うるう年のずれ", skip, [1]);
  const moon = Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3);
  $see(`月の周期そのものの、わずかなずれは ${moon}。`, "月のずれ", moon, [1]);
  const h = (19 * a + skip - moon + 15) % 30;
  $see(`春分の後の満月は、3 月 21 日から ${h} 日後。`, "満月までの日数", h, [0, 2, 3]);
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  $see(`次の日曜日まで、あと ${l} + 1 日。`, "日曜日までの日数", l, [1, 4]);
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  $see(`遅くなりすぎるときだけ、1 週間戻す。今年は ${m}。`, "戻す週", m, [0, 4, 5]);
  const t = h + l - 7 * m + 114;
  $see(`足し合わせて ${t}。31 で割ると、商が月、余りが日になる。`, "合計", t, [4, 5, 6]);
  const month = Math.floor(t / 31), day = (t % 31) + 1;
  $see(`${y} 年の復活祭は ${month} 月 ${day} 日。`, "日付", `${month} 月 ${day} 日`, [7], true);
  return [month, day];
}

export const card: Card = {
  id: "easter-date-computus",
  name: "復活祭の日付の計算",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(1)",
  summary: "「春分の後の満月の、次の日曜日」という決まりを、割り算の余りだけで日付にする。",
  about: [
    "復活祭の日は、太陽の暦と月の満ち欠けと曜日の 3 つで決まり、昔は教会が長い表を作っていた。1800 年、ガウスが余りの計算だけの式を発表し、1876 年には、例外のない形が雑誌に匿名で載った。19 年で月の満ち欠けがほぼ元に戻ることを使っている。",
  ],
  steps: [
    "年を 19 で割り、月の満ち欠けの周期のどこかを出す",
    "百年ごとのずれを直す",
    "春分の後の満月までの日数 h を出す",
    "そこから、次の日曜日までの日数 l を足す",
  ],
  traits: [
    "幅: 3 月 22 日から 4 月 25 日の間",
    "19 年: 19 年と 235 回の満月が、2 時間しか違わない",
  ],
  legend: { c: "いま求めた数", p: "使った数", d: "答え" },
  input: () => [2025],
  main: easter,
  check: (out: int[]) => eq(out, [4, 20]),
};

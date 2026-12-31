import { $, Bars, Lanes, eq, type Card, type int, type bool } from "../kit.ts";

function finish(inherit: bool): int {
  // 低: 鍵を取って 4 の仕事。高: 時刻 1 に来て鍵がいる 2 の仕事。中: 時刻 2 に来る 5 の仕事
  let low = 4, mid = 5, high = 2, time = 0;
  const $l: [number, number, string, "s" | "c"][] = [], $m: [number, number, string, "p"][] = [], $h: [number, number, string, "d" | "s"][] = [];
  const $title = inherit ? "継承あり" : "継承なし";
  while (high > 0) {
    const locked = low > 0;
    let $say = "";
    if (time >= 1 && !locked) {
      high--;
      $h.push([time, time + 1, "高", "d"]);
      $say = "鍵が空いたので、高い仕事が進む。";
    } else if (time >= 2 && mid > 0 && !inherit) {
      mid--;
      $m.push([time, time + 1, "中", "p"]);
      $say = "中くらいの仕事が割りこむ。鍵を持つ低い仕事も、待つ高い仕事も進めない。";
    } else {
      low--;
      $l.push([time, time + 1, "低", inherit && time >= 1 ? "c" : "s"]);
      $say = inherit && time >= 1 ? "低い仕事を「高」に引き上げ、先に鍵を手放させる。" : "低い仕事が、鍵を持って進む。";
    }
    time++;
    $(`${$title}、時刻 ${time - 1}。${$say}`, Lanes($title, [["高い仕事", $h], ["中の仕事", $m], ["低い仕事", $l]], time));
  }
  return time;
}
function inversion(first: bool, second: bool): int[] {
  const a = finish(first), b = finish(second);
  $(`高い仕事が終わるのは、継承なしで ${a}、ありで ${b}。`, Bars("高い仕事が終わった時刻", [a, b], { s: 0, d: 1 }));
  return [a, b];
}

export const card: Card = {
  id: "priority-inheritance",
  name: "優先度継承プロトコル",
  category: "スケジューリング",
  sub: "CPUスケジューリング",
  cost: "O(1)",
  summary: "鍵を持つ低い優先度の仕事を、待っている仕事と同じ優先度に引き上げ、早く手放させる。",
  about: [
    "1997 年、火星に着いた探査機が何度も再起動した。大事な仕事が、低い優先度の仕事の持つ鍵を待っている間に、関係のない中くらいの仕事が割りこみ続けたためだった(優先度の逆転)。地球から「継承」の設定を入れて直した話は、とても有名。",
  ],
  steps: [
    "高い仕事が、低い仕事の持つ鍵を待ち始める",
    "低い仕事の優先度を、一時的に高い仕事と同じにする",
    "鍵を手放したら、もとの優先度に戻す",
  ],
  traits: [
    "計算量: 優先度を書きかえるだけ",
    "別の方法: 鍵ごとに決めた高さまで、初めから上げておく(上限プロトコル)",
  ],
  legend: { s: "鍵を持っている", c: "優先度を引き上げた", p: "中くらいの仕事", d: "高い仕事" },
  input: () => [false, true],
  main: inversion,
  check: (out: int[]) => eq(out, [11, 6]),
};

import { $, Cells, eq, range, sum, type Card, type int } from "../kit.ts";

function slru(request: int[], trial: int, keep: int): int[] {
  const a: int[] = [], b: int[] = [], out: int[] = [];
  for (const p of request) {
    let $say = "", $gone = -1;
    if (b.includes(p)) {
      const i = b.indexOf(p);
      b.splice(i, 1);
      b.push(p);
      out.push(1);
      $say = "お気に入りにある。いちばん新しい場所へ。";
    } else if (a.includes(p)) {
      const i = a.indexOf(p);
      a.splice(i, 1);
      b.push(p);
      out.push(1);
      $say = "2 度目なので、お気に入りの部屋へ移す。";
      if (b.length > keep) {
        const old = b.shift()!;
        a.push(old);
      }
    } else {
      out.push(0);
      a.push(p);
      $say = "初めて。お試しの部屋に入れる。";
    }
    if (a.length > trial) {
      const old = a.shift()!;
      $gone = old;
    }
    $(`${p} は、${$say}${$gone >= 0 ? `あふれた ${$gone} を追い出す。` : ""}`, Cells("要求", request, { c: out.length - 1 }), Cells("お試しの部屋(右が新しい)", a, { c: a.indexOf(p) }), Cells("お気に入りの部屋(右が新しい)", b, { d: range(b.length).filter((i) => b[i] !== p), c: b.indexOf(p) }), { 当たり: sum(out) });
  }
  return out;
}

export const card: Card = {
  id: "segmented-lru-cache",
  name: "分割 LRU",
  category: "スケジューリング",
  sub: "キャッシュ置換ポリシー",
  cost: "1 回が O(枠の数)",
  summary: "初めて来たものは「お試し」、2 度目に使われたら「お気に入り」に移し、1 回きりの物に大事な物を追い出させない。",
  about: [
    "ふつうの LRU は、大きなファイルを 1 回読んだだけで、よく使う物が全部追い出される。1994 年ごろ、ディスクの記録を調べた研究者たちは「2 回使われたか」で部屋を分けることを考えた。1 回きりの物は、お試しの部屋の中だけで入れ替わる。",
  ],
  steps: [
    "ない物は、お試しの部屋の先頭に入れる",
    "お試しの部屋でまた使われたら、お気に入りの部屋へ移す",
    "お気に入りがあふれたら、いちばん古い物をお試しへ戻す",
  ],
  traits: [
    "長所: 一度きりの大量の読みこみに強い",
    "子孫: 2Q、ARC、W-TinyLFU の中の部品",
  ],
  legend: { c: "いま使った物", d: "お気に入り", s: "追い出した物" },
  input: () => [[1, 2, 1, 2, 3, 4, 5, 6, 1, 2], 2, 2],
  main: slru,
  check: (out: int[]) => eq(out, [0, 0, 1, 1, 0, 0, 0, 0, 1, 1]),
};

import { $, Cells, Table, type Card, type int } from "../kit.ts";

function nru(request: int[], size: int, tick: int): int {
  // 負の数は「そのページに書く」
  const page: int[] = [], used: int[] = [], dirty: int[] = [];
  let miss = 0;
  for (let t = 0; t < request.length; t++) {
    const p = Math.abs(request[t]), write = request[t] < 0 ? 1 : 0;
    if (t > 0 && t % tick === 0) {
      for (let i = 0; i < page.length; i++) used[i] = 0;
      $("時間が来たので、「使った」の印を全部消す。", Cells("要求(- は書きこみ)", request, { c: t }), Table("メモリの中", [page, used, dirty], {}, ["ページ", "使った", "書いた"]), { 読みこみ: miss });
    }
    let at = page.includes(p) ? page.indexOf(p) : -1;
    let $gone = -1;
    if (at < 0) {
      miss++;
      if (page.length < size) {
        page.push(p);
        used.push(0);
        dirty.push(0);
        at = page.length - 1;
      } else {
        at = 0;
        for (let i = 1; i < size; i++) {
          if (used[i] * 2 + dirty[i] < used[at] * 2 + dirty[at]) at = i;
        }
        $gone = page[at];
        page[at] = p;
        dirty[at] = 0;
      }
    }
    used[at] = 1;
    if (write === 1) dirty[at] = 1;
    $($gone >= 0 ? `ページ ${p} がない。印の数が最も小さい ${$gone} を追い出して読みこむ。` : miss && page.length <= size && at === page.length - 1 && request.slice(0, t).every((q) => Math.abs(q) !== p) ? `ページ ${p} を空いた枠に読みこむ。` : `ページ ${p} はある。印を付けるだけ。`, Cells("要求(- は書きこみ)", request, { c: t }), Table("メモリの中", [page, used, dirty], { [$gone >= 0 ? "s" : "c"]: [[0, at]], p: write ? [[2, at]] : [] }, ["ページ", "使った", "書いた"]), { 読みこみ: miss });
  }
  return miss;
}

export const card: Card = {
  id: "nru-page-replacement",
  name: "NRU(最近使われていないページ)",
  category: "スケジューリング",
  sub: "キャッシュ置換ポリシー",
  cost: "1 回が O(枠の数)",
  summary: "「使ったか」「書いたか」の 2 つの印だけでページを 4 組に分け、いちばん要らない組から追い出す。",
  about: [
    "LRU は「最後に使った時刻」を毎回書くので、機械の助けなしでは重すぎる。CPU が自動で付けてくれる 2 つの印だけを使い、ときどき「使った」の印を消せば、だいたい最近使ったかどうかが分かる。UNIX の仲間などで広く使われた、割り切った方法。",
  ],
  steps: [
    "ページを使うと「使った」、書くと「書いた」の印が付く",
    "一定の時間ごとに「使った」の印を全部消す",
    "追い出すときは「使った×2 + 書いた」の数が最も小さいものを選ぶ",
  ],
  traits: [
    "長所: 印が 2 つだけで済む",
    "弱点: 同じ組の中では、どれが古いか分からない",
  ],
  legend: { c: "いま使ったページ", s: "追い出したページ", p: "書いた印" },
  input: () => [[1, 2, -3, 1, 4, -2, 5, 1, 3], 3, 4],
  main: nru,
  check: (out: int) => out === 7,
};

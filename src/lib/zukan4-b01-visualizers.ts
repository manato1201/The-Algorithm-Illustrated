import type { StateColorKey } from "./design-tokens.ts";
import type { SearchFrame } from "./search-visualizers.ts";

/**
 * zukan4 b01バッチ(20件)。「配列の棒グラフ+状態色」で描く可視化。
 * 各関数は固定の小さい入力・固定シードに対して実際の計算を行い、その過程をフレーム化する。
 * 入力定数は export して verify 側と共有する(共有するのは入力だけで、計算は verify 側で独立に書き直す)。
 * 色の意味(既存グループと共通): comparing=読んでいる・比べている要素 /
 * pivot=いま注目・書き込む要素 / swapping=入れ替える・退ける・除外する要素 / settled=確定した結果。
 * 棒の高さの意味はアルゴリズムごとに違うので、各関数の最初のフレームの説明文に明記する。
 * 負の値が出る量は、累積和や「なし=0」のような非負の表現に変換している。
 */

type Highlight = Partial<Record<number, StateColorKey>>;

function frame(array: number[], highlight: Highlight, description: string): SearchFrame {
  return { array: [...array], highlight, description };
}

function rangeHl(lo: number, hi: number, color: StateColorKey, base: Highlight = {}): Highlight {
  const hl: Highlight = { ...base };
  for (let i = lo; i <= hi; i++) hl[i] = color;
  return hl;
}

function allHl(n: number, color: StateColorKey): Highlight {
  return rangeHl(0, n - 1, color);
}

const f2 = (x: number): string => x.toFixed(2);
const f3 = (x: number): string => x.toFixed(3);

// ===========================================================================
// ストランドソート: 既に昇順になっている部分列(strand)を抜き出してマージする
// ===========================================================================

export const STRAND_SORT_INPUT = [6, 2, 8, 3, 9, 4, 7, 1, 5];

export function strandSortSteps(): SearchFrame[] {
  const n = STRAND_SORT_INPUT.length;
  let remaining = [...STRAND_SORT_INPUT];
  let result: number[] = [];
  const frames = [
    frame(
      remaining,
      {},
      `入力 ${remaining.join("・")}(${n}個)。棒は「マージ済みの結果(左)+まだ残っている列(右)」を連結したもの。残りの列から、既に昇順になっている部分列(strand=より糸)を1本抜き出して結果にマージする、を繰り返す`,
    ),
  ];
  let round = 0;
  while (remaining.length > 0) {
    round++;
    const strand = [remaining[0]];
    const rest: number[] = [];
    const strandPos = [0];
    for (let i = 1; i < remaining.length; i++) {
      if (remaining[i] >= strand[strand.length - 1]) {
        strand.push(remaining[i]);
        strandPos.push(i);
      } else {
        rest.push(remaining[i]);
      }
    }
    const hl: Highlight = rangeHl(0, result.length - 1, "settled");
    for (const p of strandPos) hl[result.length + p] = "pivot";
    frames.push(
      frame(
        [...result, ...remaining],
        hl,
        `${round}本目: 先頭${remaining[0]}から「直前に拾った値以上」のものだけを順に拾うと strand ${strand.join("・")} が抜き出せる(注目色)。拾えなかった ${rest.length > 0 ? rest.join("・") : "なし"} は次回に回す。strand内部は既に昇順なので並べ直しは不要`,
      ),
    );
    const merged: number[] = [];
    let i = 0;
    let j = 0;
    while (i < result.length && j < strand.length) {
      if (result[i] <= strand[j]) merged.push(result[i++]);
      else merged.push(strand[j++]);
    }
    result = [...merged, ...result.slice(i), ...strand.slice(j)];
    remaining = rest;
    frames.push(
      frame(
        [...result, ...remaining],
        rangeHl(0, result.length - 1, "settled"),
        `strand ${strand.join("・")} を結果にマージして ${result.join("・")} になった(確定色)。残りは ${remaining.length} 個${remaining.length > 0 ? `(${remaining.join("・")})` : ""}`,
      ),
    );
  }
  frames.push(
    frame(
      result,
      allHl(n, "settled"),
      `結論: ${result.join("・")} と昇順に並んだ。strandは${round}本で済んだ。入力がもともと昇順に近いほどstrandは長くなり本数が減るので速く、逆順だと1本が1要素ずつになって遅くなる`,
    ),
  );
  return frames;
}

// ===========================================================================
// ビーズソート: そろばんの珠が重力で落ちる様子を、段ごとに数えて再現する
// ===========================================================================

export const BEAD_SORT_INPUT = [4, 1, 6, 2, 5, 3];

export function beadSortSteps(): SearchFrame[] {
  const input = BEAD_SORT_INPUT;
  const n = input.length;
  const max = Math.max(...input);
  // 棒1本=珠1個の格子を横に展開する: 左から「下から1段目・2段目・…」の順に、
  // 段ごとに n 列分のセルを並べ、段と段の間に空きセル(高さ0)を1つ挟む。
  // 高いセル=珠あり、低いセル(0.12)=空き枠。列ごとの珠の数がその列の値になる。
  const EMPTY = 0.12;
  const grid = (packedUpTo: number): { array: number[]; highlight: Highlight } => {
    const array: number[] = [];
    const highlight: Highlight = {};
    for (let level = 1; level <= max; level++) {
      if (level > 1) array.push(0);
      const count = input.filter((v) => v >= level).length;
      for (let col = 0; col < n; col++) {
        // 落下済みの段は右詰め、まだの段は入力の列のまま
        const hasBead =
          level <= packedUpTo ? col >= n - count : input[col] >= level;
        const idx = array.length;
        array.push(hasBead ? 1 : EMPTY);
        if (hasBead && level < packedUpTo) highlight[idx] = "settled";
        else if (hasBead && level === packedUpTo) highlight[idx] = "pivot";
        else if (!hasBead && level === packedUpTo) highlight[idx] = "comparing";
      }
    }
    return { array, highlight };
  };
  const sorted = [...input].sort((a, b) => a - b);
  const frames: SearchFrame[] = [];
  {
    const g = grid(0);
    frames.push(
      frame(
        g.array,
        g.highlight,
        `入力 ${input.join("・")}。図は珠の格子を横に倒して展開したもの: 左の塊が下から1段目、右へ進むほど上の段で、塊の中の${n}セルが列に対応する。高いセルが珠、低いセルが空き枠。いまは入力の列ごとに値の数だけ珠が入っている。重力で落とすと各段の珠が右へ詰まる`,
      ),
    );
  }
  for (let level = 1; level <= max; level++) {
    const count = input.filter((v) => v >= level).length;
    const g = grid(level);
    frames.push(
      frame(
        g.array,
        g.highlight,
        `下から${level}段目(注目色の塊): 高さ${level}以上の列は${count}本なのでこの段の珠は${count}個で、右側${count}列に詰まった。左の確定色の段は落下済み、右の段はまだ入力のまま。段が上がるほど珠は減るので、詰まった格子は右上がりの階段になる`,
      ),
    );
  }
  {
    const g = grid(max);
    const hl: Highlight = {};
    g.array.forEach((v, i) => {
      if (v === 1) hl[i] = "settled";
    });
    frames.push(
      frame(
        g.array,
        hl,
        `結論: 全段が右詰めになり、列ごとの珠の数を数えると ${sorted.join("・")} と昇順に並んだ。珠の総数${input.reduce((a, b) => a + b, 0)}個は変わっていない。物理的には珠が同時に落ちるので一瞬だが、計算機で段ごとに数える実装例は、内側の反復が珠の総数(値の合計)に等しく、最悪で n×最大値(${n}×${max})に比例する手間がかかる`,
      ),
    );
  }
  return frames;
}

// ===========================================================================
// ストゥージソート: 両端を比べてから、2/3ずつの区間を3回再帰する(わざと遅い)
// ===========================================================================

export const STOOGE_SORT_INPUT = [5, 2, 8, 1, 7, 3];

export function stoogeSortSteps(): SearchFrame[] {
  const a = [...STOOGE_SORT_INPUT];
  const n = a.length;
  let comparisons = 0;
  let swaps = 0;
  const frames = [
    frame(
      a,
      {},
      `入力 ${a.join("・")}(${n}個)。区間の両端を比べて逆なら交換し、区間を2/3ずつに切って「左2/3→右2/3→左2/3」の順に再帰する。重なり合う区間を何度も処理するので、比較回数は n の約2.71乗に比例して増える`,
    ),
  ];
  const stooge = (lo: number, hi: number): void => {
    comparisons++;
    const swapped = a[lo] > a[hi];
    if (swapped) {
      [a[lo], a[hi]] = [a[hi], a[lo]];
      swaps++;
    }
    frames.push(
      frame(
        a,
        rangeHl(lo, hi, "comparing", {
          [lo]: swapped ? "swapping" : "pivot",
          [hi]: swapped ? "swapping" : "pivot",
        }),
        `区間[${lo}..${hi}]の両端 ${a[lo]} と ${a[hi]} を比較(${comparisons}回目)${swapped ? "→ 逆だったので交換した(交換色)" : "→ 順序は正しい"}。${hi - lo + 1 > 2 ? `次に左2/3・右2/3・左2/3へ再帰する` : "区間が2以下なのでここで終わる"}`,
      ),
    );
    if (hi - lo + 1 > 2) {
      const t = Math.floor((hi - lo + 1) / 3);
      stooge(lo, hi - t);
      stooge(lo + t, hi);
      stooge(lo, hi - t);
    }
  };
  stooge(0, n - 1);
  frames.push(
    frame(
      a,
      allHl(n, "settled"),
      `結論: ${a.join("・")} と昇順に並んだ。たった${n}個で比較${comparisons}回・交換${swaps}回かかった。同じ${n}個ならマージソートの比較は最大でも11回で済む。速さのためではなく、再帰の非効率さを示す教材として知られる`,
    ),
  );
  return frames;
}

// ===========================================================================
// PDQソート(簡略版): 中央値ピボット+等値の除外+小さい区間は挿入ソート+
// 偏りが続けばヒープソートへ退避する、パターンに負けないクイックソート
// ===========================================================================

export const PDQSORT_INPUT = [5, 3, 8, 3, 9, 1, 3, 7, 5, 2, 8, 3, 6, 4, 9, 2, 7, 5, 1, 8, 4, 6, 3, 9];
/** この長さ以下の区間は挿入ソートで仕上げる(実物は24程度。ここでは可視化用に小さく)。 */
export const PDQSORT_INSERTION_THRESHOLD = 6;

export function pdqsortSteps(): SearchFrame[] {
  const a = [...PDQSORT_INPUT];
  const n = a.length;
  const frames = [
    frame(
      a,
      {},
      `入力 ${a.join("・")}(${n}個)。PDQソートはクイックソートを「悪い入力パターンに負けない」よう改良したもの。ここでは簡略版として、(1)先頭・中央・末尾の中央値をピボットにする、(2)ピボットと等しい要素をまとめて確定させる、(3)小さい区間は挿入ソート、(4)分割の偏りが続いたらヒープソートへ退避、の4点を実装する`,
    ),
  ];
  const insertion = (lo: number, hi: number): void => {
    for (let i = lo + 1; i <= hi; i++) {
      const v = a[i];
      let j = i - 1;
      while (j >= lo && a[j] > v) {
        a[j + 1] = a[j];
        j--;
      }
      a[j + 1] = v;
    }
    frames.push(
      frame(
        a,
        rangeHl(lo, hi, "settled"),
        `区間[${lo}..${hi}]は長さ${hi - lo + 1}と小さいので挿入ソートで仕上げた: ${a.slice(lo, hi + 1).join("・")}`,
      ),
    );
  };
  const heapSortRange = (lo: number, hi: number): void => {
    const size = hi - lo + 1;
    const sift = (root: number, end: number): void => {
      let r = root;
      for (;;) {
        let child = 2 * r + 1;
        if (child > end) break;
        if (child + 1 <= end && a[lo + child] < a[lo + child + 1]) child++;
        if (a[lo + r] >= a[lo + child]) break;
        [a[lo + r], a[lo + child]] = [a[lo + child], a[lo + r]];
        r = child;
      }
    };
    for (let i = Math.floor(size / 2) - 1; i >= 0; i--) sift(i, size - 1);
    for (let end = size - 1; end > 0; end--) {
      [a[lo], a[lo + end]] = [a[lo + end], a[lo]];
      sift(0, end - 1);
    }
    frames.push(
      frame(
        a,
        rangeHl(lo, hi, "settled"),
        `区間[${lo}..${hi}]は分割の偏りが続いたのでヒープソートへ退避して仕上げた: ${a.slice(lo, hi + 1).join("・")}(最悪でも O(m log m) が保証される)`,
      ),
    );
  };
  const sort = (lo: number, hi: number, badness: number): void => {
    const size = hi - lo + 1;
    if (size <= 1) return;
    if (size <= PDQSORT_INSERTION_THRESHOLD) {
      insertion(lo, hi);
      return;
    }
    if (badness > Math.floor(Math.log2(n)) + 1) {
      heapSortRange(lo, hi);
      return;
    }
    const mid = Math.floor((lo + hi) / 2);
    const trioValues = [a[lo], a[mid], a[hi]];
    const trio = [...trioValues].sort((x, y) => x - y);
    const pivot = trio[1];
    // 3方向分割: <pivot / =pivot / >pivot
    let lt = lo;
    let i = lo;
    let gt = hi;
    while (i <= gt) {
      if (a[i] < pivot) {
        [a[lt], a[i]] = [a[i], a[lt]];
        lt++;
        i++;
      } else if (a[i] > pivot) {
        [a[i], a[gt]] = [a[gt], a[i]];
        gt--;
      } else {
        i++;
      }
    }
    const leftSize = lt - lo;
    const rightSize = hi - gt;
    const unbalanced = Math.min(leftSize, rightSize) < size / 8;
    frames.push(
      frame(
        a,
        {
          ...rangeHl(lo, lt - 1, "comparing"),
          ...rangeHl(lt, gt, "settled"),
          ...rangeHl(gt + 1, hi, "comparing"),
        },
        `区間[${lo}..${hi}]: 先頭${trioValues[0]}・中央${trioValues[1]}・末尾${trioValues[2]}の中央値ピボット=${pivot} を選び3方向に分割した。${pivot}より小さい${leftSize}個 / 等しい${gt - lt + 1}個(確定色。もう再帰しない) / 大きい${rightSize}個。${unbalanced ? "分割が偏っているので「悪さ」カウンタを増やす" : "分割は十分に均等"}`,
      ),
    );
    const nextBad = unbalanced ? badness + 1 : badness;
    sort(lo, lt - 1, nextBad);
    sort(gt + 1, hi, nextBad);
  };
  sort(0, n - 1, 0);
  frames.push(
    frame(
      a,
      allHl(n, "settled"),
      `結論: ${a.join("・")} と昇順に並んだ。重複が多い入力でも、等しい要素を一度に確定させるので分割が痩せ細らない。偏りが続けばヒープソートへ退避するため、最悪計算量も O(n log n) に抑えられる`,
    ),
  );
  return frames;
}

// ===========================================================================
// デュアルピボットクイックソート: ピボットを2個置いて3つの区間に分ける
// ===========================================================================

export const DUAL_PIVOT_INPUT = [8, 3, 11, 5, 1, 9, 4, 12, 6, 2, 10, 7];

export function dualPivotQuicksortSteps(): SearchFrame[] {
  const a = [...DUAL_PIVOT_INPUT];
  const n = a.length;
  const frames = [
    frame(
      a,
      {},
      `入力 ${a.join("・")}(${n}個)。区間の両端を小さい方のピボットp・大きい方のピボットqとして、要素を「p未満 / p以上q未満 / q以上」の3区間に分ける。1回の走査で2個のピボットが確定するのが通常のクイックソートとの違い`,
    ),
  ];
  const sort = (lo: number, hi: number): void => {
    if (lo >= hi) return;
    if (a[lo] > a[hi]) [a[lo], a[hi]] = [a[hi], a[lo]];
    const p = a[lo];
    const q = a[hi];
    frames.push(
      frame(
        a,
        rangeHl(lo, hi, "comparing", { [lo]: "pivot", [hi]: "pivot" }),
        `区間[${lo}..${hi}]: 両端を比べて p=${p}(小さい方・左端)、q=${q}(大きい方・右端)とした。この区間の要素を3つに振り分ける`,
      ),
    );
    let l = lo + 1;
    let g = hi - 1;
    let k = lo + 1;
    while (k <= g) {
      if (a[k] < p) {
        [a[k], a[l]] = [a[l], a[k]];
        frames.push(
          frame(
            a,
            { [lo]: "pivot", [hi]: "pivot", [l]: "settled", [k]: "comparing" },
            `位置${k}の値${a[l]}は p=${p} 未満 → 左区間の末尾(位置${l})へ送った`,
          ),
        );
        l++;
      } else if (a[k] >= q) {
        while (a[g] > q && k < g) g--;
        [a[k], a[g]] = [a[g], a[k]];
        frames.push(
          frame(
            a,
            { [lo]: "pivot", [hi]: "pivot", [g]: "settled", [k]: "comparing" },
            `位置${k}にあった値は q=${q} 以上 → 右区間(位置${g})へ送り、代わりに来た値${a[k]}を次に調べる`,
          ),
        );
        g--;
        if (a[k] < p) {
          [a[k], a[l]] = [a[l], a[k]];
          l++;
        }
      }
      k++;
    }
    l--;
    g++;
    [a[lo], a[l]] = [a[l], a[lo]];
    [a[hi], a[g]] = [a[g], a[hi]];
    frames.push(
      frame(
        a,
        {
          ...rangeHl(lo, l - 1, "comparing"),
          [l]: "settled",
          ...rangeHl(l + 1, g - 1, "comparing"),
          [g]: "settled",
          ...rangeHl(g + 1, hi, "comparing"),
        },
        `振り分け完了。p=${p} は位置${l}、q=${q} は位置${g} に確定(確定色)。左区間[${lo}..${l - 1}]・中区間[${l + 1}..${g - 1}]・右区間[${g + 1}..${hi}]をそれぞれ再帰する`,
      ),
    );
    sort(lo, l - 1);
    sort(l + 1, g - 1);
    sort(g + 1, hi);
  };
  sort(0, n - 1);
  frames.push(
    frame(
      a,
      allHl(n, "settled"),
      `結論: ${a.join("・")} と昇順に並んだ。比較回数そのものは通常版より少し増えることもあるが、メモリアクセスのパターンが良く、実測で速くなる場合があるとして一部の標準ライブラリに採用された`,
    ),
  );
  return frames;
}

// ===========================================================================
// アメリカンフラッグソート: MSD基数ソートを補助配列なし(in-place)で行う
// ===========================================================================

export const AMERICAN_FLAG_INPUT = [32, 15, 47, 21, 58, 13, 44, 26, 51, 19, 38, 24];

export function americanFlagSortSteps(): SearchFrame[] {
  const a = [...AMERICAN_FLAG_INPUT];
  const n = a.length;
  const frames = [
    frame(
      a,
      {},
      `入力 ${a.join("・")}(${n}個、2桁)。まず十の位で10個のバケツに分けるが、補助配列は使わず、バケツの開始位置を先に数えてから要素同士を直接交換して正しいバケツへ送る(in-place)。名前は、バケツの境界が旗の縞のように並ぶことから`,
    ),
  ];
  const sort = (lo: number, hi: number, divisor: number, depth: number): void => {
    if (hi - lo <= 1 || divisor === 0) return;
    const counts = Array<number>(10).fill(0);
    for (let i = lo; i < hi; i++) counts[Math.floor(a[i] / divisor) % 10]++;
    const starts = Array<number>(10).fill(0);
    let s = lo;
    for (let b = 0; b < 10; b++) {
      starts[b] = s;
      s += counts[b];
    }
    const used = counts
      .map((c, b) => (c > 0 ? `${b}のバケツ:${c}個(位置${starts[b]}から)` : ""))
      .filter((x) => x !== "")
      .join(" / ");
    frames.push(
      frame(
        a,
        rangeHl(lo, hi - 1, "comparing"),
        `${depth === 0 ? "十の位" : "一の位"}で区間[${lo}..${hi - 1}]を数えた: ${used}。各バケツが占める範囲が決まったので、あとは要素を交換して送り込むだけ`,
      ),
    );
    const next = [...starts];
    for (let b = 0; b < 10; b++) {
      while (next[b] < starts[b] + counts[b]) {
        const d = Math.floor(a[next[b]] / divisor) % 10;
        if (d === b) {
          next[b]++;
        } else {
          const from = next[b];
          const to = next[d];
          [a[from], a[to]] = [a[to], a[from]];
          frames.push(
            frame(
              a,
              { [from]: "swapping", [to]: "pivot" },
              `位置${from}の値${a[to]}は${d}のバケツ行き → そのバケツの空き位置${to}と交換した。代わりに来た値${a[from]}も行き先を調べ直す`,
            ),
          );
          next[d]++;
        }
      }
    }
    frames.push(
      frame(
        a,
        rangeHl(lo, hi - 1, "settled"),
        `${depth === 0 ? "十の位" : "一の位"}の振り分け完了: ${a.slice(lo, hi).join("・")}。${divisor > 1 ? "次に各バケツの中を一の位で同じように分ける" : "この区間は確定"}`,
      ),
    );
    for (let b = 0; b < 10; b++) sort(starts[b], starts[b] + counts[b], divisor / 10, depth + 1);
  };
  sort(0, n, 10, 0);
  frames.push(
    frame(
      a,
      allHl(n, "settled"),
      `結論: ${a.join("・")} と昇順に並んだ。補助配列なしで基数ソートができた代わりに、交換のたびに行き先を調べ直すため安定ソートではなくなる(同じ値の順序は保たれない)`,
    ),
  );
  return frames;
}

// ===========================================================================
// MSD基数ソート: 上位の桁から数えて補助配列へ散らし、バケツごとに再帰する
// ===========================================================================

export const MSD_RADIX_INPUT = [329, 457, 657, 839, 436, 720, 355, 123, 458, 359, 621, 457];

export function msdRadixSortSteps(): SearchFrame[] {
  const a = [...MSD_RADIX_INPUT];
  const n = a.length;
  const frames = [
    frame(
      a,
      {},
      `入力 ${a.join("・")}(${n}個、3桁)。MSD(Most Significant Digit)は最上位の桁から分ける基数ソート。百の位で数えて補助配列へ順に散らすと、百の位が小さい順に並ぶ。あとは各バケツの中だけを十の位・一の位で再帰すればよい`,
    ),
  ];
  const sort = (lo: number, hi: number, divisor: number): void => {
    if (hi - lo <= 1 || divisor === 0) return;
    const counts = Array<number>(10).fill(0);
    for (let i = lo; i < hi; i++) counts[Math.floor(a[i] / divisor) % 10]++;
    const starts = Array<number>(10).fill(0);
    let s = lo;
    for (let b = 0; b < 10; b++) {
      starts[b] = s;
      s += counts[b];
    }
    const aux = [...a];
    const next = [...starts];
    for (let i = lo; i < hi; i++) {
      const d = Math.floor(a[i] / divisor) % 10;
      aux[next[d]++] = a[i];
    }
    for (let i = lo; i < hi; i++) a[i] = aux[i];
    const place = divisor === 100 ? "百の位" : divisor === 10 ? "十の位" : "一の位";
    const used = counts
      .map((c, b) => (c > 0 ? `${b}:${c}個` : ""))
      .filter((x) => x !== "")
      .join(" / ");
    frames.push(
      frame(
        a,
        rangeHl(lo, hi - 1, "comparing"),
        `${place}で区間[${lo}..${hi - 1}]を数えた(${used})。補助配列へ安定に散らして戻すと ${a.slice(lo, hi).join("・")} になり、${place}の順序は確定した`,
      ),
    );
    for (let b = 0; b < 10; b++) {
      if (counts[b] > 1 && divisor > 1) {
        sort(starts[b], starts[b] + counts[b], divisor / 10);
      } else if (counts[b] > 0) {
        frames.push(
          frame(
            a,
            rangeHl(starts[b], starts[b] + counts[b] - 1, "settled"),
            `バケツ${b}(${a.slice(starts[b], starts[b] + counts[b]).join("・")})は${counts[b] === 1 ? "1個だけなので" : "最下位の桁まで分けたので"}確定`,
          ),
        );
      }
    }
  };
  sort(0, n, 100);
  frames.push(
    frame(
      a,
      allHl(n, "settled"),
      `結論: ${a.join("・")} と昇順に並んだ。途中でバケツが1個になればその先の桁を見ずに済むのがMSDの利点で、文字列のソートでは共通接頭辞の短いものほど早く終わる`,
    ),
  );
  return frames;
}

// ===========================================================================
// サンプルソート: 標本から分割値を決めてバケツに分け、バケツごとに並べる
// ===========================================================================

export const SAMPLE_SORT_INPUT = [42, 7, 19, 73, 5, 58, 31, 90, 12, 66, 24, 81, 3, 47, 35, 69];
export const SAMPLE_SORT_BUCKETS = 4;

export function sampleSortSteps(): SearchFrame[] {
  const input = SAMPLE_SORT_INPUT;
  const n = input.length;
  const numBuckets = SAMPLE_SORT_BUCKETS;
  const frames = [
    frame(
      input,
      {},
      `入力 ${input.join("・")}(${n}個)。まず一部を標本として抜き出して分割値(スプリッタ)を決め、全要素を値の範囲ごとのバケツへ振り分ける。バケツ同士は値の範囲が重ならないので、バケツ内だけ並べれば全体が並ぶ。並列処理で各バケツを別プロセッサに任せるための手法`,
    ),
  ];
  const step = Math.max(1, Math.floor(n / (numBuckets * 2)));
  const sample: number[] = [];
  for (let i = 0; i < n; i += step) sample.push(input[i]);
  sample.sort((x, y) => x - y);
  const splitters: number[] = [];
  for (let b = 1; b < numBuckets; b++) {
    splitters.push(sample[Math.floor((b * sample.length) / numBuckets)]);
  }
  frames.push(
    frame(
      input,
      rangeHl(0, n - 1, "comparing"),
      `標本として${step}個おきに抜いた ${sample.length} 個を並べると ${sample.join("・")}。その四分位点から分割値 ${splitters.join("・")} を決めた。値が ${splitters[0]} 以下 / ${splitters[0]}超${splitters[1]}以下 / ${splitters[1]}超${splitters[2]}以下 / ${splitters[2]}超 の4バケツに分ける`,
    ),
  );
  const buckets: number[][] = Array.from({ length: numBuckets }, () => []);
  for (const v of input) {
    let b = 0;
    while (b < splitters.length && v > splitters[b]) b++;
    buckets[b].push(v);
  }
  const arranged = buckets.flat();
  const bounds: number[] = [];
  {
    let acc = 0;
    for (const bucket of buckets) {
      bounds.push(acc);
      acc += bucket.length;
    }
  }
  frames.push(
    frame(
      arranged,
      {},
      `全要素を振り分けてバケツ順に並べた: ${buckets.map((b, i) => `バケツ${i + 1}[${b.join("・")}]`).join(" ")}。バケツの大きさは ${buckets.map((b) => b.length).join("・")} 個で、標本が小さい側に偏ったため最後のバケツに半分が集中している。標本の取り方が偏るとこうなる`,
    ),
  );
  const a = [...arranged];
  buckets.forEach((bucket, bi) => {
    const sortedBucket = [...bucket].sort((x, y) => x - y);
    for (let i = 0; i < sortedBucket.length; i++) a[bounds[bi] + i] = sortedBucket[i];
    frames.push(
      frame(
        a,
        rangeHl(bounds[bi], bounds[bi] + bucket.length - 1, "settled"),
        `バケツ${bi + 1}(${bucket.length}個)を内部で並べた: ${sortedBucket.join("・")}。他のバケツとは値の範囲が重ならないので、ここは確定`,
      ),
    );
  });
  frames.push(
    frame(
      a,
      allHl(n, "settled"),
      `結論: ${a.join("・")} と昇順に並んだ。分割値の決め方が悪いと1つのバケツに集中して並列化の効果が消えるため、標本の取り方が性能を左右する`,
    ),
  );
  return frames;
}

// ===========================================================================
// オランダ国旗問題(3方向分割): 0・1・2を1回の走査で振り分ける
// ===========================================================================

export const DUTCH_FLAG_INPUT = [2, 0, 1, 2, 1, 0, 0, 2, 1, 2, 0, 1, 2, 0];

export function dutchNationalFlagSteps(): SearchFrame[] {
  const a = [...DUTCH_FLAG_INPUT];
  const n = a.length;
  const frames = [
    frame(
      a,
      {},
      `入力 ${a.join("・")}(${n}個、値は0・1・2だけ)。赤・白・青の3色を並べ替える「オランダ国旗問題」。lo(0の右端)・mid(調べている位置)・hi(2の左端)の3ポインタで、1回の走査で振り分ける`,
    ),
  ];
  let lo = 0;
  let mid = 0;
  let hi = n - 1;
  while (mid <= hi) {
    const v = a[mid];
    if (v === 0) {
      [a[lo], a[mid]] = [a[mid], a[lo]];
      frames.push(
        frame(
          a,
          { ...rangeHl(0, lo, "settled"), [mid]: "pivot", ...rangeHl(hi + 1, n - 1, "swapping") },
          `位置${mid}は0 → lo=${lo}と交換して0の領域を広げ、loとmidを進める。左端から${lo + 1}個が0で確定`,
        ),
      );
      lo++;
      mid++;
    } else if (v === 2) {
      [a[mid], a[hi]] = [a[hi], a[mid]];
      frames.push(
        frame(
          a,
          { ...rangeHl(0, lo - 1, "settled"), [mid]: "pivot", ...rangeHl(hi, n - 1, "swapping") },
          `位置${mid}は2 → hi=${hi}と交換して2の領域を広げ、hiだけを戻す。代わりに来た値${a[mid]}はまだ調べていないのでmidは進めない`,
        ),
      );
      hi--;
    } else {
      frames.push(
        frame(
          a,
          { ...rangeHl(0, lo - 1, "settled"), [mid]: "comparing", ...rangeHl(hi + 1, n - 1, "swapping") },
          `位置${mid}は1 → そのままでよいのでmidだけを進める。0の領域(${lo}個)と2の領域(${n - 1 - hi}個)に挟まれた中央が1の領域になっていく`,
        ),
      );
      mid++;
    }
  }
  frames.push(
    frame(
      a,
      allHl(n, "settled"),
      `結論: ${a.join("・")} と並んだ。0が${lo}個、1が${hi - lo + 1}個、2が${n - 1 - hi}個。数えてから書き直す方法と違い、交換だけで済むので、クイックソートの3方向分割として重複の多い入力に使われる`,
    ),
  );
  return frames;
}

// ===========================================================================
// 雨水トラッピング: 両端から低い方の壁を基準に、水の深さを確定させる
// ===========================================================================

export const TRAPPING_RAIN_INPUT = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1];

export function trappingRainWaterSteps(): SearchFrame[] {
  const h = TRAPPING_RAIN_INPUT;
  const n = h.length;
  const water = Array<number>(n).fill(0);
  const frames = [
    frame(
      h,
      {},
      `地形の高さ ${h.join("・")}(${n}マス)。棒は「地面の高さ+溜まった水の深さ」を表し、水が確定したマスは棒が伸びる。左右からポインタを寄せ、両端の低い方を処理すると、その側の水位はその側で見た最大の壁で確定できる`,
    ),
  ];
  let left = 0;
  let right = n - 1;
  let leftMax = 0;
  let rightMax = 0;
  let total = 0;
  while (left < right) {
    if (h[left] <= h[right]) {
      leftMax = Math.max(leftMax, h[left]);
      water[left] = leftMax - h[left];
      total += water[left];
      frames.push(
        frame(
          h.map((v, i) => v + water[i]),
          { [left]: "pivot", [right]: "comparing" },
          `左端の壁${h[left]}が右端の壁${h[right]}以下で、右側に少なくともその壁があるため、左側の水位は左の最大壁${leftMax}で決まる。位置${left}(高さ${h[left]})に溜まる水は ${leftMax}-${h[left]}=${water[left]}。累計${total}`,
        ),
      );
      left++;
    } else {
      rightMax = Math.max(rightMax, h[right]);
      water[right] = rightMax - h[right];
      total += water[right];
      frames.push(
        frame(
          h.map((v, i) => v + water[i]),
          { [left]: "comparing", [right]: "pivot" },
          `右端の壁${h[right]}が左端の壁${h[left]}より低く、左側に少なくともその壁があるため、右側の水位は右の最大壁${rightMax}で決まる。位置${right}(高さ${h[right]})に溜まる水は ${rightMax}-${h[right]}=${water[right]}。累計${total}`,
        ),
      );
      right--;
    }
  }
  const hl: Highlight = {};
  water.forEach((w, i) => {
    hl[i] = w > 0 ? "pivot" : "settled";
  });
  frames.push(
    frame(
      h.map((v, i) => v + water[i]),
      hl,
      `結論: 溜まる水は合計 ${total}。マスごとの深さは ${water.join("・")} で、注目色のマスに水が溜まっている。各マスを1回ずつ見るだけの O(n) 時間・O(1) 追加メモリで求まった`,
    ),
  );
  return frames;
}

// ===========================================================================
// ヒストグラム中の最大長方形: 単調スタックで「その棒が最小になる幅」を求める
// ===========================================================================

export const LARGEST_RECTANGLE_INPUT = [2, 1, 5, 6, 2, 3];

export function largestRectangleSteps(): SearchFrame[] {
  const h = LARGEST_RECTANGLE_INPUT;
  const n = h.length;
  const frames = [
    frame(
      h,
      {},
      `棒の高さ ${h.join("・")}(${n}本、幅は各1)。棒に沿って作れる長方形の最大面積を求める。各棒について「自分より低い棒にぶつかるまでの幅」が分かれば面積=高さ×幅が計算できる。単調非減少スタックでそれを1回の走査で求める`,
    ),
  ];
  const stack: number[] = [];
  let best = 0;
  let bestRange: [number, number] = [0, 0];
  for (let i = 0; i <= n; i++) {
    const cur = i === n ? 0 : h[i];
    while (stack.length > 0 && h[stack[stack.length - 1]] > cur) {
      const idx = stack.pop() as number;
      const leftBound = stack.length > 0 ? stack[stack.length - 1] : -1;
      const width = i - leftBound - 1;
      const area = h[idx] * width;
      if (area > best) {
        best = area;
        bestRange = [leftBound + 1, i - 1];
      }
      frames.push(
        frame(
          h,
          {
            ...rangeHl(leftBound + 1, i - 1, "comparing"),
            [idx]: "pivot",
            ...(i < n ? { [i]: "swapping" as StateColorKey } : {}),
          },
          `${i === n ? "末尾の番兵(高さ0)" : `位置${i}の高さ${cur}`}が来たので、スタックから位置${idx}(高さ${h[idx]})を取り出す。この棒が最小になる幅は位置${leftBound + 1}〜${i - 1}の${width}本分で、面積は ${h[idx]}×${width}=${area}。現在の最大は${best}`,
        ),
      );
    }
    if (i < n) {
      stack.push(i);
      frames.push(
        frame(
          h,
          {
            ...Object.fromEntries(stack.map((s) => [s, "comparing" as StateColorKey])),
            [i]: "pivot",
          },
          `位置${i}(高さ${h[i]})をスタックに積む。スタック内は ${stack.map((s) => `位置${s}:高さ${h[s]}`).join(" / ")} と単調非減少を保っている`,
        ),
      );
    }
  }
  frames.push(
    frame(
      h,
      rangeHl(bestRange[0], bestRange[1], "settled"),
      `結論: 最大面積は ${best} で、位置${bestRange[0]}〜${bestRange[1]}の棒(高さ${h.slice(bestRange[0], bestRange[1] + 1).join("・")})の上に、高さ${Math.min(...h.slice(bestRange[0], bestRange[1] + 1))}の長方形として作れる。各棒は積む・取り出すが1回ずつなので O(n)`,
    ),
  );
  return frames;
}

// ===========================================================================
// 次に大きい要素: 単調非増加スタックで「右で最初に自分を超える値」を求める
// ===========================================================================

export const NEXT_GREATER_INPUT = [4, 5, 2, 25, 7, 8, 3, 10];

export function nextGreaterElementSteps(): SearchFrame[] {
  const a = NEXT_GREATER_INPUT;
  const n = a.length;
  const answer = Array<number>(n).fill(-1);
  const frames = [
    frame(
      a,
      {},
      `入力 ${a.join("・")}(${n}個)。各要素について「右側で最初に自分より大きくなる値」を求める(無ければ-1)。答えが未確定の要素を単調非増加スタックに積んでおくと、大きい値が来た瞬間にまとめて確定できる`,
    ),
  ];
  const stack: number[] = [];
  for (let i = 0; i < n; i++) {
    const resolved: number[] = [];
    while (stack.length > 0 && a[stack[stack.length - 1]] < a[i]) {
      const idx = stack.pop() as number;
      answer[idx] = a[i];
      resolved.push(idx);
    }
    stack.push(i);
    frames.push(
      frame(
        a,
        {
          ...Object.fromEntries(stack.map((s) => [s, "comparing" as StateColorKey])),
          ...Object.fromEntries(resolved.map((s) => [s, "settled" as StateColorKey])),
          [i]: "pivot",
        },
        `位置${i}の値${a[i]}が来た。${resolved.length > 0 ? `スタックで待っていた位置${resolved.join("・")}(値${resolved.map((s) => a[s]).join("・")})はすべて「次の大きい要素=${a[i]}」で確定(確定色)。` : "待っている要素の中でこれより小さいものはない。"}位置${i}自身は答え待ちとしてスタックに積む(スタック: ${stack.map((s) => a[s]).join("・")})`,
      ),
    );
  }
  const shown = answer.map((v) => (v === -1 ? 0 : v));
  frames.push(
    frame(
      shown,
      allHl(n, "settled"),
      `結論: 答えは ${answer.join("・")}(-1は「右に大きい要素なし」。棒では0で表示)。最後までスタックに残った位置${stack.join("・")}が-1になる。各要素は積む・取り出すが1回ずつなので O(n)`,
    ),
  );
  return frames;
}

// ===========================================================================
// スライディングウィンドウ最大値: 単調減少デックで窓の最大値を常に先頭に置く
// ===========================================================================

export const SLIDING_WINDOW_MAX_INPUT = [2, 5, 1, 4, 6, 3, 7, 2, 5, 4];
export const SLIDING_WINDOW_MAX_K = 3;

export function slidingWindowMaximumSteps(): SearchFrame[] {
  const a = SLIDING_WINDOW_MAX_INPUT;
  const n = a.length;
  const k = SLIDING_WINDOW_MAX_K;
  const frames = [
    frame(
      a,
      {},
      `入力 ${a.join("・")}(${n}個)。幅${k}の窓を1つずつずらしながら、各窓の最大値を求める。候補を単調減少のデック(両端キュー)に保持すると、窓の最大値は常にデックの先頭にある`,
    ),
  ];
  const deque: number[] = [];
  const answers: number[] = [];
  for (let i = 0; i < n; i++) {
    while (deque.length > 0 && deque[0] <= i - k) deque.shift();
    while (deque.length > 0 && a[deque[deque.length - 1]] <= a[i]) deque.pop();
    deque.push(i);
    const windowLo = Math.max(0, i - k + 1);
    if (i >= k - 1) answers.push(a[deque[0]]);
    frames.push(
      frame(
        a,
        {
          ...rangeHl(windowLo, i, "comparing"),
          ...Object.fromEntries(deque.map((d) => [d, "comparing" as StateColorKey])),
          [deque[0]]: "pivot",
          [i]: i === deque[0] ? "pivot" : "comparing",
        },
        `位置${i}の値${a[i]}を取り込んだ。自分以下の古い候補は「もう最大値になれない」のでデックの末尾から捨てる。デックは位置${deque.join("・")}(値${deque.map((d) => a[d]).join("・")})で単調減少。${i >= k - 1 ? `窓[${i - k + 1}..${i}]の最大値は先頭の${a[deque[0]]}` : `窓が幅${k}に満ちるまであと${k - 1 - i}個`}`,
      ),
    );
  }
  frames.push(
    frame(
      a,
      allHl(n, "settled"),
      `結論: 幅${k}の窓の最大値は順に ${answers.join("・")} の${answers.length}個。各要素はデックに入る・出るが1回ずつなので、窓ごとに走査する O(nk) ではなく O(n) で済む`,
    ),
  );
  return frames;
}

// ===========================================================================
// 和がKになる部分配列の数: 累積和の差とハッシュ表で数える
// ===========================================================================

export const SUBARRAY_SUM_INPUT = [3, -1, 2, -2, 4, -1, 3];
export const SUBARRAY_SUM_K = 4;

export function subarraySumEqualsKSteps(): SearchFrame[] {
  const a = SUBARRAY_SUM_INPUT;
  const k = SUBARRAY_SUM_K;
  const prefix = [0];
  for (const v of a) prefix.push(prefix[prefix.length - 1] + v);
  const m = prefix.length;
  const frames = [
    frame(
      prefix,
      { 0: "settled" },
      `入力 ${a.join("・")} の中で、連続部分配列の和が ${k} になるものの個数を数える。棒は累積和 prefix(先頭に0を足した ${prefix.join("・")})。区間[l..r)の和は prefix[r]-prefix[l] なので、「prefixの値が現在値-${k}だった回数」を数えればよい。負の値があるため窓を伸縮させる方法は使えない`,
    ),
  ];
  const counts = new Map<number, number>([[0, 1]]);
  let total = 0;
  for (let r = 1; r < m; r++) {
    const need = prefix[r] - k;
    const hit = counts.get(need) ?? 0;
    total += hit;
    const hl: Highlight = { [r]: "pivot" };
    for (let l = 0; l < r; l++) {
      if (prefix[l] === need) hl[l] = "settled";
    }
    frames.push(
      frame(
        prefix,
        hl,
        `右端r=${r}: prefix=${prefix[r]}。和が${k}になるには左側のprefixが ${prefix[r]}-${k}=${need} であればよい。その値はこれまでに${hit}回現れている(確定色)ので、部分配列が${hit}個見つかった。累計${total}個`,
      ),
    );
    counts.set(prefix[r], (counts.get(prefix[r]) ?? 0) + 1);
  }
  frames.push(
    frame(
      prefix,
      allHl(m, "settled"),
      `結論: 和が${k}になる部分配列は ${total} 個。累積和とハッシュ表により、区間を全列挙する O(n²) ではなく O(n) 時間で数えられた`,
    ),
  );
  return frames;
}

// ===========================================================================
// 自分以外の積: 左からの積と右からの積を掛け合わせる(割り算を使わない)
// ===========================================================================

export const PRODUCT_EXCEPT_SELF_INPUT = [2, 3, 1, 4, 2];

export function productOfArrayExceptSelfSteps(): SearchFrame[] {
  const a = PRODUCT_EXCEPT_SELF_INPUT;
  const n = a.length;
  const out = Array<number>(n).fill(1);
  // 積は値の幅が広く線形尺度では小さい棒が潰れるので、棒の高さは対数尺度
  // 1+log2(値) で描く(値1→高さ1、2→2、4→3、48→約6.6)。実値は説明文に併記する。
  const bars = (values: number[]): number[] =>
    values.map((v) => 1 + Math.log2(v));
  const frames = [
    frame(
      bars(a),
      {},
      `入力 ${a.join("・")}(${n}個)。各位置について「自分以外の全要素の積」を、割り算を使わずに求める。積は値の幅が広いので棒は対数尺度(高さ=1+log₂値、実値は説明文に併記)で描く。まず左側の積を各位置に書き、次に右側の積を掛けていく`,
    ),
  ];
  let acc = 1;
  for (let i = 0; i < n; i++) {
    out[i] = acc;
    frames.push(
      frame(
        bars(out),
        { ...rangeHl(0, i - 1, "comparing"), [i]: "pivot" },
        `左からの積: 位置${i}には「左側 ${i === 0 ? "(なし)" : a.slice(0, i).join("×")} の積」=${acc} を書く。答え配列(実値)は ${out.join("・")}。次に使うため累積に a[${i}]=${a[i]} を掛けて ${acc * a[i]} にする`,
      ),
    );
    acc *= a[i];
  }
  acc = 1;
  for (let i = n - 1; i >= 0; i--) {
    out[i] *= acc;
    frames.push(
      frame(
        bars(out),
        { ...rangeHl(i + 1, n - 1, "settled"), [i]: "pivot" },
        `右からの積: 位置${i}の値に「右側 ${i === n - 1 ? "(なし)" : a.slice(i + 1).join("×")} の積」=${acc} を掛けて ${out[i]} で確定。答え配列(実値)は ${out.join("・")}。累積に a[${i}]=${a[i]} を掛けて ${acc * a[i]} にする`,
      ),
    );
    acc *= a[i];
  }
  frames.push(
    frame(
      bars(out),
      allHl(n, "settled"),
      `結論: 答えは ${out.join("・")}(棒は対数尺度)。全体の積${a.reduce((x, y) => x * y, 1)}を各要素で割る方法と違い、0が含まれていても壊れない。追加メモリは答え配列を除いて O(1)`,
    ),
  );
  return frames;
}

// ===========================================================================
// 区間のマージ: 開始位置で並べてから、重なる区間を1回走査でつなげる
// ===========================================================================

export const MERGE_INTERVALS_INPUT: [number, number][] = [
  [3, 6],
  [8, 9],
  [0, 4],
  [7, 8],
  [1, 2],
];

export function mergeIntervalsSteps(): SearchFrame[] {
  const intervals = MERGE_INTERVALS_INPUT;
  const maxEnd = Math.max(...intervals.map(([, e]) => e));
  const size = maxEnd + 1; // 数直線の位置 0..maxEnd
  // 区間ごとに1レーンを割り当て、レーンを左から順に横へ展開する。
  // 各レーンは数直線の位置ごとのセルで、高いセル=区間が覆う位置、
  // 低いセル(0.12)=覆わない位置。最後のレーンが「併合結果」。
  // レーンとレーンの間には空きセル(高さ0)を1つ挟む。
  const EMPTY = 0.12;
  const lanes = intervals.length + 1;
  const cellIndex = (lane: number, x: number): number =>
    lane * (size + 1) + x;
  const render = (
    shownIntervals: [number, number][],
    mergedSoFar: [number, number][],
  ): SearchFrame["array"] => {
    const array = Array<number>(lanes * (size + 1) - 1).fill(EMPTY);
    for (let lane = 0; lane < lanes - 1; lane++) array[cellIndex(lane, size)] = 0;
    shownIntervals.forEach(([s, e], lane) => {
      for (let x = s; x <= e; x++) array[cellIndex(lane, x)] = 1;
    });
    for (const [s, e] of mergedSoFar) {
      for (let x = s; x <= e; x++) array[cellIndex(lanes - 1, x)] = 1;
    }
    return array;
  };
  const laneHl = (
    lane: number,
    s: number,
    e: number,
    color: StateColorKey,
    base: Highlight = {},
  ): Highlight => {
    const hl = { ...base };
    for (let x = s; x <= e; x++) hl[cellIndex(lane, x)] = color;
    return hl;
  };
  const fmtIv = (list: [number, number][]): string =>
    list.map(([s, e]) => `[${s},${e}]`).join(" ");
  const frames: SearchFrame[] = [
    frame(
      render(intervals, []),
      {},
      `区間 ${fmtIv(intervals)} の${intervals.length}個。図は区間ごとに1レーンを左から並べたもので、各レーンの中のセルが数直線の位置0〜${maxEnd}に対応し、高いセルの並びがその区間の長さと位置を表す。右端のレーンが併合結果(まだ空)。重なる区間同士を1つにつなげる`,
    ),
  ];
  const sorted = [...intervals].sort((x, y) => x[0] - y[0]);
  frames.push(
    frame(
      render(sorted, [sorted[0]]),
      laneHl(lanes - 1, sorted[0][0], sorted[0][1], "pivot"),
      `まず開始位置で並べ替える: ${fmtIv(sorted)}。先頭の[${sorted[0][0]},${sorted[0][1]}]を併合結果レーン(右端、注目色)に置く。並べ替え後は、次に来る区間が「いま作っている区間」と重なるかだけを見ればよい`,
    ),
  );
  const merged: [number, number][] = [];
  let cur: [number, number] = [...sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const [s, e] = sorted[i];
    if (s <= cur[1]) {
      const before = cur[1];
      const overlapEnd = Math.min(e, before);
      cur[1] = Math.max(cur[1], e);
      // 現在の区間レーン: 重なる部分は交換色、はみ出す部分は注目色
      let hl = laneHl(i, s, overlapEnd, "swapping");
      if (e > before) hl = laneHl(i, before + 1, e, "pivot", hl);
      hl = laneHl(lanes - 1, cur[0], cur[1], "pivot", hl);
      for (const [ms, me] of merged) hl = laneHl(lanes - 1, ms, me, "settled", hl);
      frames.push(
        frame(
          render(sorted, [...merged, cur]),
          hl,
          `区間[${s},${e}](左から${i + 1}番目のレーン)は作成中の[${cur[0]},${before}]と位置${s}〜${overlapEnd}で重なる(交換色、開始${s} ≦ 終端${before})。${e > before ? `終端を${before}→${cur[1]}へ伸ばし` : `すっぽり内側なので終端は${before}のままで`}、併合結果は[${cur[0]},${cur[1]}]になった(右端レーン)`,
        ),
      );
    } else {
      merged.push(cur);
      const done = cur;
      cur = [s, e];
      let hl = laneHl(i, s, e, "pivot");
      hl = laneHl(lanes - 1, done[0], done[1], "settled", hl);
      hl = laneHl(lanes - 1, cur[0], cur[1], "pivot", hl);
      frames.push(
        frame(
          render(sorted, [...merged, cur]),
          hl,
          `区間[${s},${e}]は作成中の[${done[0]},${done[1]}]と重ならない(開始${s} > 終端${done[1]}、間に隙間がある)。並べ替え済みなので今後も重なる区間は来ないため、[${done[0]},${done[1]}]を確定(確定色)し、[${s},${e}]を新しい作成中区間にする`,
        ),
      );
    }
  }
  merged.push(cur);
  {
    let hl: Highlight = {};
    for (const [s, e] of merged) hl = laneHl(lanes - 1, s, e, "settled", hl);
    frames.push(
      frame(
        render(sorted, merged),
        hl,
        `結論: マージ後は ${fmtIv(merged)} の${merged.length}個(右端レーンの確定色)。並べ替えが支配的で全体は O(n log n)、走査自体は O(n)`,
      ),
    );
  }
  return frames;
}

// ===========================================================================
// Welfordのオンライン分散: 平均と偏差二乗和を1パス・定数メモリで更新する
// ===========================================================================

export const WELFORD_INPUT = [12, 15, 11, 18, 14, 20, 13, 16];

export function welfordOnlineVarianceSteps(): SearchFrame[] {
  const data = WELFORD_INPUT;
  const n = data.length;
  const frames = [
    frame(
      data,
      {},
      `データ ${data.join("・")}(${n}個)が1つずつ流れてくる。全部を保存せず、個数・平均・偏差二乗和M2の3つの数だけを更新して分散を求める。素朴な「二乗の平均-平均の二乗」は、値が大きいと桁落ちで精度が崩れるため、この漸化式が使われる`,
    ),
  ];
  let count = 0;
  let mean = 0;
  let m2 = 0;
  for (let i = 0; i < n; i++) {
    count++;
    const delta = data[i] - mean;
    mean += delta / count;
    const delta2 = data[i] - mean;
    m2 += delta * delta2;
    frames.push(
      frame(
        data,
        { ...rangeHl(0, i - 1, "settled"), [i]: "pivot" },
        `${count}個目の値${data[i]}: 旧平均との差 delta=${f2(delta)}。平均は ${f2(mean - delta / count)}+${f2(delta)}/${count}=${f3(mean)} に更新。新平均との差 delta2=${f2(delta2)} を使って M2 += delta×delta2 で M2=${f2(m2)}。現時点の母分散は M2/${count}=${f3(m2 / count)}`,
      ),
    );
  }
  frames.push(
    frame(
      data,
      allHl(n, "settled"),
      `結論: 平均 ${f3(mean)}、母分散 ${f3(m2 / n)}(標準偏差 ${f3(Math.sqrt(m2 / n))})。標本分散が欲しければ M2/(n-1)=${f3(m2 / (n - 1))}。データを保持せず3つの数だけで済み、部分集計同士を後から合成することもできる`,
    ),
  );
  return frames;
}

// ===========================================================================
// ストリームの中央値(2ヒープ): 下半分は最大ヒープ、上半分は最小ヒープ
// ===========================================================================

export const MEDIAN_STREAM_INPUT = [5, 2, 8, 1, 9, 3, 7, 4];

export function medianOfStreamTwoHeapsSteps(): SearchFrame[] {
  const stream = MEDIAN_STREAM_INPUT;
  const n = stream.length;
  const frames = [
    frame(
      stream,
      {},
      `値 ${stream.join("・")} が1つずつ流れてくるたびに、その時点の中央値を答える。下半分を最大ヒープ、上半分を最小ヒープに分け、大きさの差を1以内に保つと、中央値はヒープの頂点から O(1) で読める。棒はストリーム全体で、色が所属を表す`,
    ),
  ];
  // 位置(index)を要素として保持し、所属を色で示せるようにする
  const low: number[] = []; // 最大ヒープ(stream[idx] が大きいほど上)
  const high: number[] = []; // 最小ヒープ
  const swapIn = (heap: number[], i: number, j: number): void => {
    [heap[i], heap[j]] = [heap[j], heap[i]];
  };
  const pushHeap = (heap: number[], idx: number, isMax: boolean): void => {
    heap.push(idx);
    let i = heap.length - 1;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      const better = isMax
        ? stream[heap[i]] > stream[heap[parent]]
        : stream[heap[i]] < stream[heap[parent]];
      if (!better) break;
      swapIn(heap, i, parent);
      i = parent;
    }
  };
  const popHeap = (heap: number[], isMax: boolean): number => {
    const top = heap[0];
    const last = heap.pop() as number;
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        let best = i;
        for (const c of [2 * i + 1, 2 * i + 2]) {
          if (c < heap.length) {
            const better = isMax ? stream[heap[c]] > stream[heap[best]] : stream[heap[c]] < stream[heap[best]];
            if (better) best = c;
          }
        }
        if (best === i) break;
        swapIn(heap, i, best);
        i = best;
      }
    }
    return top;
  };
  const medians: number[] = [];
  for (let i = 0; i < n; i++) {
    if (low.length === 0 || stream[i] <= stream[low[0]]) pushHeap(low, i, true);
    else pushHeap(high, i, false);
    if (low.length > high.length + 1) pushHeap(high, popHeap(low, true), false);
    else if (high.length > low.length) pushHeap(low, popHeap(high, false), true);
    const median =
      low.length > high.length ? stream[low[0]] : (stream[low[0]] + stream[high[0]]) / 2;
    medians.push(median);
    const hl: Highlight = {};
    for (const idx of low) hl[idx] = "comparing";
    for (const idx of high) hl[idx] = "swapping";
    hl[low[0]] = "settled";
    if (low.length === high.length) hl[high[0]] = "settled";
    hl[i] = hl[i] === "settled" ? "settled" : "pivot";
    frames.push(
      frame(
        stream,
        hl,
        `${i + 1}個目の値${stream[i]}を追加。下半分(比較色、最大ヒープ)${low.length}個・上半分(交換色、最小ヒープ)${high.length}個に分かれ、下半分の最大は${stream[low[0]]}${high.length > 0 ? `、上半分の最小は${stream[high[0]]}` : ""}。中央値は ${median}`,
      ),
    );
  }
  frames.push(
    frame(
      stream,
      allHl(n, "settled"),
      `結論: 中央値の推移は ${medians.join("・")}。追加は O(log n)、中央値の取得は O(1)。毎回並べ直す方法と違い、ストリームが長くなっても1個あたりの手間は対数程度にしか増えない`,
    ),
  );
  return frames;
}

// ===========================================================================
// 重み付きリザーバサンプリング(A-ES): キー u^(1/w) の上位k個を保持する
// ===========================================================================

export const WEIGHTED_RESERVOIR_WEIGHTS = [1, 5, 2, 8, 3, 1, 6, 2, 4, 7];
export const WEIGHTED_RESERVOIR_K = 3;
export const WEIGHTED_RESERVOIR_SEED = 123;

export function weightedReservoirSamplingSteps(): SearchFrame[] {
  const weights = WEIGHTED_RESERVOIR_WEIGHTS;
  const n = weights.length;
  const k = WEIGHTED_RESERVOIR_K;
  const frames = [
    frame(
      weights,
      {},
      `重み ${weights.join("・")} を持つ${n}個の要素が流れてくる(棒は重み)。重み付きで${k}個を選びたいが、全体を保存したくない。各要素にキー u^(1/w)(uは一様乱数、wは重み)を付け、キーの大きい上位${k}個だけを保持するのがA-ES方式。重みが大きいほどキーは1に寄りやすい`,
    ),
  ];
  let state = WEIGHTED_RESERVOIR_SEED >>> 0;
  const nextU = (): number => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const reservoir: { idx: number; key: number }[] = [];
  for (let i = 0; i < n; i++) {
    const u = nextU();
    const key = Math.pow(u, 1 / weights[i]);
    let note: string;
    let evicted = -1;
    if (reservoir.length < k) {
      reservoir.push({ idx: i, key });
      note = `リザーバに空きがあるのでそのまま入れる`;
    } else {
      const minPos = reservoir.reduce(
        (best, cur, pos) => (cur.key < reservoir[best].key ? pos : best),
        0,
      );
      if (key > reservoir[minPos].key) {
        evicted = reservoir[minPos].idx;
        note = `リザーバ最小のキー${f3(reservoir[minPos].key)}(位置${evicted})より大きいので入れ替える`;
        reservoir[minPos] = { idx: i, key };
      } else {
        note = `リザーバ最小のキー${f3(reservoir[minPos].key)}以下なので捨てる`;
      }
    }
    const hl: Highlight = {};
    for (const r of reservoir) hl[r.idx] = "settled";
    if (evicted >= 0) hl[evicted] = "swapping";
    hl[i] = reservoir.some((r) => r.idx === i) ? "pivot" : "swapping";
    frames.push(
      frame(
        weights,
        hl,
        `位置${i}(重み${weights[i]}): u=${f3(u)}、キー=u^(1/${weights[i]})=${f3(key)}。${note}。現在のリザーバは位置${reservoir.map((r) => r.idx).join("・")}(キー${reservoir.map((r) => f3(r.key)).join("・")})`,
      ),
    );
  }
  const chosen = reservoir.map((r) => r.idx).sort((x, y) => x - y);
  const hl: Highlight = {};
  for (const idx of chosen) hl[idx] = "settled";
  frames.push(
    frame(
      weights,
      hl,
      `結論: 選ばれたのは位置 ${chosen.join("・")}(重み${chosen.map((i) => weights[i]).join("・")})。保持するのは${k}個分だけで、ストリームの長さによらない。重みが大きい要素ほど選ばれやすいが、重みの小さい要素にもチャンスが残る`,
    ),
  );
  return frames;
}

// ===========================================================================
// ハルトン列: 互いに素な底で桁を反転させ、偏りの少ない点列を作る
// ===========================================================================

export const HALTON_COUNT = 12;
export const HALTON_BASE_X = 2;
export const HALTON_BASE_Y = 3;

export function haltonSequenceSteps(): SearchFrame[] {
  const count = HALTON_COUNT;
  const radicalInverse = (index: number, base: number): number => {
    let f = 1;
    let r = 0;
    let i = index;
    while (i > 0) {
      f /= base;
      r += f * (i % base);
      i = Math.floor(i / base);
    }
    return r;
  };
  const bars = Array<number>(count).fill(0);
  const frames = [
    frame(
      bars,
      {},
      `単位正方形[0,1)×[0,1)に、偏りの少ない点を${count}個打つ。ハルトン列は、番号を底2で書いて小数点以下に桁反転したものをx座標、底3で同じことをしたものをy座標にする。棒は各点のx座標×100で、左から点1・点2・…の順`,
    ),
  ];
  const points: [number, number][] = [];
  for (let i = 1; i <= count; i++) {
    const x = radicalInverse(i, HALTON_BASE_X);
    const y = radicalInverse(i, HALTON_BASE_Y);
    points.push([x, y]);
    bars[i - 1] = Math.round(x * 100);
    frames.push(
      frame(
        bars,
        { ...rangeHl(0, i - 2, "settled"), [i - 1]: "pivot" },
        `点${i}: 番号${i}を2進数で書いて小数点の右へ反転すると x=${f3(x)}、3進数で反転すると y=${f3(y)}。既にある点の隙間を埋める位置に来るので、乱数より均一に散らばる`,
      ),
    );
  }
  const quadrants = [0, 0, 0, 0];
  for (const [x, y] of points) {
    quadrants[(y >= 0.5 ? 2 : 0) + (x >= 0.5 ? 1 : 0)]++;
  }
  frames.push(
    frame(
      bars,
      allHl(count, "settled"),
      `結論: x座標は ${points.map(([x]) => f2(x)).join("・")}。正方形を4分割した各象限の点数は ${quadrants.join("・")} 個で、${count}個でもほぼ均等に散らばった。モンテカルロ積分やレンダリングのサンプリングで、同じ個数なら乱数より誤差が小さくなりやすい`,
    ),
  );
  return frames;
}

// ===========================================================================
// レジストリ
// ===========================================================================

export const ZUKAN4_B01_VISUALIZERS: Record<string, () => SearchFrame[]> = {
  "strand-sort": strandSortSteps,
  "bead-sort": beadSortSteps,
  "stooge-sort": stoogeSortSteps,
  pdqsort: pdqsortSteps,
  "dual-pivot-quicksort": dualPivotQuicksortSteps,
  "american-flag-sort": americanFlagSortSteps,
  "msd-radix-sort": msdRadixSortSteps,
  "sample-sort": sampleSortSteps,
  "dutch-national-flag-partition": dutchNationalFlagSteps,
  "trapping-rain-water": trappingRainWaterSteps,
  "largest-rectangle-in-histogram": largestRectangleSteps,
  "next-greater-element": nextGreaterElementSteps,
  "sliding-window-maximum": slidingWindowMaximumSteps,
  "subarray-sum-equals-k": subarraySumEqualsKSteps,
  "product-of-array-except-self": productOfArrayExceptSelfSteps,
  "merge-intervals": mergeIntervalsSteps,
  "welford-online-variance": welfordOnlineVarianceSteps,
  "median-of-stream-two-heaps": medianOfStreamTwoHeapsSteps,
  "weighted-reservoir-sampling": weightedReservoirSamplingSteps,
  "halton-sequence": haltonSequenceSteps,
};

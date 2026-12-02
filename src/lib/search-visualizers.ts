import type { StateColorKey } from "./design-tokens";

export type SearchFrame = {
  array: number[];
  highlight: Partial<Record<number, StateColorKey>>;
  description: string;
};

function frame(
  array: number[],
  highlight: Partial<Record<number, StateColorKey>>,
  description: string,
): SearchFrame {
  return { array: [...array], highlight, description };
}

/**
 * 探索対象の固定配列(ソート済み)。SORT_VISUALIZERSの初期配列と同じ値をソートしたもの。
 * 二分探索・補間探索など「ソート済みであること」を前提とするアルゴリズムのために整列済みにしている。
 */
export const SEARCH_ARRAY = [
  3, 5, 8, 11, 15, 19, 23, 30, 34, 41, 45, 56, 59, 62, 68, 71, 77, 82, 88, 90,
];
export const SEARCH_TARGET = 62;

/** 尺取り法(two-pointers-sliding-window)用の配列。和がK以下になる最長区間を探す。 */
export const TWO_POINTERS_ARRAY = [4, 2, 1, 7, 3, 1, 5, 2];
export const TWO_POINTERS_K = 8;

/** ボイヤー・ムーアの多数決(boyer-moore-majority-vote)用の配列。値3が5/8回で過半数を占める。 */
export const BOYER_MOORE_MAJORITY_ARRAY = [3, 3, 4, 2, 3, 3, 5, 3];

/** 線形探索。先頭から順番に1つずつ比較する、最も素朴で前提条件を必要としない探索。 */
export function linearSearchSteps(): SearchFrame[] {
  const array = SEARCH_ARRAY;
  const target = SEARCH_TARGET;
  const frames: SearchFrame[] = [
    frame(array, {}, `初期状態(検索対象: ${target})`),
  ];

  for (let i = 0; i < array.length; i++) {
    frames.push(
      frame(array, { [i]: "comparing" }, `${i + 1}番目(値${array[i]})を検査`),
    );
    if (array[i] === target) {
      frames.push(
        frame(array, { [i]: "settled" }, `値${target}を${i + 1}番目で発見`),
      );
      return frames;
    }
  }
  frames.push(frame(array, {}, `値${target}は見つかりませんでした`));
  return frames;
}

/** 二分探索。ソート済み配列の中央値と比較し、探索範囲を毎回半分に絞り込む。 */
export function binarySearchSteps(): SearchFrame[] {
  const array = SEARCH_ARRAY;
  const target = SEARCH_TARGET;
  const frames: SearchFrame[] = [
    frame(array, {}, `初期状態(検索対象: ${target})`),
  ];
  let low = 0;
  let high = array.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const highlight: Partial<Record<number, StateColorKey>> = {
      [mid]: "pivot",
    };
    for (let i = low; i <= high; i++) if (i !== mid) highlight[i] = "comparing";
    frames.push(
      frame(
        array,
        highlight,
        `探索範囲[${low + 1}, ${high + 1}]の中央${mid + 1}番目(値${array[mid]})を検査`,
      ),
    );

    if (array[mid] === target) {
      frames.push(
        frame(array, { [mid]: "settled" }, `値${target}を${mid + 1}番目で発見`),
      );
      return frames;
    } else if (array[mid] < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  frames.push(frame(array, {}, `値${target}は見つかりませんでした`));
  return frames;
}

/** ジャンプ探索。√nおきにブロック境界を飛び越えて対象ブロックを特定し、その中だけ線形探索する。 */
export function jumpSearchSteps(): SearchFrame[] {
  const array = SEARCH_ARRAY;
  const target = SEARCH_TARGET;
  const n = array.length;
  const frames: SearchFrame[] = [
    frame(array, {}, `初期状態(検索対象: ${target})`),
  ];
  const step = Math.floor(Math.sqrt(n));
  let prev = 0;
  let curr = step;

  while (curr < n && array[Math.min(curr, n - 1)] < target) {
    const idx = Math.min(curr, n - 1);
    frames.push(
      frame(
        array,
        { [idx]: "comparing" },
        `ブロック境界${idx + 1}番目(値${array[idx]})まで√n刻みでジャンプ`,
      ),
    );
    prev = curr;
    curr += step;
  }
  const highEnd = Math.min(curr, n - 1);
  frames.push(
    frame(
      array,
      { [prev]: "pivot", [highEnd]: "pivot" },
      `対象を含みうるブロック[${prev + 1}, ${highEnd + 1}]を特定、線形探索に切り替え`,
    ),
  );

  for (let i = prev; i <= highEnd; i++) {
    frames.push(
      frame(
        array,
        { [i]: "comparing" },
        `${i + 1}番目(値${array[i]})を線形に検査`,
      ),
    );
    if (array[i] === target) {
      frames.push(
        frame(array, { [i]: "settled" }, `値${target}を${i + 1}番目で発見`),
      );
      return frames;
    }
  }
  frames.push(frame(array, {}, `値${target}は見つかりませんでした`));
  return frames;
}

/** 補間探索。値の分布から「次に見るべき位置」を線形補間で推定する(数値が一様分布に近いほど高速)。 */
export function interpolationSearchSteps(): SearchFrame[] {
  const array = SEARCH_ARRAY;
  const target = SEARCH_TARGET;
  const frames: SearchFrame[] = [
    frame(array, {}, `初期状態(検索対象: ${target})`),
  ];
  let low = 0;
  let high = array.length - 1;

  while (low <= high && target >= array[low] && target <= array[high]) {
    if (array[high] === array[low]) {
      if (array[low] === target) {
        frames.push(
          frame(
            array,
            { [low]: "settled" },
            `値${target}を${low + 1}番目で発見`,
          ),
        );
        return frames;
      }
      break;
    }
    const pos =
      low +
      Math.floor(
        ((target - array[low]) * (high - low)) / (array[high] - array[low]),
      );
    const clampedPos = Math.max(low, Math.min(high, pos));
    frames.push(
      frame(
        array,
        { [clampedPos]: "pivot" },
        `値の分布から推定した位置${clampedPos + 1}番目(値${array[clampedPos]})を検査`,
      ),
    );

    if (array[clampedPos] === target) {
      frames.push(
        frame(
          array,
          { [clampedPos]: "settled" },
          `値${target}を${clampedPos + 1}番目で発見`,
        ),
      );
      return frames;
    } else if (array[clampedPos] < target) {
      low = clampedPos + 1;
    } else {
      high = clampedPos - 1;
    }
  }
  frames.push(frame(array, {}, `値${target}は見つかりませんでした`));
  return frames;
}

/** 指数探索。範囲を2倍ずつ広げて対象を含む範囲を特定してから、その範囲内を二分探索する。 */
export function exponentialSearchSteps(): SearchFrame[] {
  const array = SEARCH_ARRAY;
  const target = SEARCH_TARGET;
  const n = array.length;
  const frames: SearchFrame[] = [
    frame(array, {}, `初期状態(検索対象: ${target})`),
  ];

  if (array[0] === target) {
    frames.push(frame(array, { 0: "settled" }, `値${target}を1番目で発見`));
    return frames;
  }

  let bound = 1;
  while (bound < n && array[bound] <= target) {
    frames.push(
      frame(
        array,
        { [bound]: "comparing" },
        `範囲を2倍に拡大しながら${bound + 1}番目(値${array[bound]})を検査`,
      ),
    );
    bound *= 2;
  }

  let low = Math.floor(bound / 2);
  let high = Math.min(bound, n - 1);
  frames.push(
    frame(
      array,
      { [low]: "pivot", [high]: "pivot" },
      `対象を含む範囲[${low + 1}, ${high + 1}]を特定、二分探索に切り替え`,
    ),
  );

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    frames.push(
      frame(
        array,
        { [mid]: "pivot" },
        `二分探索: ${mid + 1}番目(値${array[mid]})を検査`,
      ),
    );
    if (array[mid] === target) {
      frames.push(
        frame(array, { [mid]: "settled" }, `値${target}を${mid + 1}番目で発見`),
      );
      return frames;
    } else if (array[mid] < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  frames.push(frame(array, {}, `値${target}は見つかりませんでした`));
  return frames;
}

/**
 * ギャロッピング探索。指数探索と同一の手法(範囲を1,2,4,8...と倍々に広げて対象を跨ぐ区間を特定し、
 * その区間だけ二分探索する)だが、「馬が大股で駆けていく」という名前の由来を意識した説明にしている。
 */
export function gallopingSearchSteps(): SearchFrame[] {
  const array = SEARCH_ARRAY;
  const target = SEARCH_TARGET;
  const n = array.length;
  const frames: SearchFrame[] = [
    frame(array, {}, `初期状態(検索対象: ${target})`),
  ];

  if (array[0] === target) {
    frames.push(frame(array, { 0: "settled" }, `値${target}を1番目で発見`));
    return frames;
  }

  let bound = 1;
  while (bound < n && array[bound] <= target) {
    frames.push(
      frame(
        array,
        { [bound]: "comparing" },
        `ギャロップ: 範囲を2倍(${bound + 1}番目、値${array[bound]})に拡大しながら跨ぐ区間を探す`,
      ),
    );
    bound *= 2;
  }

  let low = Math.floor(bound / 2);
  let high = Math.min(bound, n - 1);
  frames.push(
    frame(
      array,
      { [low]: "pivot", [high]: "pivot" },
      `対象を跨ぐ区間[${low + 1}, ${high + 1}]を特定、二分探索に切り替え`,
    ),
  );

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    frames.push(
      frame(
        array,
        { [mid]: "pivot" },
        `二分探索: ${mid + 1}番目(値${array[mid]})を検査`,
      ),
    );
    if (array[mid] === target) {
      frames.push(
        frame(array, { [mid]: "settled" }, `値${target}を${mid + 1}番目で発見`),
      );
      return frames;
    } else if (array[mid] < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  frames.push(frame(array, {}, `値${target}は見つかりませんでした`));
  return frames;
}

/** フィボナッチ探索。二分探索と似ているが、除算ではなくフィボナッチ数の加減算だけで分割位置を求める。 */
export function fibonacciSearchSteps(): SearchFrame[] {
  const array = SEARCH_ARRAY;
  const target = SEARCH_TARGET;
  const n = array.length;
  const frames: SearchFrame[] = [
    frame(array, {}, `初期状態(検索対象: ${target})`),
  ];

  let fibM2 = 0;
  let fibM1 = 1;
  let fibM = fibM2 + fibM1;
  while (fibM < n) {
    fibM2 = fibM1;
    fibM1 = fibM;
    fibM = fibM2 + fibM1;
  }

  let offset = -1;
  while (fibM > 1) {
    const i = Math.min(offset + fibM2, n - 1);
    frames.push(
      frame(
        array,
        { [i]: "pivot" },
        `フィボナッチ数を使って位置${i + 1}番目(値${array[i]})を検査`,
      ),
    );

    if (array[i] < target) {
      fibM = fibM1;
      fibM1 = fibM2;
      fibM2 = fibM - fibM1;
      offset = i;
    } else if (array[i] > target) {
      fibM = fibM2;
      fibM1 = fibM1 - fibM2;
      fibM2 = fibM - fibM1;
    } else {
      frames.push(
        frame(array, { [i]: "settled" }, `値${target}を${i + 1}番目で発見`),
      );
      return frames;
    }
  }
  if (fibM1 && offset + 1 < n && array[offset + 1] === target) {
    frames.push(
      frame(
        array,
        { [offset + 1]: "settled" },
        `値${target}を${offset + 2}番目で発見`,
      ),
    );
    return frames;
  }
  frames.push(frame(array, {}, `値${target}は見つかりませんでした`));
  return frames;
}

/** カダンのアルゴリズム用の配列(正負が混在する値)。最大部分配列の和は6([4,-1,2,1]の区間)。 */
export const KADANE_ARRAY = [-2, 1, -3, 4, -1, 2, 1, -5, 4];

/**
 * カダンのアルゴリズム(最大部分配列問題)のステップ列を生成する。
 * 「直前までの部分和が負なら捨てて今の要素から新しく始める、そうでなければ足し続ける」
 * という局所的な判断だけを繰り返すのに、結果的に全体最適な答えに到達する
 * ——貪欲法とDPの境界にあるとされる所以を、都度更新される最大値の推移で確認できる。
 */
export function kadaneSteps(): SearchFrame[] {
  const array = KADANE_ARRAY;
  const frames: SearchFrame[] = [
    frame(array, {}, "初期状態。カダンのアルゴリズムで最大部分配列の和を求める"),
  ];

  let currentSum = array[0];
  let maxSum = array[0];
  let currentStart = 0;
  let bestStart = 0;
  let bestEnd = 0;
  frames.push(
    frame(
      array,
      { 0: "comparing" },
      `1番目(値${array[0]})から開始。現在の部分和=${currentSum}、最大値=${maxSum}`,
    ),
  );

  for (let i = 1; i < array.length; i++) {
    if (currentSum < 0) {
      currentSum = array[i];
      currentStart = i;
      frames.push(
        frame(
          array,
          { [i]: "comparing" },
          `直前までの部分和が負なので破棄し、${i + 1}番目(値${array[i]})から新しく部分配列を開始`,
        ),
      );
    } else {
      currentSum += array[i];
      frames.push(
        frame(
          array,
          { [i]: "comparing" },
          `${i + 1}番目(値${array[i]})を部分配列に追加。現在の部分和=${currentSum}`,
        ),
      );
    }

    if (currentSum > maxSum) {
      maxSum = currentSum;
      bestStart = currentStart;
      bestEnd = i;
      const highlight: Partial<Record<number, StateColorKey>> = {};
      for (let k = bestStart; k <= bestEnd; k++) highlight[k] = "pivot";
      frames.push(
        frame(array, highlight, `新しい最大値を更新: ${maxSum}(区間[${bestStart}, ${bestEnd}])`),
      );
    }
  }

  const finalHighlight: Partial<Record<number, StateColorKey>> = {};
  for (let k = bestStart; k <= bestEnd; k++) finalHighlight[k] = "settled";
  frames.push(
    frame(array, finalHighlight, `計算完了。最大部分配列の和は${maxSum}(区間[${bestStart}, ${bestEnd}])`),
  );
  return frames;
}

/** 平方分割の区間クエリ対象。半開区間[left, right)の合計を求める(SEARCH_ARRAYを再利用)。 */
export const SQRT_DECOMPOSITION_QUERY_LEFT = 3;
export const SQRT_DECOMPOSITION_QUERY_RIGHT = 17;

/**
 * 平方分割(Sqrt Decomposition)のステップ列を生成する。配列をブロックサイズ√nでブロック分割し、
 * 各ブロックの合計をあらかじめ計算しておく。区間クエリでは、区間の両端が属するブロックだけを
 * 1要素ずつ愚直に処理し、区間に完全に含まれる中間のブロックは事前計算した集約値をO(1)で
 * まとめて使うことで、O(n)の全走査を避けてO(√n)で答えを求める過程を可視化する。
 */
export function sqrtDecompositionSteps(): SearchFrame[] {
  const array = SEARCH_ARRAY;
  const n = array.length;
  const blockSize = Math.max(1, Math.ceil(Math.sqrt(n)));
  const numBlocks = Math.ceil(n / blockSize);
  const blockSum: number[] = new Array(numBlocks).fill(0);
  for (let i = 0; i < n; i++) blockSum[Math.floor(i / blockSize)] += array[i];

  const frames: SearchFrame[] = [
    frame(
      array,
      {},
      `平方分割を開始。配列(長さ${n})をブロックサイズ√n≈${blockSize}で${numBlocks}個のブロックに分割する`,
    ),
  ];

  for (let b = 0; b < numBlocks; b++) {
    const start = b * blockSize;
    const end = Math.min(n, start + blockSize) - 1;
    const highlight: Partial<Record<number, StateColorKey>> = {};
    for (let i = start; i <= end; i++) highlight[i] = "pivot";
    frames.push(
      frame(array, highlight, `ブロック${b}[${start}, ${end}]の合計をあらかじめ計算: ${blockSum[b]}`),
    );
  }

  const left = SQRT_DECOMPOSITION_QUERY_LEFT;
  const right = SQRT_DECOMPOSITION_QUERY_RIGHT;
  frames.push(frame(array, {}, `区間クエリ[${left}, ${right})の合計を求める`));

  const blockLeft = Math.floor(left / blockSize);
  const blockRight = Math.floor((right - 1) / blockSize);
  let sum = 0;

  if (blockLeft === blockRight) {
    const highlight: Partial<Record<number, StateColorKey>> = {};
    for (let i = left; i < right; i++) {
      sum += array[i];
      highlight[i] = "comparing";
    }
    frames.push(frame(array, highlight, `左右が同じブロック内 → 該当区間だけ愚直に加算: 合計=${sum}`));
  } else {
    const endOfFirstBlock = (blockLeft + 1) * blockSize;
    const leftHighlight: Partial<Record<number, StateColorKey>> = {};
    for (let i = left; i < endOfFirstBlock; i++) {
      sum += array[i];
      leftHighlight[i] = "comparing";
    }
    frames.push(
      frame(
        array,
        leftHighlight,
        `左端のブロック${blockLeft}の途中から: 位置[${left}, ${endOfFirstBlock})を1要素ずつ加算(累計=${sum})`,
      ),
    );

    for (let b = blockLeft + 1; b < blockRight; b++) {
      const start = b * blockSize;
      const end = Math.min(n, start + blockSize) - 1;
      sum += blockSum[b];
      const highlight: Partial<Record<number, StateColorKey>> = {};
      for (let i = start; i <= end; i++) highlight[i] = "settled";
      frames.push(
        frame(
          array,
          highlight,
          `ブロック${b}[${start}, ${end}]は区間に完全に含まれる → 事前計算した集約値${blockSum[b]}をO(1)で加算(累計=${sum})`,
        ),
      );
    }

    const startOfLastBlock = blockRight * blockSize;
    const rightHighlight: Partial<Record<number, StateColorKey>> = {};
    for (let i = startOfLastBlock; i < right; i++) {
      sum += array[i];
      rightHighlight[i] = "comparing";
    }
    frames.push(
      frame(
        array,
        rightHighlight,
        `右端のブロック${blockRight}の途中まで: 位置[${startOfLastBlock}, ${right})を1要素ずつ加算(累計=${sum})`,
      ),
    );
  }

  const finalHighlight: Partial<Record<number, StateColorKey>> = {};
  for (let i = left; i < right; i++) finalHighlight[i] = "settled";
  frames.push(frame(array, finalHighlight, `計算完了。区間[${left}, ${right})の合計 = ${sum}(O(√n)で計算)`));

  return frames;
}

/**
 * 尺取り法(Two Pointers / Sliding Window)のステップ列を生成する。右端rを1つずつ伸ばしながら
 * 区間の和を更新し、和がk以下になるまで左端lを1つずつ縮める。l・rはどちらも後戻りしないため
 * 全体でO(n)になる。最長区間(和がk以下)を記録する。
 */
export function twoPointersSlidingWindowSteps(): SearchFrame[] {
  const array = TWO_POINTERS_ARRAY;
  const k = TWO_POINTERS_K;
  const frames: SearchFrame[] = [frame(array, {}, `初期状態(和が${k}以下になる最長区間を尺取り法で探す)`)];

  let l = 0;
  let total = 0;
  let bestLen = 0;
  let bestL = 0;
  let bestR = -1;

  for (let r = 0; r < array.length; r++) {
    total += array[r];
    const hl: Partial<Record<number, StateColorKey>> = {};
    for (let i = l; i <= r; i++) hl[i] = i === r ? "comparing" : "pivot";
    frames.push(frame(array, hl, `右端rを${r + 1}番目(値${array[r]})へ拡張。区間[${l + 1},${r + 1}]の和=${total}`));

    while (total > k) {
      const hl2: Partial<Record<number, StateColorKey>> = { [l]: "comparing" };
      for (let i = l + 1; i <= r; i++) hl2[i] = "pivot";
      total -= array[l];
      frames.push(frame(array, hl2, `和が${k}を超えたため左端l(値${array[l]})を1つ縮める。新しい和=${total}`));
      l++;
    }

    if (r - l + 1 > bestLen) {
      bestLen = r - l + 1;
      bestL = l;
      bestR = r;
    }
  }

  const finalHl: Partial<Record<number, StateColorKey>> = {};
  for (let i = bestL; i <= bestR; i++) finalHl[i] = "settled";
  frames.push(frame(array, finalHl, `最長区間は[${bestL + 1},${bestR + 1}](長さ${bestLen})、和は${k}以下`));
  return frames;
}

/**
 * ボイヤー・ムーアの多数決アルゴリズム(Boyer-Moore Majority Vote)のステップ列を生成する。
 * 「候補」と「相殺カウンタ」の2変数だけを保持しながら配列を1回線形走査し、カウンタが0なら
 * 新しい候補を採用、一致すればカウンタを増やし、不一致なら減らす。走査後、候補の実際の
 * 出現回数を数える検証パスまで含めてO(n)時間・O(1)空間で多数派要素を求める。
 */
export function boyerMooreMajorityVoteSteps(): SearchFrame[] {
  const array = BOYER_MOORE_MAJORITY_ARRAY;
  const frames: SearchFrame[] = [frame(array, {}, "初期状態(候補=なし、相殺カウンタ=0)")];

  let candidate: number | null = null;
  let count = 0;
  for (let i = 0; i < array.length; i++) {
    const x = array[i];
    if (count === 0) {
      candidate = x;
      count = 1;
      frames.push(frame(array, { [i]: "pivot" }, `カウンタ=0のため、値${x}を新しい候補に採用(カウンタ=1)`));
    } else if (x === candidate) {
      count++;
      frames.push(frame(array, { [i]: "settled" }, `値${x}は候補${candidate}と一致 → カウンタ+1(カウンタ=${count})`));
    } else {
      count--;
      frames.push(frame(array, { [i]: "swapping" }, `値${x}は候補${candidate}と不一致 → カウンタ-1(カウンタ=${count})`));
    }
  }

  const verifyCount = array.filter((v) => v === candidate).length;
  const hl: Partial<Record<number, StateColorKey>> = {};
  array.forEach((v, i) => {
    if (v === candidate) hl[i] = "settled";
  });
  const majorityThreshold = Math.floor(array.length / 2) + 1;
  const isMajority = verifyCount >= majorityThreshold;
  frames.push(
    frame(
      array,
      hl,
      `検証パス: 候補${candidate}の実際の出現回数は${verifyCount}回(配列長${array.length}の過半数=${majorityThreshold}以上か) → ${
        isMajority ? `多数派要素として確定` : "多数派要素は存在しない"
      }`,
    ),
  );
  return frames;
}

/** 画素値のヒストグラム(階調0〜7)。背景の山(低階調)と前景の山(高階調)の2つの山を持つ。 */
export const OTSU_HISTOGRAM = [2, 5, 3, 1, 1, 3, 6, 2];

/**
 * 大津の二値化のステップ列を生成する。輝度ヒストグラムを配列に見立てて1回だけ走査しながら、
 * 各候補閾値tについて「t以下(背景)」「tより大きい(前景)」の2クラスに分けたときの
 * クラス間分散(2クラスの画素数で重み付けした平均輝度差の2乗)を計算する。走査中は
 * 現在の候補閾値と、これまでで最良だった閾値の両方をハイライトし、クラス間分散が
 * 最大になる閾値を最終的な二値化の閾値として採用する。
 */
export function otsuThresholdingSteps(): SearchFrame[] {
  const hist = OTSU_HISTOGRAM;
  const levels = hist.length;
  const total = hist.reduce((a, b) => a + b, 0);
  let sumTotal = 0;
  for (let i = 0; i < levels; i++) sumTotal += i * hist[i];

  const frames: SearchFrame[] = [
    frame(hist, {}, `画素値のヒストグラム(階調0〜${levels - 1}、総画素数${total})から、大津の二値化で最適な閾値を探索する`),
  ];

  let sumBg = 0;
  let weightBg = 0;
  let bestVariance = -1;
  let bestThreshold = 0;

  for (let t = 0; t < levels; t++) {
    weightBg += hist[t];
    if (weightBg === 0) {
      frames.push(frame(hist, { [t]: "comparing" }, `階調${t}: 背景側(0〜${t})の画素数がまだ0なのでスキップ`));
      continue;
    }
    const weightFg = total - weightBg;
    if (weightFg === 0) {
      frames.push(frame(hist, { [t]: "comparing" }, `階調${t}: 前景側(${t}より大きい階調)の画素数が0になったため探索を打ち切り`));
      break;
    }
    sumBg += t * hist[t];
    const meanBg = sumBg / weightBg;
    const meanFg = (sumTotal - sumBg) / weightFg;
    const betweenVariance = weightBg * weightFg * (meanBg - meanFg) ** 2;

    const highlight: Partial<Record<number, StateColorKey>> = { [t]: "comparing" };
    if (betweenVariance > bestVariance) {
      bestVariance = betweenVariance;
      bestThreshold = t;
      highlight[t] = "pivot";
      frames.push(
        frame(
          hist,
          highlight,
          `階調${t}を閾値候補とした場合のクラス間分散=${betweenVariance.toFixed(1)}(過去最高) → 最良閾値をこの階調に更新`,
        ),
      );
    } else {
      highlight[bestThreshold] = "pivot";
      frames.push(
        frame(
          hist,
          highlight,
          `階調${t}を閾値候補とした場合のクラス間分散=${betweenVariance.toFixed(1)}(これまでの最良${bestVariance.toFixed(1)}を超えない)`,
        ),
      );
    }
  }

  frames.push(
    frame(
      hist,
      { [bestThreshold]: "settled" },
      `計算完了。クラス間分散が最大(${bestVariance.toFixed(1)})になる閾値は${bestThreshold}。この階調以下を背景、より大きい階調を前景として二値化する`,
    ),
  );

  return frames;
}

export const SEARCH_VISUALIZERS: Record<string, () => SearchFrame[]> = {
  "linear-search": linearSearchSteps,
  "binary-search": binarySearchSteps,
  "galloping-search": gallopingSearchSteps,
  "jump-search": jumpSearchSteps,
  "interpolation-search": interpolationSearchSteps,
  "exponential-search": exponentialSearchSteps,
  "fibonacci-search": fibonacciSearchSteps,
  kadane: kadaneSteps,
  "sqrt-decomposition": sqrtDecompositionSteps,
  "two-pointers-sliding-window": twoPointersSlidingWindowSteps,
  "boyer-moore-majority-vote": boyerMooreMajorityVoteSteps,
  "otsu-thresholding": otsuThresholdingSteps,
};

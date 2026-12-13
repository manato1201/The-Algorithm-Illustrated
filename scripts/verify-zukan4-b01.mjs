// zukan4 b01バッチ(20件)の検証。可視化コードを信頼せず、このファイルで独立に書いた
// 参照計算・総当たり・既知の正解値・不変条件と、最終フレームや説明文中の数値を突き合わせる。
// 入力定数だけは担当ファイルから import して共有する(計算は共有しない)。

import * as B from "../src/lib/zukan4-b01-visualizers.ts";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sorted = (a) => [...a].sort((x, y) => x - y);
const isPermutation = (a, b) => same(sorted(a), sorted(b));

export function runZukan4B01Checks({ check, section, checkWellFormed }) {
  section("zukan4-b01(20件): 構造・決定性");
  const reg = B.ZUKAN4_B01_VISUALIZERS;
  const ids = Object.keys(reg);
  check("zukan4-b01: 登録が20件", ids.length === 20, `got ${ids.length}`);
  for (const id of ids) {
    const frames = reg[id]();
    checkWellFormed(id, frames);
    check(
      `${id}: フレーム数が5〜120で、2回生成して一致(決定性)`,
      frames.length >= 5 && frames.length <= 120 && same(frames, reg[id]()),
      `frames=${frames.length}`,
    );
    const len = frames[0].array.length;
    const colors = new Set(["idle", "comparing", "swapping", "pivot", "settled"]);
    check(
      `${id}: 全フレームで配列長が一定・非負有限・highlightが範囲内`,
      frames.every(
        (f) =>
          f.array.length === len &&
          f.array.every((v) => Number.isFinite(v) && v >= 0) &&
          Object.entries(f.highlight).every(
            ([i, c]) => Number(i) >= 0 && Number(i) < len && colors.has(c),
          ) &&
          typeof f.description === "string" &&
          f.description.length > 0,
      ),
    );
  }
  const last = (id) => reg[id]().at(-1);

  section("zukan4-b01: ソート系(最終配列が昇順かつ入力の並べ替え)");
  for (const [id, input] of [
    ["strand-sort", B.STRAND_SORT_INPUT],
    ["stooge-sort", B.STOOGE_SORT_INPUT],
    ["pdqsort", B.PDQSORT_INPUT],
    ["dual-pivot-quicksort", B.DUAL_PIVOT_INPUT],
    ["american-flag-sort", B.AMERICAN_FLAG_INPUT],
    ["msd-radix-sort", B.MSD_RADIX_INPUT],
    ["sample-sort", B.SAMPLE_SORT_INPUT],
    ["dutch-national-flag-partition", B.DUTCH_FLAG_INPUT],
  ]) {
    const f = last(id);
    check(
      `${id}: 最終配列が昇順で入力の並べ替え`,
      same(f.array, sorted(input)) && isPermutation(f.array, input),
      `got=[${f.array}]`,
    );
  }
  {
    // ビーズソート: 格子展開(段ごとに n セル+区切り)。落下済みの段は右詰め、
    // 未落下の段は入力の列のまま。最終格子の列ごとの珠数が整列済み入力と一致する。
    const input = B.BEAD_SORT_INPUT;
    const n = input.length;
    const max = Math.max(...input);
    const frames = reg["bead-sort"]();
    const expectedGrid = (packedUpTo) => {
      const arr = [];
      for (let level = 1; level <= max; level++) {
        if (level > 1) arr.push(0);
        const count = input.filter((v) => v >= level).length;
        for (let col = 0; col < n; col++) {
          const has =
            level <= packedUpTo ? col >= n - count : input[col] >= level;
          arr.push(has ? 1 : 0.12);
        }
      }
      return arr;
    };
    const columnCounts = Array(n).fill(0);
    last("bead-sort").array.forEach((v, i) => {
      if (v === 1) columnCounts[i % (n + 1)]++;
    });
    check(
      "bead-sort: 格子が段ごとの独立計算と一致し、列ごとの珠数が昇順で総数が保存",
      frames.length === max + 2 &&
        frames.every((f, i) =>
          same(f.array, expectedGrid(Math.min(i, max))),
        ) &&
        same(columnCounts, sorted(input)) &&
        columnCounts.reduce((a, b) => a + b, 0) ===
          input.reduce((a, b) => a + b, 0),
    );
  }
  {
    // ストゥージ: 比較回数が漸化式どおり(説明文の数値と照合)
    const countCalls = (n) => (n <= 2 ? 1 : 1 + 3 * countCalls(n - Math.floor(n / 3)));
    const m = last("stooge-sort").description.match(/比較(\d+)回/);
    check(
      "stooge-sort: 比較回数が漸化式 T(n)=1+3T(n-floor(n/3)) と一致",
      m !== null && Number(m[1]) === countCalls(B.STOOGE_SORT_INPUT.length),
      `expected=${countCalls(B.STOOGE_SORT_INPUT.length)} desc=${last("stooge-sort").description.slice(0, 60)}`,
    );
  }
  {
    // サンプルソート: 分割値が標本の分位点と一致し、バケツ境界で値の範囲が分離
    const input = B.SAMPLE_SORT_INPUT;
    const step = Math.max(1, Math.floor(input.length / (B.SAMPLE_SORT_BUCKETS * 2)));
    const sample = input.filter((_, i) => i % step === 0).sort((x, y) => x - y);
    const splitters = [1, 2, 3].map(
      (b) => sample[Math.floor((b * sample.length) / B.SAMPLE_SORT_BUCKETS)],
    );
    const frames = reg["sample-sort"]();
    check(
      "sample-sort: 説明文の分割値が標本の分位点と一致",
      frames[1].description.includes(`分割値 ${splitters.join("・")}`),
      `splitters=${splitters}`,
    );
    // バケツ振り分け直後(3番目のフレーム)で、各バケツの値が分割値の範囲内
    const buckets = Array.from({ length: B.SAMPLE_SORT_BUCKETS }, () => []);
    for (const v of input) {
      let b = 0;
      while (b < splitters.length && v > splitters[b]) b++;
      buckets[b].push(v);
    }
    check(
      "sample-sort: 振り分け直後の配列が独立計算のバケツ連結と一致",
      same(frames[2].array, buckets.flat()),
    );
  }

  section("zukan4-b01: 配列典型(総当たり・独立計算との照合)");
  {
    // 雨水: 各マスの水深を定義どおり左右最大値から直接計算
    const h = B.TRAPPING_RAIN_INPUT;
    const water = h.map((v, i) => {
      const l = Math.max(...h.slice(0, i + 1));
      const r = Math.max(...h.slice(i));
      return Math.min(l, r) - v;
    });
    const total = water.reduce((a, b) => a + b, 0);
    const f = last("trapping-rain-water");
    check(
      "trapping-rain-water: 合計と水深列が定義どおりの直接計算と一致",
      f.description.includes(`合計 ${total}`) &&
        same(
          f.array,
          h.map((v, i) => v + water[i]),
        ),
      `total=${total}`,
    );
  }
  {
    // 最大長方形: 全区間の総当たり
    const h = B.LARGEST_RECTANGLE_INPUT;
    let best = 0;
    for (let i = 0; i < h.length; i++) {
      let mn = Infinity;
      for (let j = i; j < h.length; j++) {
        mn = Math.min(mn, h[j]);
        best = Math.max(best, mn * (j - i + 1));
      }
    }
    check(
      "largest-rectangle-in-histogram: 最大面積が全区間の総当たりと一致",
      last("largest-rectangle-in-histogram").description.includes(`最大面積は ${best}`),
      `best=${best}`,
    );
  }
  {
    // 次に大きい要素: 右側を線形走査する素朴な計算
    const a = B.NEXT_GREATER_INPUT;
    const expected = a.map((v, i) => {
      for (let j = i + 1; j < a.length; j++) if (a[j] > v) return a[j];
      return -1;
    });
    const f = last("next-greater-element");
    check(
      "next-greater-element: 答えが素朴な右走査と一致(-1は棒で0)",
      f.description.includes(`答えは ${expected.join("・")}`) &&
        same(
          f.array,
          expected.map((v) => (v === -1 ? 0 : v)),
        ),
      `expected=${expected}`,
    );
  }
  {
    // 窓最大値: 窓ごとに直接最大を取る
    const a = B.SLIDING_WINDOW_MAX_INPUT;
    const k = B.SLIDING_WINDOW_MAX_K;
    const expected = [];
    for (let i = 0; i + k <= a.length; i++) expected.push(Math.max(...a.slice(i, i + k)));
    check(
      "sliding-window-maximum: 窓最大値列が直接計算と一致",
      last("sliding-window-maximum").description.includes(
        `最大値は順に ${expected.join("・")}`,
      ),
      `expected=${expected}`,
    );
  }
  {
    // 和がK: 全区間の総当たり。棒は累積和
    const a = B.SUBARRAY_SUM_INPUT;
    let count = 0;
    for (let i = 0; i < a.length; i++) {
      let s = 0;
      for (let j = i; j < a.length; j++) {
        s += a[j];
        if (s === B.SUBARRAY_SUM_K) count++;
      }
    }
    const prefix = [0];
    for (const v of a) prefix.push(prefix[prefix.length - 1] + v);
    const f = last("subarray-sum-equals-k");
    check(
      "subarray-sum-equals-k: 個数が全区間の総当たりと一致し、棒が累積和",
      f.description.includes(`部分配列は ${count} 個`) && same(f.array, prefix),
      `count=${count}`,
    );
  }
  {
    // 自分以外の積: 定義どおり各位置で直接掛ける
    const a = B.PRODUCT_EXCEPT_SELF_INPUT;
    const expected = a.map((_, i) => a.reduce((p, v, j) => (j === i ? p : p * v), 1));
    // 棒は対数尺度 1+log2(値) なので、2^(高さ-1) に戻して照合する
    const decoded = last("product-of-array-except-self").array.map(
      (h) => 2 ** (h - 1),
    );
    check(
      "product-of-array-except-self: 対数尺度の棒を戻した答えが定義どおりの直接計算と一致",
      decoded.every((v, i) => Math.abs(v - expected[i]) < 1e-9),
      `expected=${expected} decoded=${decoded}`,
    );
  }
  {
    // 区間マージ: 重なるペアを総当たりで繰り返し融合する(隣接[1,7]と[8,12]は融合しない)
    const intervals = B.MERGE_INTERVALS_INPUT;
    const maxEnd = Math.max(...intervals.map(([, e]) => e));
    let merged = intervals.map(([s, e]) => [s, e]);
    let changed = true;
    while (changed) {
      changed = false;
      outer: for (let i = 0; i < merged.length; i++) {
        for (let j = i + 1; j < merged.length; j++) {
          const [s1, e1] = merged[i];
          const [s2, e2] = merged[j];
          if (s1 <= e2 && s2 <= e1) {
            merged[i] = [Math.min(s1, s2), Math.max(e1, e2)];
            merged.splice(j, 1);
            changed = true;
            break outer;
          }
        }
      }
    }
    merged.sort((a, b) => a[0] - b[0]);
    // 最終フレームのレーン展開を独立に組み立てる: 区間レーン(開始位置順)+併合結果レーン、
    // 各レーンは位置0..maxEndのセル(覆う=1、覆わない=0.12)、レーン間に区切り0。
    const size = maxEnd + 1;
    const lanes = intervals.length + 1;
    const expected = Array(lanes * (size + 1) - 1).fill(0.12);
    for (let lane = 0; lane < lanes - 1; lane++) expected[lane * (size + 1) + size] = 0;
    const sortedIv = [...intervals].sort((x, y) => x[0] - y[0]);
    sortedIv.forEach(([s, e], lane) => {
      for (let x = s; x <= e; x++) expected[lane * (size + 1) + x] = 1;
    });
    for (const [s, e] of merged) {
      for (let x = s; x <= e; x++) expected[(lanes - 1) * (size + 1) + x] = 1;
    }
    const f = last("merge-intervals");
    check(
      "merge-intervals: マージ結果とレーン表示が直接計算と一致",
      f.description.includes(
        `マージ後は ${merged.map(([s, e]) => `[${s},${e}]`).join(" ")}`,
      ) && same(f.array, expected),
      `merged=${JSON.stringify(merged)}`,
    );
  }

  section("zukan4-b01: ストリーム・統計・準乱数");
  {
    // Welford: 定義どおり平均と母分散を直接計算
    const data = B.WELFORD_INPUT;
    const mean = data.reduce((a, b) => a + b, 0) / data.length;
    const variance = data.reduce((a, b) => a + (b - mean) ** 2, 0) / data.length;
    const desc = last("welford-online-variance").description;
    const m = desc.match(/平均 ([0-9.]+)、母分散 ([0-9.]+)/);
    check(
      "welford-online-variance: 平均と母分散が定義どおりの直接計算と一致",
      m !== null &&
        Math.abs(Number(m[1]) - mean) < 0.001 &&
        Math.abs(Number(m[2]) - variance) < 0.001,
      `mean=${mean} var=${variance}`,
    );
  }
  {
    // 中央値: 各時点で並べ替えて中央を取る素朴な計算
    const stream = B.MEDIAN_STREAM_INPUT;
    const expected = stream.map((_, i) => {
      const s = sorted(stream.slice(0, i + 1));
      const mid = Math.floor(s.length / 2);
      return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
    });
    check(
      "median-of-stream-two-heaps: 中央値の推移が素朴な再ソートと一致",
      last("median-of-stream-two-heaps").description.includes(
        `中央値の推移は ${expected.join("・")}`,
      ),
      `expected=${expected}`,
    );
  }
  {
    // 重み付きリザーバ: LCGとキーを独立に書き直し、上位k個を求める
    let s = B.WEIGHTED_RESERVOIR_SEED >>> 0;
    const keys = B.WEIGHTED_RESERVOIR_WEIGHTS.map((w) => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return Math.pow(s / 4294967296, 1 / w);
    });
    const chosen = keys
      .map((key, i) => [key, i])
      .sort((a, b) => b[0] - a[0])
      .slice(0, B.WEIGHTED_RESERVOIR_K)
      .map(([, i]) => i)
      .sort((a, b) => a - b);
    const f = last("weighted-reservoir-sampling");
    const settledIdx = Object.entries(f.highlight)
      .filter(([, c]) => c === "settled")
      .map(([i]) => Number(i))
      .sort((a, b) => a - b);
    check(
      "weighted-reservoir-sampling: 選択位置が独立なキー再計算の上位k個と一致",
      f.description.includes(`選ばれたのは位置 ${chosen.join("・")}`) &&
        same(settledIdx, chosen),
      `chosen=${chosen}`,
    );
  }
  {
    // ハルトン列: 既知の先頭値(x:底2, y:底3)と、棒=x座標×100の照合
    const radicalInverse = (index, base) => {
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
    const xs = Array.from({ length: B.HALTON_COUNT }, (_, i) =>
      radicalInverse(i + 1, B.HALTON_BASE_X),
    );
    const f = last("halton-sequence");
    check(
      "halton-sequence: 棒がx座標×100と一致し、先頭点が既知の(0.5, 1/3)",
      same(
        f.array,
        xs.map((x) => Math.round(x * 100)),
      ) &&
        Math.abs(xs[0] - 0.5) < 1e-12 &&
        Math.abs(radicalInverse(1, B.HALTON_BASE_Y) - 1 / 3) < 1e-12 &&
        xs.every((x) => x >= 0 && x < 1),
    );
    // 象限の点数が独立計算と一致(均一性の確認)
    const quadrants = [0, 0, 0, 0];
    for (let i = 1; i <= B.HALTON_COUNT; i++) {
      const x = radicalInverse(i, B.HALTON_BASE_X);
      const y = radicalInverse(i, B.HALTON_BASE_Y);
      quadrants[(y >= 0.5 ? 2 : 0) + (x >= 0.5 ? 1 : 0)]++;
    }
    check(
      "halton-sequence: 象限ごとの点数が独立計算と一致し、偏りが小さい",
      f.description.includes(`各象限の点数は ${quadrants.join("・")} 個`) &&
        Math.max(...quadrants) - Math.min(...quadrants) <= 2,
      `quadrants=${quadrants}`,
    );
  }
}

// 単体実行用ランナー: node scripts/verify-zukan4-b01.mjs
if (import.meta.url === `file://${process.argv[1]}`) {
  let pass = 0;
  let fail = 0;
  const check = (name, condition, detail) => {
    if (condition) {
      pass++;
    } else {
      fail++;
      console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`);
    }
  };
  const section = (title) => console.log(`\n=== ${title} ===`);
  const checkWellFormed = (name, frames) => {
    const ok =
      Array.isArray(frames) &&
      frames.length > 0 &&
      typeof frames[frames.length - 1]?.description === "string" &&
      frames[frames.length - 1].description.length > 0;
    check(`${name}: 構造が正常(クラッシュせず、フレーム列が生成される)`, ok);
  };
  runZukan4B01Checks({ check, section, checkWellFormed });
  console.log(`\nzukan4-b01 verify: ${pass} passed, ${fail} failed`);
  if (fail > 0) process.exitCode = 1;
}

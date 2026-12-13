// zukan4バッチb03(dp型・20件)の独立照合。可視化コードの計算を信頼せず、
// 総当たり・既知の正解・不変条件と突き合わせる。
import {
  ZUKAN4_B03_VISUALIZERS,
  ZUKAN4_B03_TABLE_META,
  BOUNDED_ITEMS, BOUNDED_CAPACITY,
  COIN_II_COINS, COIN_II_AMOUNT,
  INTEGER_BREAK_N,
  PERFECT_SQUARES_N,
  DECODE_S,
  MIN_PATH_GRID,
  TRIANGLE,
  DUNGEON_GRID,
  WILDCARD_S, WILDCARD_P,
  REGEX_S, REGEX_P,
  INTERLEAVE_S1, INTERLEAVE_S2, INTERLEAVE_S3,
  DISTINCT_S, DISTINCT_T,
  ENVELOPES,
  JOB_STARTS, JOB_ENDS, JOB_PROFITS,
  PAINT_COSTS,
  ROB_NUMS,
  DELETE_EARN_NUMS,
  ARITH_NUMS,
  COUNT_BITS_N,
  UGLY_N,
} from "../src/lib/zukan4-b03-visualizers.ts";

const framesOf = (id) => ZUKAN4_B03_VISUALIZERS[id]();
const lastOf = (id) => {
  const f = framesOf(id);
  return f[f.length - 1];
};
const cell = (frame, r, c) => frame.table[r][c].value;
const lastCol = (frame) => frame.table[0].length - 1;

export function runZukan4B03Checks({ check, section, checkWellFormed }) {
  section("ZUKAN4-B03 (20件): 構造・meta整合・決定性");
  const ids = Object.keys(ZUKAN4_B03_VISUALIZERS);
  check("b03: 20件登録されている", ids.length === 20, `got=${ids.length}`);
  for (const id of ids) {
    const frames = framesOf(id);
    checkWellFormed(id, frames);
    const meta = ZUKAN4_B03_TABLE_META[id];
    const rows = frames[0].table.length;
    const cols = frames[0].table[0].length;
    const shapeOk = frames.every((f) => f.table.length === rows && f.table.every((r) => r.length === cols));
    check(
      `${id}: 全フレーム同形でmetaの行列数・chipsと一致`,
      shapeOk && meta && meta.rowHeaders.length === rows && meta.colHeaders.length === cols && meta.chips.length > 0,
      `table=${rows}x${cols} meta=${meta?.rowHeaders.length}x${meta?.colHeaders.length}`,
    );
    check(`${id}: フレーム数が5..120`, frames.length >= 5 && frames.length <= 120, `got=${frames.length}`);
    check(`${id}: 全descriptionが非空`, frames.every((f) => typeof f.description === "string" && f.description.length > 0));
    check(`${id}: 決定性(2回生成して一致)`, JSON.stringify(frames) === JSON.stringify(framesOf(id)));
  }

  section("ZUKAN4-B03: ナップサック・数え上げ系");
  {
    // 有界ナップサック: 個数の全組み合わせを総当たり
    let best = 0;
    const rec = (i, weight, value) => {
      if (weight > BOUNDED_CAPACITY) return;
      if (i === BOUNDED_ITEMS.length) { best = Math.max(best, value); return; }
      for (let t = 0; t <= BOUNDED_ITEMS[i].count; t++) {
        rec(i + 1, weight + t * BOUNDED_ITEMS[i].weight, value + t * BOUNDED_ITEMS[i].value);
      }
    };
    rec(0, 0, 0);
    const last = lastOf("bounded-knapsack");
    check("bounded-knapsack: 最終値が総当たり最適値と一致", cell(last, 3, BOUNDED_CAPACITY) === best, `brute=${best}`);
  }
  {
    // 硬貨交換II: 組み合わせを再帰で列挙
    let ways = 0;
    const rec = (coinIdx, rest) => {
      if (rest === 0) { ways++; return; }
      if (coinIdx === COIN_II_COINS.length) return;
      for (let t = 0; t * COIN_II_COINS[coinIdx] <= rest; t++) {
        rec(coinIdx + 1, rest - t * COIN_II_COINS[coinIdx]);
      }
    };
    rec(0, COIN_II_AMOUNT);
    const last = lastOf("coin-change-ii");
    check("coin-change-ii: 組み合わせ数が列挙と一致", cell(last, 3, COIN_II_AMOUNT) === ways, `brute=${ways}`);
  }
  {
    // 整数分割: 分割を再帰列挙して最大積、表示された分け方の和と積も確認
    let best = 0;
    const rec = (rest, parts, product) => {
      if (rest === 0) { if (parts >= 2) best = Math.max(best, product); return; }
      for (let x = 1; x <= rest; x++) rec(rest - x, parts + 1, product * x);
    };
    rec(INTEGER_BREAK_N, 0, 1);
    const last = lastOf("integer-break-dp");
    const split = String(cell(last, 1, INTEGER_BREAK_N)).split("+").map(Number);
    check("integer-break-dp: 最大積が分割列挙と一致し分け方の和・積も正しい",
      cell(last, 0, INTEGER_BREAK_N) === best &&
      split.reduce((a, b) => a + b, 0) === INTEGER_BREAK_N &&
      split.reduce((a, b) => a * b, 1) === best,
      `brute=${best} split=${split}`);
  }
  {
    // 平方数: 幅優先探索で最小個数
    const dist = new Array(PERFECT_SQUARES_N + 1).fill(-1);
    dist[0] = 0;
    const queue = [0];
    while (queue.length) {
      const cur = queue.shift();
      for (let s = 1; cur + s * s <= PERFECT_SQUARES_N; s++) {
        if (dist[cur + s * s] === -1) { dist[cur + s * s] = dist[cur] + 1; queue.push(cur + s * s); }
      }
    }
    const last = lastOf("perfect-squares-dp");
    check("perfect-squares-dp: 最小個数がBFSと一致", cell(last, 0, PERFECT_SQUARES_N) === dist[PERFECT_SQUARES_N],
      `bfs=${dist[PERFECT_SQUARES_N]}`);
  }
  {
    // デコード: 区切り方を再帰列挙
    let ways = 0;
    const rec = (pos) => {
      if (pos === DECODE_S.length) { ways++; return; }
      if (DECODE_S[pos] !== "0") rec(pos + 1);
      if (pos + 2 <= DECODE_S.length) {
        const two = Number(DECODE_S.slice(pos, pos + 2));
        if (two >= 10 && two <= 26) rec(pos + 2);
      }
    };
    rec(0);
    const last = lastOf("decode-ways-dp");
    check("decode-ways-dp: 読み方の数が列挙と一致", cell(last, 1, DECODE_S.length) === ways, `brute=${ways}`);
  }

  section("ZUKAN4-B03: 格子・経路系");
  {
    // 最小経路和: 全経路を深さ優先で列挙
    const m = MIN_PATH_GRID.length, n = MIN_PATH_GRID[0].length;
    let best = Infinity;
    const rec = (i, j, sum) => {
      sum += MIN_PATH_GRID[i][j];
      if (i === m - 1 && j === n - 1) { best = Math.min(best, sum); return; }
      if (i + 1 < m) rec(i + 1, j, sum);
      if (j + 1 < n) rec(i, j + 1, sum);
    };
    rec(0, 0, 0);
    const last = lastOf("minimum-path-sum-dp");
    check("minimum-path-sum-dp: 最小合計が全経路列挙と一致", cell(last, m - 1, n - 1) === best, `brute=${best}`);
  }
  {
    let best = Infinity;
    const rec = (i, j, sum) => {
      sum += TRIANGLE[i][j];
      if (i === TRIANGLE.length - 1) { best = Math.min(best, sum); return; }
      rec(i + 1, j, sum);
      rec(i + 1, j + 1, sum);
    };
    rec(0, 0, 0);
    const last = lastOf("triangle-minimum-path-dp");
    check("triangle-minimum-path-dp: 最小合計が全経路列挙と一致", cell(last, 0, 0) === best, `brute=${best}`);
  }
  {
    // ダンジョン: 初期体力を1から増やし、全経路シミュレーションで生存可能か判定
    const m = DUNGEON_GRID.length, n = DUNGEON_GRID[0].length;
    const survives = (hp0) => {
      let ok = false;
      const rec = (i, j, hp) => {
        hp += DUNGEON_GRID[i][j];
        if (hp < 1) return;
        if (i === m - 1 && j === n - 1) { ok = true; return; }
        if (i + 1 < m) rec(i + 1, j, hp);
        if (j + 1 < n) rec(i, j + 1, hp);
      };
      rec(0, 0, hp0);
      return ok;
    };
    let need = 1;
    while (!survives(need)) need++;
    const last = lastOf("dungeon-game-dp");
    check("dungeon-game-dp: 必要体力がシミュレーションの最小値と一致",
      cell(last, 0, 0) === need && !survives(need - 1), `brute=${need}`);
  }

  section("ZUKAN4-B03: 文字列DP系");
  {
    // ワイルドカード: 再帰マッチャで独立判定
    const match = (si, pi) => {
      if (pi === WILDCARD_P.length) return si === WILDCARD_S.length;
      if (WILDCARD_P[pi] === "*") {
        for (let k = si; k <= WILDCARD_S.length; k++) if (match(k, pi + 1)) return true;
        return false;
      }
      return si < WILDCARD_S.length &&
        (WILDCARD_P[pi] === "?" || WILDCARD_P[pi] === WILDCARD_S[si]) &&
        match(si + 1, pi + 1);
    };
    const last = lastOf("wildcard-matching-dp");
    check("wildcard-matching-dp: 判定が再帰マッチャと一致",
      (cell(last, WILDCARD_S.length, WILDCARD_P.length) === "○") === match(0, 0));
  }
  {
    const expected = new RegExp(`^(?:${REGEX_P})$`).test(REGEX_S);
    const last = lastOf("regular-expression-matching-dp");
    check("regular-expression-matching-dp: 判定がJS正規表現エンジンと一致",
      (cell(last, REGEX_S.length, REGEX_P.length) === "○") === expected);
  }
  {
    const rec = (i, j) => {
      if (i === INTERLEAVE_S1.length && j === INTERLEAVE_S2.length) return true;
      if (i < INTERLEAVE_S1.length && INTERLEAVE_S1[i] === INTERLEAVE_S3[i + j] && rec(i + 1, j)) return true;
      if (j < INTERLEAVE_S2.length && INTERLEAVE_S2[j] === INTERLEAVE_S3[i + j] && rec(i, j + 1)) return true;
      return false;
    };
    const last = lastOf("interleaving-string-dp");
    check("interleaving-string-dp: 判定が再帰探索と一致",
      (cell(last, INTERLEAVE_S1.length, INTERLEAVE_S2.length) === "○") === rec(0, 0));
  }
  {
    // 異なる部分列: sの位置の部分集合を列挙
    let ways = 0;
    const m = DISTINCT_S.length;
    for (let mask = 0; mask < 1 << m; mask++) {
      const sub = [...DISTINCT_S].filter((_, i) => (mask >> i) & 1).join("");
      if (sub === DISTINCT_T) ways++;
    }
    const last = lastOf("distinct-subsequences-dp");
    check("distinct-subsequences-dp: 方法の数が部分集合列挙と一致",
      cell(last, m, DISTINCT_T.length) === ways, `brute=${ways}`);
  }

  section("ZUKAN4-B03: 数列・選択系");
  {
    // 封筒: 部分集合が入れ子列に並ぶか総当たり
    let best = 0;
    const n = ENVELOPES.length;
    for (let mask = 0; mask < 1 << n; mask++) {
      const sub = ENVELOPES.filter((_, i) => (mask >> i) & 1)
        .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const ok = sub.every((e, i) => i === 0 || (sub[i - 1][0] < e[0] && sub[i - 1][1] < e[1]));
      if (ok) best = Math.max(best, sub.length);
    }
    const last = lastOf("russian-doll-envelopes-dp");
    check("russian-doll-envelopes-dp: 最大入れ子数が部分集合総当たりと一致",
      cell(last, 3, lastCol(last)) === best, `brute=${best}`);
  }
  {
    let best = 0;
    const n = JOB_STARTS.length;
    for (let mask = 0; mask < 1 << n; mask++) {
      const chosen = [...Array(n).keys()].filter((i) => (mask >> i) & 1);
      const ok = chosen.every((a) => chosen.every((b) =>
        a === b || JOB_ENDS[a] <= JOB_STARTS[b] || JOB_ENDS[b] <= JOB_STARTS[a]));
      if (ok) best = Math.max(best, chosen.reduce((s, i) => s + JOB_PROFITS[i], 0));
    }
    const last = lastOf("weighted-job-scheduling-dp");
    check("weighted-job-scheduling-dp: 最大利益が部分集合総当たりと一致",
      cell(last, 3, lastCol(last)) === best, `brute=${best}`);
  }
  {
    let best = Infinity;
    const houses = PAINT_COSTS.length;
    for (let code = 0; code < 3 ** houses; code++) {
      const colors = [];
      let x = code;
      for (let i = 0; i < houses; i++) { colors.push(x % 3); x = Math.floor(x / 3); }
      if (colors.some((c, i) => i > 0 && colors[i - 1] === c)) continue;
      best = Math.min(best, colors.reduce((s, c, i) => s + PAINT_COSTS[i][c], 0));
    }
    const last = lastOf("paint-house-dp");
    const shown = Math.min(...last.table.map((row) => row[lastCol(last)].value));
    check("paint-house-dp: 最小合計が全塗り方列挙と一致", shown === best, `brute=${best}`);
  }
  {
    let best = 0;
    const n = ROB_NUMS.length;
    for (let mask = 0; mask < 1 << n; mask++) {
      if ([...Array(n - 1).keys()].some((i) => ((mask >> i) & 1) && ((mask >> (i + 1)) & 1))) continue;
      best = Math.max(best, ROB_NUMS.reduce((s, v, i) => s + (((mask >> i) & 1) ? v : 0), 0));
    }
    const last = lastOf("house-robber-dp");
    check("house-robber-dp: 最大合計が部分集合総当たりと一致",
      cell(last, 2, lastCol(last)) === best, `brute=${best}`);
  }
  {
    // 要素の部分集合を列挙し、選んだ値同士が隣り合わないものだけ数える
    let best = 0;
    const n = DELETE_EARN_NUMS.length;
    for (let mask = 0; mask < 1 << n; mask++) {
      const chosen = DELETE_EARN_NUMS.filter((_, i) => (mask >> i) & 1);
      const ok = chosen.every((a) => chosen.every((b) => Math.abs(a - b) !== 1));
      if (ok) best = Math.max(best, chosen.reduce((s, v) => s + v, 0));
    }
    const last = lastOf("delete-and-earn-dp");
    check("delete-and-earn-dp: 最大得点が部分集合総当たりと一致",
      cell(last, 2, lastCol(last)) === best, `brute=${best}`);
  }
  {
    // 部分列を列挙して等差か判定
    let best = 0;
    const n = ARITH_NUMS.length;
    for (let mask = 0; mask < 1 << n; mask++) {
      const sub = ARITH_NUMS.filter((_, i) => (mask >> i) & 1);
      if (sub.length <= 2) { best = Math.max(best, sub.length); continue; }
      const d = sub[1] - sub[0];
      if (sub.every((v, i) => i === 0 || v - sub[i - 1] === d)) best = Math.max(best, sub.length);
    }
    const last = lastOf("longest-arithmetic-subsequence-dp");
    check("longest-arithmetic-subsequence-dp: 最大長が部分列列挙と一致",
      cell(last, 3, lastCol(last)) === best, `brute=${best}`);
  }
  {
    const expected = [...Array(COUNT_BITS_N + 1).keys()]
      .map((i) => [...i.toString(2)].filter((c) => c === "1").length);
    const last = lastOf("counting-bits-dp");
    const shown = last.table[1].map((c) => c.value);
    check("counting-bits-dp: 全値が二進表記の直接数え上げと一致",
      JSON.stringify(shown) === JSON.stringify(expected), `expected=${expected}`);
  }
  {
    // 醜い数: 整数を順に判定して列を作る
    const isUgly = (x) => {
      for (const p of [2, 3, 5]) while (x % p === 0) x /= p;
      return x === 1;
    };
    const expected = [];
    for (let x = 1; expected.length < UGLY_N; x++) if (isUgly(x)) expected.push(x);
    const last = lastOf("ugly-number-ii");
    const shown = last.table[0].map((c) => c.value);
    check("ugly-number-ii: 列全体が判定型の生成と一致",
      JSON.stringify(shown) === JSON.stringify(expected), `expected=${expected}`);
  }
}

// 単体実行用ランナー: node scripts/verify-zukan4-b03.mjs
if (process.argv[1] && process.argv[1].endsWith("verify-zukan4-b03.mjs")) {
  let passed = 0;
  let failed = 0;
  const check = (name, ok, detail = "") => {
    if (ok) {
      passed++;
    } else {
      failed++;
      console.log(`FAIL: ${name}${detail ? ` (${detail})` : ""}`);
    }
  };
  const section = (name) => console.log(`\n== ${name} ==`);
  const checkWellFormed = (name, frames) => {
    const ok = Array.isArray(frames) && frames.length > 0 &&
      typeof frames[frames.length - 1]?.description === "string" &&
      frames[frames.length - 1].description.length > 0;
    check(`${name}: 構造が正常`, ok);
  };
  runZukan4B03Checks({ check, section, checkWellFormed });
  console.log(`\n結果: 成功${passed}件 / 失敗${failed}件`);
  if (failed > 0) process.exit(1);
}

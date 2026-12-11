// field-2 バッチ(21 件)の独立照合。可視化コードの計算関数は import せず、
// 入力定数だけを共有して、参照計算・総当たり・不変条件をこのファイルで別に書く。
import {
  MORE_FIELD_2_VISUALIZERS,
  MORE_FIELD_2_META,
  MC_COLS, MC_ROWS, MC_LAYERS, MC_CENTER, MC_RADIUS,
  MAZE_COLS, MAZE_ROWS,
  MS_BLOB,
  NSTEP_STATES, NSTEP_N, NSTEP_ALPHA, NSTEP_GAMMA, NSTEP_EPISODES,
  OCT_POINTS,
  ORB_IMAGE, ORB_THRESHOLD, ORB_ARC,
  BAYER4, DITHER_LEVELS,
  ROOM_COUNT,
  SADDLE_MATRIX, SADDLE_TARGET,
  SCHELLING_THRESHOLD,
  SSAO_DEPTH, SSAO_KERNEL, SSAO_BIAS, SSAO_RANGE,
  SEAM_IMAGE,
  SHADOW_BOX, SHADOW_LIGHT, SHADOW_DROP,
  GRAMMAR_COLS, GRAMMAR_FLOORS,
  SIFT_IMAGE,
  TDL_STATES, TDL_ALPHA, TDL_GAMMA, TDL_LAMBDA, TDL_EPISODES,
  TM_IMAGE, TM_TEMPLATE, TM_TRUE_POS,
  VAT_VERTICES, VAT_FRAMES,
  WFC_TILES,
} from "../src/lib/more-field-2-visualizers.ts";

const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;
const last = (frames) => frames[frames.length - 1];

export function runMoreField2Checks({ check, section, checkWellFormed }) {
  section("more-field-2: 構造・決定性・メタ");
  const ids = Object.keys(MORE_FIELD_2_VISUALIZERS);
  check("field-2: 21 件ある", ids.length === 21, `got ${ids.length}`);
  check(
    "field-2: レジストリとメタの id が一致",
    JSON.stringify([...ids].sort()) === JSON.stringify(Object.keys(MORE_FIELD_2_META).sort()),
  );
  const framesOf = {};
  for (const id of ids) {
    const frames = MORE_FIELD_2_VISUALIZERS[id]();
    framesOf[id] = frames;
    checkWellFormed(id, frames);
    check(`${id}: フレーム数が 5〜120`, frames.length >= 5 && frames.length <= 120, `got ${frames.length}`);
    check(`${id}: 決定的(2回生成して同一)`, JSON.stringify(MORE_FIELD_2_VISUALIZERS[id]()) === JSON.stringify(frames));
    const rows = frames[0].values.length;
    const cols = frames[0].values[0].length;
    check(
      `${id}: values の形が全フレーム同じ`,
      frames.every((f) => f.values.length === rows && f.values.every((row) => row.length === cols)),
    );
    check(`${id}: 全フレームに readout がある`, frames.every((f) => f.readout.length > 0));
    const meta = MORE_FIELD_2_META[id];
    check(
      `${id}: 値が meta.range の範囲内(null を除く)`,
      frames.every((f) =>
        f.values.flat().every((v) => v === null || (v >= meta.range.min - 1e-9 && v <= meta.range.max + 1e-9)),
      ),
    );
  }

  section("more-field-2: 個別の独立照合");

  // marching-cubes: 球の SDF を別に計算し、断面値と交差セル数を照合
  {
    const frames = framesOf["marching-cubes"];
    const sdf = (x, y, z) => Math.hypot(x - MC_CENTER[0], y - MC_CENTER[1], z - MC_CENTER[2]) - MC_RADIUS;
    let sliceOk = true;
    for (let r = 0; r < MC_ROWS; r++)
      for (let c = 0; c < MC_COLS; c++) if (!near(frames[0].values[r][c], sdf(c, r, 0))) sliceOk = false;
    check("marching-cubes: z=0 断面の値が球の符号付き距離と一致", sliceOk);
    let active = 0;
    for (let z = 0; z < MC_LAYERS - 1; z++)
      for (let r = 0; r < MC_ROWS - 1; r++)
        for (let c = 0; c < MC_COLS - 1; c++) {
          const signs = [];
          for (const dz of [0, 1]) for (const dy of [0, 1]) for (const dx of [0, 1]) signs.push(sdf(c + dx, r + dy, z - 1 + dz) < 0);
          if (signs.some(Boolean) && !signs.every(Boolean)) active++;
        }
    check(
      "marching-cubes: 等値面が通るセル数が独立計算と一致(readout)",
      last(frames).readout.some((line) => line.value.startsWith(`${active} /`)),
      `expected active=${active}`,
    );
  }

  // maze: 訪問順が 0..N-1 の順列で、残った内壁 = 全内壁 − (N−1)
  {
    const frames = framesOf["maze-generation"];
    const order = last(frames).values.flat();
    const sorted = [...order].sort((a, b) => a - b);
    check(
      "maze-generation: 訪問順が 0..N-1 の順列(全マスちょうど1回)",
      sorted.every((v, i) => v === i),
    );
    const totalInternal = (MAZE_COLS - 1) * MAZE_ROWS + MAZE_COLS * (MAZE_ROWS - 1);
    check(
      "maze-generation: 残った内壁 = 全内壁 − (マス数−1)(全域木)",
      last(frames).lines.length === totalInternal - (MAZE_COLS * MAZE_ROWS - 1),
      `walls=${last(frames).lines.length}`,
    );
  }

  // mean-shift: 最終中心が真のピークに近く、初期より近い
  {
    const frames = framesOf["mean-shift-tracking"];
    const settled = last(frames).points.find((p) => p.state === "settled");
    check(
      "mean-shift-tracking: 収束点が真のピークから 0.05 以内",
      settled && Math.hypot(settled.x - MS_BLOB[0], settled.y - MS_BLOB[1]) < 0.05,
    );
  }

  // n-step TD: 参照実装を別に回して最終行と照合
  {
    const v = new Array(NSTEP_STATES).fill(0);
    for (let ep = 0; ep < NSTEP_EPISODES; ep++) {
      for (let t = 0; t < NSTEP_STATES - 1; t++) {
        const upto = Math.min(t + NSTEP_N, NSTEP_STATES - 1);
        let g = 0;
        for (let k = t; k < upto; k++) g += Math.pow(NSTEP_GAMMA, k - t) * (k === NSTEP_STATES - 2 ? 1 : 0);
        if (upto < NSTEP_STATES - 1) g += Math.pow(NSTEP_GAMMA, NSTEP_N) * v[upto];
        v[t] += NSTEP_ALPHA * (g - v[t]);
      }
      v[NSTEP_STATES - 1] = 1;
    }
    const finalRow = last(framesOf["n-step-td-learning"]).values[NSTEP_EPISODES - 1];
    check(
      "n-step-td-learning: 最終 V が独立実装と一致",
      finalRow.every((x, s) => near(x, v[s], 1e-12)),
      `got ${finalRow[0]} expected ${v[0]}`,
    );
    check(
      "n-step-td-learning: V が真値 γ^(9-s) に初期(0)より近い",
      Math.abs(finalRow[0] - Math.pow(NSTEP_GAMMA, 9)) < Math.pow(NSTEP_GAMMA, 9),
    );
  }

  // octree: 点の総数が保存され、検索で見つかった点が範囲内
  {
    const frames = framesOf["octree"];
    const total = frames[0].values.flat().reduce((a, b) => a + b, 0);
    check("octree: 列ごとの点数の合計 = 点の総数", total === OCT_POINTS && frames[0].points.length === OCT_POINTS);
    const found = last(frames).points.filter((p) => p.state === "settled");
    check(
      "octree: 検索結果の点がすべて検索範囲内",
      found.length > 0 && found.every((p) => p.x >= 8 && p.x < 11 && p.y >= 5 && p.y < 8),
    );
  }

  // ORB: FAST を別に実装してコーナー集合と照合
  {
    const circle = [[0,-3],[1,-3],[2,-2],[3,-1],[3,0],[3,1],[2,2],[1,3],[0,3],[-1,3],[-2,2],[-3,1],[-3,0],[-3,-1],[-2,-2],[-1,-3]];
    const expected = new Set();
    for (let r = 3; r < ORB_IMAGE.length - 3; r++)
      for (let c = 3; c < ORB_IMAGE[0].length - 3; c++) {
        const center = ORB_IMAGE[r][c];
        const signs = circle.map(([dx, dy]) => {
          const v = ORB_IMAGE[r + dy][c + dx];
          return v > center + ORB_THRESHOLD ? 1 : v < center - ORB_THRESHOLD ? -1 : 0;
        });
        const longest = (target) => {
          let best = 0, run = 0;
          for (let i = 0; i < 32; i++) { run = signs[i % 16] === target ? run + 1 : 0; best = Math.max(best, Math.min(run, 16)); }
          return best;
        };
        if (longest(1) >= ORB_ARC || longest(-1) >= ORB_ARC) expected.add(`${r},${c}`);
      }
    const got = new Set(last(framesOf["orb-feature-descriptor"]).outlines.filter((o) => o.state === "settled").map((o) => `${o.r},${o.c}`));
    check(
      "orb-feature-descriptor: コーナー集合が独立 FAST 実装と一致",
      got.size === expected.size && [...expected].every((k) => got.has(k)),
      `got ${got.size} expected ${expected.size}`,
    );
  }

  // ordered dithering: 最終値が階調集合に属し、平均が元に近い
  {
    const frames = framesOf["ordered-dithering"];
    const levels = new Set([0, 1 / 3, 2 / 3, 1]);
    const finalVals = last(frames).values.flat();
    check(
      "ordered-dithering: 最終値がすべて4階調のいずれか",
      finalVals.every((v) => [...levels].some((l) => near(v, l, 1e-12))),
    );
    const meanOf = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
    check(
      "ordered-dithering: 平均の明るさが元と 0.03 以内",
      Math.abs(meanOf(finalVals) - meanOf(frames[0].values.flat())) < 0.03,
    );
    // ベイヤー行列が 0..15 の順列
    check(
      "ordered-dithering: ベイヤー行列が 0..15 の順列",
      [...BAYER4.flat()].sort((a, b) => a - b).every((v, i) => v === i) && DITHER_LEVELS === 4,
    );
  }

  // room-and-corridor: 床がすべて連結で、部屋数が目標どおり
  {
    const frames = framesOf["room-and-corridor-generation"];
    const map = last(frames).values;
    const floors = [];
    map.forEach((row, r) => row.forEach((v, c) => { if (v === 1) floors.push([r, c]); }));
    const seen = new Set([floors[0].join(",")]);
    const queue = [floors[0]];
    while (queue.length) {
      const [r, c] = queue.pop();
      for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        const nr = r + dr, nc = c + dc;
        if (map[nr]?.[nc] === 1 && !seen.has(`${nr},${nc}`)) { seen.add(`${nr},${nc}`); queue.push([nr, nc]); }
      }
    }
    check("room-and-corridor-generation: 全ての床が連結", seen.size === floors.length, `${seen.size}/${floors.length}`);
    check(
      "room-and-corridor-generation: 部屋の中心が目標数だけある",
      last(frames).points.length === ROOM_COUNT,
      `got ${last(frames).points.length}`,
    );
  }

  // saddleback: 行列が両方向昇順で、発見位置の値が目的値、比較回数が上限内
  {
    const frames = framesOf["saddleback-search"];
    let sorted = true;
    SADDLE_MATRIX.forEach((row, r) => row.forEach((v, c) => {
      if (c > 0 && row[c - 1] > v) sorted = false;
      if (r > 0 && SADDLE_MATRIX[r - 1][c] > v) sorted = false;
    }));
    const found = last(frames).outlines.find((o) => o.state === "settled");
    check("saddleback-search: 行列が行・列とも昇順", sorted);
    check(
      "saddleback-search: 発見位置の値が目的値で、フレーム数が上限内",
      found && SADDLE_MATRIX[found.r][found.c] === SADDLE_TARGET &&
        frames.length - 1 <= SADDLE_MATRIX.length + SADDLE_MATRIX[0].length - 1,
    );
  }

  // schelling: 人数が保存され、同種割合が上がり、最終的に不満が閾値条件を満たす
  {
    const frames = framesOf["schelling-segregation-model"];
    const countOf = (board) => [-1, 0, 1].map((t) => board.flat().filter((v) => v === t).length);
    check(
      "schelling-segregation-model: A/B/空きの数が保存される",
      JSON.stringify(countOf(frames[0].values)) === JSON.stringify(countOf(last(frames).values)),
    );
    const avgSame = (board) => {
      let sum = 0, agents = 0;
      board.forEach((row, r) => row.forEach((v, c) => {
        if (v === 0) return;
        let same = 0, diff = 0;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          const nv = board[r + dr]?.[c + dc];
          if (nv === v) same++; else if (nv !== undefined && nv !== 0) diff++;
        }
        sum += same + diff === 0 ? 1 : same / (same + diff);
        agents++;
      }));
      return sum / agents;
    };
    check(
      "schelling-segregation-model: 同種割合の平均が初期より上がる",
      avgSame(last(frames).values) > avgSame(frames[0].values) + 0.1,
      `${avgSame(frames[0].values)} -> ${avgSame(last(frames).values)} (閾値 ${SCHELLING_THRESHOLD})`,
    );
  }

  // SSAO: 参照計算で全画素の AO を再計算して照合
  {
    const rows = SSAO_DEPTH.length, cols = SSAO_DEPTH[0].length;
    const clampI = (x, hi) => Math.min(hi, Math.max(0, x));
    let ok = true;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const own = SSAO_DEPTH[r][c];
        let occluded = 0, counted = 0;
        for (const [dx, dy] of SSAO_KERNEL) {
          const d = SSAO_DEPTH[clampI(r + dy, rows - 1)][clampI(c + dx, cols - 1)];
          if (Math.abs(own - d) > SSAO_RANGE) continue;
          counted++;
          if (d < own - SSAO_BIAS) occluded++;
        }
        const expected = counted === 0 ? 1 : 1 - occluded / counted;
        if (!near(last(framesOf["screen-space-ambient-occlusion"]).values[r][c], expected, 1e-12)) ok = false;
      }
    check("screen-space-ambient-occlusion: 全画素の AO が独立計算と一致", ok);
  }

  // seam carving: エネルギーと DP を別に回し、シームが最小累積と一致・隣接条件を満たす
  {
    const frames = framesOf["seam-carving"];
    const rows = SEAM_IMAGE.length, cols = SEAM_IMAGE[0].length;
    const energy = SEAM_IMAGE.map((row, r) => row.map((_, c) =>
      Math.abs(SEAM_IMAGE[r][Math.min(cols - 1, c + 1)] - SEAM_IMAGE[r][Math.max(0, c - 1)]) +
      Math.abs(SEAM_IMAGE[Math.min(rows - 1, r + 1)][c] - SEAM_IMAGE[Math.max(0, r - 1)][c])));
    const cum = energy.map((row) => [...row]);
    for (let r = 1; r < rows; r++)
      for (let c = 0; c < cols; c++)
        cum[r][c] = energy[r][c] + Math.min(...[c - 1, c, c + 1].filter((p) => p >= 0 && p < cols).map((p) => cum[r - 1][p]));
    const seamFrame = frames[frames.length - 2];
    const seam = seamFrame.outlines.filter((o) => o.state === "pivot").sort((a, b) => a.r - b.r);
    const seamTotal = seam.reduce((a, s) => a + energy[s.r][s.c], 0);
    check(
      "seam-carving: シームのエネルギー合計 = 最下行の最小累積エネルギー",
      near(seamTotal, Math.min(...cum[rows - 1]), 1e-9),
      `${seamTotal} vs ${Math.min(...cum[rows - 1])}`,
    );
    check(
      "seam-carving: シームは各行1画素で隣接行の列差が1以下",
      seam.length === rows && seam.every((s, i) => i === 0 || Math.abs(s.c - seam[i - 1].c) <= 1),
    );
    check(
      "seam-carving: 除去後の画像がシーム画素を抜いたものと一致し、右端列は空き列(0)",
      last(frames).values.every((row, r) => {
        const expected = SEAM_IMAGE[r].filter((_, i) => i !== seam[r].c);
        return row[cols - 1] === 0 && expected.every((v, c) => near(row[c], v, 1e-12));
      }),
    );
  }

  // shadow mapping: レイ判定を別に書いて影マップと照合
  {
    const frames = framesOf["shadow-mapping"];
    const rows = last(frames).values.length, cols = last(frames).values[0].length;
    let ok = true, shadowCount = 0;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const inBox = c >= SHADOW_BOX.x0 && c < SHADOW_BOX.x1 && r >= SHADOW_BOX.y0 && r < SHADOW_BOX.y1;
        let occluded = false;
        if (!inBox) {
          for (let t = 0.25; t < 30; t += 0.25) {
            const x = c + 0.5 - SHADOW_LIGHT[0] * t;
            const y = r + 0.5 - SHADOW_LIGHT[1] * t;
            if (x < 0 || y < 0) break;
            if (x >= SHADOW_BOX.x0 && x < SHADOW_BOX.x1 && y >= SHADOW_BOX.y0 && y < SHADOW_BOX.y1 && SHADOW_DROP * t < SHADOW_BOX.height) { occluded = true; break; }
          }
        }
        if (occluded) shadowCount++;
        if (last(frames).values[r][c] !== (occluded ? 0 : 1)) ok = false;
      }
    check("shadow-mapping: 影マップが独立レイ判定と一致", ok && shadowCount > 0, `shadow=${shadowCount}`);
  }

  // shape grammar: パネル総数と内訳、ドアが1枚
  {
    const vals = last(framesOf["shape-grammar-procedural-architecture"]).values.flat();
    check(
      "shape-grammar-procedural-architecture: 全パネルが終端記号(壁/窓/ドア)でドア1枚",
      vals.length === GRAMMAR_COLS * GRAMMAR_FLOORS &&
        vals.every((v) => v === 1 || v === 2 || v === 3) &&
        vals.filter((v) => v === 3).length === 1,
    );
  }

  // SIFT: DoG フレームが2つのぼかしの差と一致し、極値が8近傍極値である
  {
    const frames = framesOf["sift"];
    const blurA = frames[1].values, blurB = frames[2].values, dog = frames[3].values;
    let ok = true;
    dog.forEach((row, r) => row.forEach((v, c) => { if (!near(v, blurA[r][c] - blurB[r][c], 1e-12)) ok = false; }));
    check("sift: DoG = ぼかし(σ小) − ぼかし(σ大)", ok);
    check(
      "sift: ぼかしで最大値が下がる(スケール空間)",
      Math.max(...blurB.flat()) < Math.max(...SIFT_IMAGE.flat()),
    );
    const extrema = frames[4].outlines.filter((o) => o.state === "comparing");
    const extremaOk = extrema.every(({ r, c }) => {
      const v = dog[r][c];
      let isMax = true, isMin = true;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        if (dog[r + dr][c + dc] >= v) isMax = false;
        if (dog[r + dr][c + dc] <= v) isMin = false;
      }
      return (isMax || isMin) && Math.abs(v) >= 0.02;
    });
    check("sift: 検出点がすべて DoG の8近傍極値", extrema.length > 0 && extremaOk);
  }

  // SH: 再構成 RMSE が次数とともに下がる(初期フレームを原画として比較)
  {
    const frames = framesOf["spherical-harmonics-lighting"];
    const original = frames[0].values;
    const rmse = (gridVals) => Math.sqrt(
      gridVals.flatMap((row, r) => row.map((v, c) => (v - original[r][c]) ** 2)).reduce((a, b) => a + b, 0) / original.flat().length,
    );
    const r0 = rmse(frames[1].values), r1 = rmse(frames[2].values), r2 = rmse(frames[3].values);
    check(
      "spherical-harmonics-lighting: RMSE が l=0 → l≤1 → l≤2 で単調に下がる",
      r0 > r1 && r1 > r2,
      `${r0} > ${r1} > ${r2}`,
    );
  }

  // TD(λ): 参照実装と最終 V を照合
  {
    const v = new Array(TDL_STATES).fill(0);
    for (let ep = 0; ep < TDL_EPISODES; ep++) {
      const e = new Array(TDL_STATES).fill(0);
      for (let t = 0; t < TDL_STATES - 1; t++) {
        e[t] += 1;
        const delta = (t === TDL_STATES - 2 ? 1 : 0) + TDL_GAMMA * v[t + 1] - v[t];
        for (let s = 0; s < TDL_STATES; s++) v[s] += TDL_ALPHA * delta * e[s];
        for (let s = 0; s < TDL_STATES; s++) e[s] *= TDL_GAMMA * TDL_LAMBDA;
      }
      v[TDL_STATES - 1] = 1;
    }
    const finalV = last(framesOf["td-lambda"]).values[0];
    check(
      "td-lambda: 最終 V が独立実装と一致",
      finalV.every((x, s) => near(x, v[s], 1e-12)),
      `got ${finalV[0]} expected ${v[0]}`,
    );
  }

  // template matching: SSD 総当たりの argmin が検出位置と一致
  {
    const th = TM_TEMPLATE.length, tw = TM_TEMPLATE[0].length;
    let best = { r: -1, c: -1, v: Infinity };
    for (let r = 0; r <= TM_IMAGE.length - th; r++)
      for (let c = 0; c <= TM_IMAGE[0].length - tw; c++) {
        let acc = 0;
        TM_TEMPLATE.forEach((row, dr) => row.forEach((v, dc) => { acc += (TM_IMAGE[r + dr][c + dc] - v) ** 2; }));
        if (acc < best.v) best = { r, c, v: acc };
      }
    check(
      "template-matching: SSD 最小位置が埋め込み位置と一致",
      best.r === TM_TRUE_POS.r && best.c === TM_TRUE_POS.c,
      `argmin=(${best.r},${best.c}) ssd=${best.v}`,
    );
  }

  // TAA: 参照(16サンプル平均)との RMSE が最初より最後で小さい
  {
    const frames = framesOf["temporal-anti-aliasing"];
    const rows = frames[0].values.length, cols = frames[0].values[0].length;
    const reference = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (_, c) => {
        let acc = 0;
        for (let i = 0; i < 16; i++) acc += c + 0.5 + ((i + 0.5) / 16 - 0.5) < 5 + r * 0.7 ? 0.15 : 0.9;
        return acc / 16;
      }));
    const rmse = (img) => Math.sqrt(
      img.flatMap((row, r) => row.map((v, c) => (v - reference[r][c]) ** 2)).reduce((a, b) => a + b, 0) / (rows * cols),
    );
    check(
      "temporal-anti-aliasing: RMSE が蓄積で下がる",
      rmse(last(frames).values) < rmse(frames[0].values),
      `${rmse(frames[0].values)} -> ${rmse(last(frames).values)}`,
    );
  }

  // VAT: テクスチャ値が波の式と一致し、補間 readout が2行平均と一致
  {
    const frames = framesOf["vertex-animation-texture"];
    const texture = last(frames).values;
    let ok = true;
    for (let f = 0; f < VAT_FRAMES; f++)
      for (let v = 0; v < VAT_VERTICES; v++) {
        const expected = 0.5 + 0.38 * Math.sin((f / VAT_FRAMES) * Math.PI * 2 + (v / VAT_VERTICES) * Math.PI * 2);
        if (!near(texture[f][v], expected, 1e-12)) ok = false;
      }
    check("vertex-animation-texture: 焼いた値が頂点アニメーションの式と一致", ok);
    const interpLine = last(frames).readout.find((line) => line.label.includes("頂点0"));
    check(
      "vertex-animation-texture: t=2.5 の補間値が2行の平均",
      interpLine && near(parseFloat(interpLine.value), (texture[2][0] + texture[3][0]) / 2, 0.001),
    );
  }

  // WFC: 全セル確定し、隣接ソケットがすべて一致
  {
    const frames = framesOf["wave-function-collapse"];
    const tags = last(frames).tags;
    const nameToTile = new Map(WFC_TILES.map((t, i) => [t.name, i]));
    let ok = tags.flat().every((t) => t !== null);
    const dirs = [[-1, 0, 0, 2], [0, 1, 1, 3], [1, 0, 2, 0], [0, -1, 3, 1]];
    tags.forEach((row, r) => row.forEach((name, c) => {
      const tile = WFC_TILES[nameToTile.get(name)];
      for (const [dr, dc, side, other] of dirs) {
        const nName = tags[r + dr]?.[c + dc];
        if (nName === undefined || nName === null) continue;
        if (tile.sockets[side] !== WFC_TILES[nameToTile.get(nName)].sockets[other]) ok = false;
      }
    }));
    check("wave-function-collapse: 全セル確定し隣接ソケットがすべて一致", ok);
    check(
      "wave-function-collapse: 最終候補数が全セル1",
      last(frames).values.flat().every((v) => v === 1),
    );
  }
}

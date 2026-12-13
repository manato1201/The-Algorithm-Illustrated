// zukan4 b08(field 型、格子・シミュレーション 20 件)の独立検証。
// 可視化コードの計算は信頼せず、入力定数・入力生成関数だけを共有して
// 参照計算・既知の正解・不変条件で照合する。
import * as M from "../src/lib/zukan4-b08-visualizers.ts";

const IDS = [
  "cyclic-cellular-automaton", "greenberg-hastings-model", "turmite",
  "diffusion-limited-aggregation", "eden-growth-model", "ballistic-deposition",
  "kuramoto-model", "logistic-map", "henon-map", "lorenz-system",
  "fitzhugh-nagumo-model", "reaction-diffusion-gray-scott",
  "heat-equation-finite-difference", "wave-equation-fdtd", "multigrid-method",
  "crank-nicolson-method", "verlet-integration", "barnes-hut-simulation",
  "lattice-boltzmann-method", "potts-model-monte-carlo",
];

const cache = {};
const framesOf = (id) => (cache[id] ??= M.ZUKAN4_B08_VISUALIZERS[id]());
const lastOf = (id) => framesOf(id).at(-1);
const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
const readoutNum = (frame, label) => {
  const line = frame.readout.find((r) => r.label === label);
  return line ? Number.parseFloat(line.value) : NaN;
};
// makeLcg と同じ列を独立に書く
function lcg(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
const DIRS4 = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const DIRS8 = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

export function runZukan4B08Checks({ check, section, checkWellFormed }) {
  section("zukan4-b08: 構造(20件)");
  check("zukan4-b08: 担当20idがすべて登録され、METAも揃う",
    IDS.length === 20 && IDS.every((id) => id in M.ZUKAN4_B08_VISUALIZERS && id in M.ZUKAN4_B08_META)
    && Object.keys(M.ZUKAN4_B08_VISUALIZERS).length === 20);
  for (const id of IDS) {
    const frames = framesOf(id);
    checkWellFormed(id, frames);
    const rows = frames[0].values.length;
    const cols = frames[0].values[0].length;
    const meta = M.ZUKAN4_B08_META[id];
    const again = M.ZUKAN4_B08_VISUALIZERS[id]();
    check(`${id}: フレーム数5〜120・values同形・値がrange内・説明に数値・決定性`,
      frames.length >= 5 && frames.length <= 120 &&
      frames.every((f) => f.values.length === rows && f.values.every((row) => row.length === cols)) &&
      frames.every((f) => f.values.flat().every((v) => v === null || (v >= meta.range.min - 1e-9 && v <= meta.range.max + 1e-9))) &&
      frames.every((f) => f.readout.length > 0 && /\d/.test(f.description)) &&
      JSON.stringify(again.at(-1).values) === JSON.stringify(frames.at(-1).values));
  }

  section("zukan4-b08: セルオートマトン・成長");
  {
    // 巡回CA: 初期配置を LCG から再現し、規則を独立に回して最終盤面と照合
    const rng = lcg(M.CYCLIC_SEED);
    let g = Array.from({ length: M.CYCLIC_ROWS }, () =>
      Array.from({ length: M.CYCLIC_COLS }, () => Math.floor(rng() * M.CYCLIC_STATES)));
    for (let gen = 0; gen < M.CYCLIC_GENERATIONS; gen++) {
      g = g.map((row, r) => row.map((s, c) => {
        const want = (s + 1) % M.CYCLIC_STATES;
        const hit = DIRS8.some(([dr, dc]) =>
          g[(r + dr + M.CYCLIC_ROWS) % M.CYCLIC_ROWS][(c + dc + M.CYCLIC_COLS) % M.CYCLIC_COLS] === want);
        return hit ? want : s;
      }));
    }
    const final = lastOf("cyclic-cellular-automaton").values;
    check("cyclic-cellular-automaton: 最終盤面が独立シミュレーションと一致",
      JSON.stringify(final) === JSON.stringify(g));
    check("cyclic-cellular-automaton: 全状態が残っている",
      new Set(final.flat()).size === M.CYCLIC_STATES);
  }
  {
    // Greenberg-Hastings: 独立シミュレーションと、興奮→不応→静止の遷移規則
    const rng = lcg(M.GH_SEED);
    let g = Array.from({ length: M.GH_ROWS }, () =>
      Array.from({ length: M.GH_COLS }, () => { const x = rng(); return x < 0.12 ? 1 : x < 0.3 ? 2 : 0; }));
    for (let step = 0; step < M.GH_STEPS; step++) {
      g = g.map((row, r) => row.map((s, c) => {
        if (s === 1) return 2;
        if (s === 2) return 0;
        return DIRS4.some(([dr, dc]) =>
          g[(r + dr + M.GH_ROWS) % M.GH_ROWS][(c + dc + M.GH_COLS) % M.GH_COLS] === 1) ? 1 : 0;
      }));
    }
    const frames = framesOf("greenberg-hastings-model");
    check("greenberg-hastings-model: 最終盤面が独立シミュレーションと一致",
      JSON.stringify(frames.at(-1).values) === JSON.stringify(g));
    check("greenberg-hastings-model: 状態は0/1/2のみで興奮が残る",
      frames.at(-1).values.flat().every((v) => v === 0 || v === 1 || v === 2)
      && readoutNum(frames.at(-1), "興奮") > 0);
  }
  {
    // ターマイト: 表示値はマスの色(0〜2)。独立シミュレーションで最終盤面・訪問数・最終位置を照合
    const frame = lastOf("turmite");
    const R = M.TURMITE_ROWS;
    const C = M.TURMITE_COLS;
    const state = Array.from({ length: R }, () => new Array(C).fill(0));
    const visits = Array.from({ length: R }, () => new Array(C).fill(0));
    let r = Math.floor(R / 2);
    let c = Math.floor(C / 2);
    let dir = 0;
    const cw = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    for (let s = 0; s < M.TURMITE_STEPS; s++) {
      const st = state[r][c];
      dir = (dir + (M.TURMITE_RULE[st] === "R" ? 1 : 3)) % 4;
      state[r][c] = (st + 1) % M.TURMITE_RULE.length;
      visits[r][c]++;
      r = (r + cw[dir][0] + R) % R;
      c = (c + cw[dir][1] + C) % C;
    }
    check("turmite: 最終盤面(マスの色)が独立シミュレーションと一致し全マスを訪問",
      JSON.stringify(frame.values) === JSON.stringify(state)
      && visits.flat().reduce((a, v) => a + v, 0) === M.TURMITE_STEPS
      && readoutNum(frame, "訪問済みマス") === visits.flat().filter((v) => v > 0).length
      && readoutNum(frame, "訪問済みマス") === R * C);
    check("turmite: 最終位置が独立シミュレーションと一致",
      frame.points[0].x === c + 0.5 && frame.points[0].y === r + 0.5);
  }
  {
    // DLA / イーデン: 個数、付着順の隣接性(先に付いた隣がいる)、連結性
    for (const [id, target] of [["diffusion-limited-aggregation", M.DLA_PARTICLES], ["eden-growth-model", M.EDEN_CELLS]]) {
      const g = lastOf(id).values;
      const rows = g.length;
      const cols = g[0].length;
      const occupied = g.flat().filter((v) => v > 0);
      const orders = new Set(occupied);
      let adjacencyOk = true;
      g.forEach((row, r) => row.forEach((v, c) => {
        if (v <= 1) return;
        const hasEarlier = DIRS4.some(([dr, dc]) => {
          const nr = id === "diffusion-limited-aggregation" ? (r + dr + rows) % rows : r + dr;
          const nc = id === "diffusion-limited-aggregation" ? (c + dc + cols) % cols : c + dc;
          return nr >= 0 && nr < rows && nc >= 0 && nc < cols && g[nr][nc] > 0 && g[nr][nc] < v;
        });
        if (!hasEarlier) adjacencyOk = false;
      }));
      check(`${id}: 占有数が目標と一致し付着順が1..Nの順列`,
        occupied.length === target && orders.size === target && Math.max(...occupied) === target);
      check(`${id}: 種以外の全マスに先に付いた隣がある(連結)`, adjacencyOk);
    }
  }
  {
    // 弾道堆積: 個数と支持条件(真下か左右に先に堆積した粒子)
    const g = lastOf("ballistic-deposition").values; // 表示は上が先頭行
    const rows = g.length;
    const cols = g[0].length;
    const at = (y, c) => g[rows - 1 - y][c]; // y=0が底
    let count = 0;
    let supportOk = true;
    for (let y = 0; y < rows; y++) {
      for (let c = 0; c < cols; c++) {
        const v = at(y, c);
        if (v === 0) continue;
        count++;
        if (y === 0) continue;
        const supported = (at(y - 1, c) > 0 && at(y - 1, c) < v)
          || (c > 0 && at(y, c - 1) > 0 && at(y, c - 1) < v)
          || (c < cols - 1 && at(y, c + 1) > 0 && at(y, c + 1) < v);
        if (!supported) supportOk = false;
      }
    }
    check("ballistic-deposition: 粒子数が目標と一致", count === M.BALLISTIC_PARTICLES);
    check("ballistic-deposition: 底以外の全粒子が下か側面で支えられている", supportOk);
  }

  section("zukan4-b08: 動力学系");
  {
    // 蔵本: 表示値は位相の区間番号(8区間)。区間中心の位相から秩序変数を再計算する
    const frames = framesOf("kuramoto-model");
    const orderOf = (g) => {
      let s = 0;
      let co = 0;
      g.flat().forEach((v) => {
        const a = ((v + 0.5) / M.KURAMOTO_SECTORS) * Math.PI * 2;
        s += Math.sin(a);
        co += Math.cos(a);
      });
      return Math.hypot(s, co) / g.flat().length;
    };
    const r0 = orderOf(frames[0].values);
    const r1 = orderOf(frames.at(-1).values);
    check("kuramoto-model: 区間番号から再計算した秩序変数がreadout(真の位相)に近い",
      near(readoutNum(frames.at(-1), "秩序変数 R"), r1, 0.03) // 区間幅π/4への量子化誤差ぶん
      && frames.every((f) => f.values.flat().every((v) => Number.isInteger(v) && v >= 0 && v < M.KURAMOTO_SECTORS)));
    check("kuramoto-model: 同期が進み R が0.9を超えた", r0 < 0.2 && r1 > 0.9);
  }
  {
    // ロジスティック: r=3.2 の2周期点を既知の式で、左端列は固定点に集中
    const disc = Math.sqrt((3.2 + 1) * (3.2 - 3));
    const pA = (3.2 + 1 - disc) / (2 * 3.2);
    const pB = (3.2 + 1 + disc) / (2 * 3.2);
    const frame = lastOf("logistic-map");
    const [lo, hi] = frame.readout.find((x) => x.label === "r=3.2 の2周期点").value.split("/").map(Number.parseFloat);
    check("logistic-map: r=3.2 の2周期点が解析解と一致", near(lo, pA, 1e-3) && near(hi, pB, 1e-3));
    const col0 = frame.values.map((row) => row[0]);
    const peakRow = col0.indexOf(Math.max(...col0));
    const xStar = 1 - 1 / M.LOGISTIC_R_MIN;
    const expectedRow = Math.min(M.LOGISTIC_ROWS - 1, Math.floor((1 - xStar) * M.LOGISTIC_ROWS));
    check("logistic-map: r=2.8 の列は固定点 x*=1-1/r の区間に集中", peakRow === expectedRow && col0[peakRow] > 0.9);
  }
  {
    // エノン: 独立反復で訪問密度を再計算
    const counts = Array.from({ length: M.HENON_ROWS }, () => new Array(M.HENON_COLS).fill(0));
    let x = 0;
    let y = 0;
    for (let i = 0; i < 500; i++) { const nx = 1 - M.HENON_A * x * x + y; y = M.HENON_B * x; x = nx; }
    for (let i = 0; i < M.HENON_ITERATES; i++) {
      const nx = 1 - M.HENON_A * x * x + y;
      y = M.HENON_B * x;
      x = nx;
      const c = Math.min(M.HENON_COLS - 1, Math.max(0, Math.floor(((x + 1.3) / 2.6) * M.HENON_COLS)));
      const r = Math.min(M.HENON_ROWS - 1, Math.max(0, Math.floor(((0.42 - y) / 0.84) * M.HENON_ROWS)));
      counts[r][c]++;
    }
    const final = lastOf("henon-map").values;
    const ok = final.every((row, r) => row.every((v, c) => near(v, Math.log1p(counts[r][c]), 1e-9)));
    check("henon-map: 訪問密度が独立反復と一致", ok);
    check("henon-map: 軌道が有界(|x|<1.5)", Math.abs(x) < 1.5 && Math.abs(y) < 0.5);
  }
  {
    // ローレンツ: 独立RK4で最終状態、両羽への訪問
    const deriv = ([x, y, z]) => [M.LORENZ_SIGMA * (y - x), x * (M.LORENZ_RHO - z) - y, x * y - M.LORENZ_BETA * z];
    let s = [1, 1, 1];
    const step = () => {
      const dt = M.LORENZ_DT;
      const k1 = deriv(s);
      const k2 = deriv(s.map((v, i) => v + (dt / 2) * k1[i]));
      const k3 = deriv(s.map((v, i) => v + (dt / 2) * k2[i]));
      const k4 = deriv(s.map((v, i) => v + dt * k3[i]));
      s = s.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    };
    for (let i = 0; i < 1000 + M.LORENZ_STEPS; i++) step();
    const frame = lastOf("lorenz-system");
    const [fx, fy, fz] = frame.readout.find((x) => x.label === "最終 x / y / z").value.split("/").map(Number.parseFloat);
    check("lorenz-system: 最終状態が独立RK4と一致",
      near(fx, s[0], 1e-3) && near(fy, s[1], 1e-3) && near(fz, s[2], 1e-3));
    const left = frame.values.flatMap((row) => row.slice(0, M.LORENZ_COLS / 2)).filter((v) => v > 0).length;
    const right = frame.values.flatMap((row) => row.slice(M.LORENZ_COLS / 2)).filter((v) => v > 0).length;
    check("lorenz-system: 両方の羽を訪問し切替が起きている",
      left > 30 && right > 30 && readoutNum(frame, "羽の切替回数") > 20);
  }
  {
    // FHN: 静止点がヌルクライン交点の近くで、軌道が大きく一巡した
    const frame = lastOf("fitzhugh-nagumo-model");
    const [u, v] = frame.readout.find((x) => x.label === "最終 u / v").value.split("/").map(Number.parseFloat);
    check("fitzhugh-nagumo-model: 最終点が両ヌルクラインの交点近く",
      Math.abs(v - (u - u ** 3 / 3)) < 0.05 && Math.abs(v - (u + M.FHN_A) / M.FHN_B) < 0.05);
    const frames = framesOf("fitzhugh-nagumo-model");
    const us = frames.map((f) => Number.parseFloat(f.readout[0].value.split("/")[0]));
    check("fitzhugh-nagumo-model: 刺激後に u が大きく跳ね上がった", Math.max(...us) > 1.2);
  }
  {
    // Gray-Scott: 独立シミュレーションで最終 V の活性マス数と最大値
    const R = M.GS_ROWS;
    const C = M.GS_COLS;
    let U = Array.from({ length: R }, () => new Array(C).fill(1));
    let V = Array.from({ length: R }, () => new Array(C).fill(0));
    for (const [sr, sc] of M.GS_SEEDS) {
      for (let r = sr - 2; r <= sr + 2; r++) for (let c = sc - 2; c <= sc + 2; c++) {
        U[(r + R) % R][(c + C) % C] = 0.5;
        V[(r + R) % R][(c + C) % C] = 0.25;
      }
    }
    const lap = (G, r, c) => {
      const up = G[(r - 1 + R) % R];
      const dn = G[(r + 1) % R];
      const l = (c - 1 + C) % C;
      const rr = (c + 1) % C;
      return 0.2 * (G[r][l] + G[r][rr] + up[c] + dn[c]) + 0.05 * (up[l] + up[rr] + dn[l] + dn[rr]) - G[r][c];
    };
    for (let step = 0; step < M.GS_STEPS; step++) {
      const Un = U.map((row) => [...row]);
      const Vn = V.map((row) => [...row]);
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        const uvv = U[r][c] * V[r][c] ** 2;
        Un[r][c] = U[r][c] + 0.16 * lap(U, r, c) - uvv + M.GS_F * (1 - U[r][c]);
        Vn[r][c] = V[r][c] + 0.08 * lap(V, r, c) + uvv - (M.GS_F + M.GS_K) * V[r][c];
      }
      U = Un;
      V = Vn;
    }
    const final = lastOf("reaction-diffusion-gray-scott").values;
    const ok = final.every((row, r) => row.every((v, c) => near(v, V[r][c], 1e-9)));
    check("reaction-diffusion-gray-scott: 最終 V 分布が独立シミュレーションと一致", ok);
    check("reaction-diffusion-gray-scott: 模様が広がり V は物理的範囲内",
      V.flat().filter((x) => x > 0.1).length > 200 && Math.max(...V.flat()) < 0.5 && Math.min(...V.flat()) >= -0.01);
  }

  section("zukan4-b08: PDE・数値解法");
  {
    // 熱方程式: 独立シミュレーション、最大値原理、対称性
    let u = M.heatInitial();
    for (let step = 0; step < M.HEAT_STEPS; step++) {
      u = u.map((row, r) => row.map((v, c) => {
        if (r === 0 || c === 0 || r === M.HEAT_ROWS - 1 || c === M.HEAT_COLS - 1) return 0;
        return v + M.HEAT_R * (u[r - 1][c] + u[r + 1][c] + u[r][c - 1] + u[r][c + 1] - 4 * v);
      }));
    }
    const frames = framesOf("heat-equation-finite-difference");
    const final = frames.at(-1).values;
    check("heat-equation-finite-difference: 最終表示(温度の平方根)が独立シミュレーションと一致",
      final.every((row, r) => row.every((v, c) => near(v, Math.sqrt(Math.max(0, u[r][c])), 1e-12))));
    const maxes = frames.map((f) => readoutNum(f, "最高温度"));
    check("heat-equation-finite-difference: 最高温度が単調に下がる(最大値原理)",
      maxes.every((v, i) => i === 0 || v <= maxes[i - 1] + 1e-9));
  }
  {
    // 波動: 独立シミュレーション、中央変位の符号反転、対称性
    let prev = M.waveInitial();
    let curr = M.waveInitial();
    for (let step = 0; step < M.WAVE_STEPS; step++) {
      const next = curr.map((row, r) => row.map((v, c) => {
        if (r === 0 || c === 0 || r === M.WAVE_ROWS - 1 || c === M.WAVE_COLS - 1) return 0;
        return 2 * v - prev[r][c] + M.WAVE_C ** 2 * (curr[r - 1][c] + curr[r + 1][c] + curr[r][c - 1] + curr[r][c + 1] - 4 * v);
      }));
      prev = curr;
      curr = next;
    }
    const frames = framesOf("wave-equation-fdtd");
    check("wave-equation-fdtd: 最終表示(変位の符号付き平方根)が独立シミュレーションと一致",
      frames.at(-1).values.every((row, r) => row.every((v, c) =>
        near(v, Math.sign(curr[r][c]) * Math.sqrt(Math.abs(curr[r][c])), 1e-12))));
    const centers = frames.map((f) => readoutNum(f, "中央の変位")).filter((v) => !Number.isNaN(v));
    check("wave-equation-fdtd: 中央が盛り上がりから凹みに転じた",
      centers[0] > 0.9 && Math.min(...centers) < 0);
  }
  {
    // マルチグリッド: 正解 sin(πx)sin(πy) との誤差、残差の減少
    const frames = framesOf("multigrid-method");
    const n = M.MG_DISPLAY_N; // 表示は17×17の1つおきの節点
    const h = 1 / (n - 1);
    let err = 0;
    frames.at(-1).values.forEach((row, r) => row.forEach((v, c) => {
      err = Math.max(err, Math.abs(v - Math.sin(Math.PI * c * h) * Math.sin(Math.PI * r * h)));
    }));
    check("multigrid-method: 最終解が正解に近い(離散化誤差の水準)", err < 0.01);
    const res = frames.map((f) => readoutNum(f, "残差ノルム"));
    check("multigrid-method: 残差ノルムがVサイクルごとに大きく減る",
      res.at(-1) < res[0] * 1e-4 && res[1] < res[0] * 0.2);
  }
  {
    // クランク–ニコルソン: 対称性、最高温度の単調減少、陽的差分との定性比較
    const frames = framesOf("crank-nicolson-method");
    const final = frames.at(-1).values;
    let sym = true;
    final.forEach((row, r) => row.forEach((v, c) => {
      if (!near(v, final[r][M.CN_COLS - 1 - c], 1e-9) || !near(v, final[M.CN_ROWS - 1 - r][c], 1e-9)) sym = false;
    }));
    check("crank-nicolson-method: 解が上下左右対称", sym);
    const maxes = frames.map((f) => readoutNum(f, "最高温度"));
    check("crank-nicolson-method: r=2 でも振動せず最高温度が単調減少",
      maxes.every((v, i) => i === 0 || v <= maxes[i - 1]) && final.flat().every((v) => v >= -1e-9));
  }
  {
    // ベルレ: エネルギー保存、粒子が格子内に収まる
    const frames = framesOf("verlet-integration");
    const drift = readoutNum(frames.at(-1), "エネルギーのずれ");
    const e0 = Math.abs(readoutNum(frames[0], "初期エネルギー"));
    check("verlet-integration: エネルギーのずれが初期値の0.1%未満", drift < e0 * 0.001);
    const pts = frames.at(-2).points.slice(1);
    check("verlet-integration: 全粒子が表示範囲内にいる",
      pts.length === M.VERLET_PARTICLES && pts.every((p) => p.x >= 0 && p.x <= M.VERLET_COLS && p.y >= 0 && p.y <= M.VERLET_ROWS));
  }
  {
    // Barnes-Hut: 直接計算の力を粒子配置から再計算、θと誤差・相互作用の単調性
    const particles = M.bhParticles();
    const target = M.BH_TARGET;
    let fx = 0;
    let fy = 0;
    for (const p of particles) {
      const dx = p.x - target.x;
      const dy = p.y - target.y;
      const r2 = dx * dx + dy * dy + 0.1;
      const s = 1 / (r2 * Math.sqrt(r2));
      fx += s * dx;
      fy += s * dy;
    }
    const frames = framesOf("barnes-hut-simulation");
    const [rfx, rfy] = frames[0].readout.find((x) => x.label === "直接計算の力 fx / fy").value.split("/").map(Number.parseFloat);
    check("barnes-hut-simulation: 直接計算の力が再計算と一致", near(rfx, fx, 1e-4) && near(rfy, fy, 1e-4));
    const thetaFrames = frames.slice(1, 1 + M.BH_THETAS.length);
    const errs = thetaFrames.map((f) => readoutNum(f, "相対誤差"));
    const inters = thetaFrames.map((f) => readoutNum(f, "相互作用の回数"));
    check("barnes-hut-simulation: θを小さくすると誤差が減り相互作用が増える",
      errs.every((v, i) => i === 0 || v < errs[i - 1]) && inters.every((v, i) => i === 0 || v > inters[i - 1]));
    check("barnes-hut-simulation: 最小θでも相互作用は直接計算の半分未満",
      inters.at(-1) < M.BH_PARTICLES / 2 && errs.at(-1) < 1);
  }
  {
    // 格子ボルツマン: 質量保存、後流の速度低下、固体は流速0
    const frames = framesOf("lattice-boltzmann-method");
    const masses = frames.map((f) => readoutNum(f, "全質量"));
    check("lattice-boltzmann-method: 全質量が保存される",
      masses.every((v) => near(v, masses[0], 1e-6)));
    const final = frames.at(-1);
    check("lattice-boltzmann-method: 後流が上流より遅く最大流速は音速以下",
      readoutNum(final, "後流の流速") < readoutNum(frames.at(-2), "上流の流速")
      && readoutNum(final, "最大流速") < 0.3);
    let solidOk = true;
    final.values.forEach((row, r) => row.forEach((v, c) => {
      if (M.lbmSolid(r, c) && v !== 0) solidOk = false;
    }));
    check("lattice-boltzmann-method: 固体セルの流速は0", solidOk);
  }
  {
    // Potts: 最終盤面からエネルギーを再計算、初期より低下
    const energyOf = (g) => {
      let e = 0;
      g.forEach((row, r) => row.forEach((v, c) => {
        if (v === g[r][(c + 1) % M.POTTS_COLS]) e--;
        if (v === g[(r + 1) % M.POTTS_ROWS][c]) e--;
      }));
      return e;
    };
    const frames = framesOf("potts-model-monte-carlo");
    check("potts-model-monte-carlo: エネルギーのreadoutが最終盤面からの再計算と一致",
      readoutNum(frames.at(-1), "エネルギー") === energyOf(frames.at(-1).values));
    check("potts-model-monte-carlo: エネルギーが初期より大きく下がった",
      energyOf(frames.at(-1).values) < energyOf(frames[0].values) - 200);
  }
}

// 単体実行用ランナー: node --experimental-strip-types scripts/verify-zukan4-b08.mjs
if (import.meta.url === `file://${process.argv[1]}`) {
  let pass = 0;
  let fail = 0;
  const check = (name, cond, detail) => {
    if (cond) pass++;
    else { fail++; console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`); }
  };
  const section = (title) => console.log(`\n=== ${title} ===`);
  const checkWellFormed = (name, frames) => {
    check(`${name}: 構造が正常`,
      Array.isArray(frames) && frames.length > 0
      && typeof frames.at(-1)?.description === "string" && frames.at(-1).description.length > 0);
  };
  runZukan4B08Checks({ check, section, checkWellFormed });
  console.log(`\n結果: 成功 ${pass} / 失敗 ${fail}`);
  if (fail > 0) process.exitCode = 1;
}

import type { StateColorKey } from "./design-tokens.ts";
import { fmt, makeLcg } from "./figure-common.ts";
import { fieldFrame, type FieldFrame, type FieldLine, type FieldMeta, type FieldOutline } from "./field.ts";

/**
 * zukan4 バッチ b08(field 型、格子・シミュレーション 20 件)。
 * すべて小さい固定入力・固定シードで実計算する。values は各 id 内で全フレーム同形、
 * 濃淡範囲は ZUKAN4_B08_META で固定する。格子がほぼ空にならないよう、密度・到達順・
 * 訪問回数など「埋まる量」を値に選んだ題材が多い。
 */

type Grid = (number | null)[][];
type NumGrid = number[][];

const clone = (g: Grid): Grid => g.map((row) => [...row]);
const numGrid = (rows: number, cols: number, fn: (r: number, c: number) => number): NumGrid =>
  Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => fn(r, c)));
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const mean = (a: number[]): number => a.reduce((s, v) => s + v, 0) / Math.max(1, a.length);
const R = (label: string, value: string | number): { label: string; value: string } => ({ label, value: String(value) });
const DIRS4: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const DIRS8: [number, number][] = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

function meta(
  chips: string[], min: number, max: number, label: string, decimals: number,
  legend: [StateColorKey, string][], extra: Partial<FieldMeta> = {},
): FieldMeta {
  return { chips, range: { min, max, label }, decimals, legend: legend.map(([key, l]) => ({ key, label: l })), ...extra };
}
const LEG_STD: [StateColorKey, string][] = [
  ["comparing", "いま変化・比較しているマス"],
  ["pivot", "注目点・代表マス"],
  ["swapping", "いま書き換えたマス"],
  ["settled", "確定・到達したマス"],
];

// ---------------------------------------------------------------------------
// 巡回セルオートマトン: 状態0..7、隣に次の状態があれば進む。渦巻き波が育つ
// ---------------------------------------------------------------------------
export const CYCLIC_ROWS = 15;
export const CYCLIC_COLS = 22;
export const CYCLIC_STATES = 8;
export const CYCLIC_SEED = 42;
export const CYCLIC_GENERATIONS = 36;
export function cyclicInitial(): NumGrid {
  const rng = makeLcg(CYCLIC_SEED);
  return numGrid(CYCLIC_ROWS, CYCLIC_COLS, () => Math.floor(rng() * CYCLIC_STATES));
}
function cyclicSteps(): FieldFrame[] {
  let g = cyclicInitial();
  const frames: FieldFrame[] = [];
  const counts = (): number[] => {
    const cnt = new Array<number>(CYCLIC_STATES).fill(0);
    g.flat().forEach((v) => { cnt[v]++; });
    return cnt;
  };
  const snapshot = (gen: number, changed: FieldOutline[]): void => {
    const cnt = counts();
    frames.push(fieldFrame({
      description: gen === 0
        ? `初期: ${CYCLIC_COLS}×${CYCLIC_ROWS} 格子に状態0〜${CYCLIC_STATES - 1}をランダム配置(シード${CYCLIC_SEED})。マスの数値が状態で、規則は「8近傍に次の状態 (s+1) mod ${CYCLIC_STATES} があれば自分も次へ進む」。周期境界`
        : `第${gen}世代: 直前の世代で状態が進んだマスは ${changed.length} 個。状態ごとの個数は ${cnt.join(" / ")}。同じ状態の領域が波面として移動し、渦の芯の周りでは状態が循環し続ける`,
      values: clone(g),
      outlines: changed.length <= CYCLIC_ROWS * CYCLIC_COLS * 0.6 ? changed : [],
      readout: [R("世代", gen), R("直前に進んだマス", changed.length), R("最多の状態の個数", Math.max(...cnt))],
    }));
  };
  snapshot(0, []);
  for (let gen = 1; gen <= CYCLIC_GENERATIONS; gen++) {
    const next = numGrid(CYCLIC_ROWS, CYCLIC_COLS, (r, c) => {
      const want = (g[r][c] + 1) % CYCLIC_STATES;
      const hit = DIRS8.some(([dr, dc]) => g[(r + dr + CYCLIC_ROWS) % CYCLIC_ROWS][(c + dc + CYCLIC_COLS) % CYCLIC_COLS] === want);
      return hit ? want : g[r][c];
    });
    const changed: FieldOutline[] = [];
    next.forEach((row, r) => row.forEach((v, c) => { if (v !== g[r][c]) changed.push({ r, c, state: "swapping" }); }));
    g = next;
    if (gen % 4 === 0) snapshot(gen, changed);
  }
  const cnt = counts();
  frames.push(fieldFrame({
    description: `結論: ${CYCLIC_GENERATIONS}世代後も全${CYCLIC_STATES}状態が残り(個数 ${cnt.join(" / ")})、波は消えずに回り続ける。誰も全体を指揮していないのに、局所規則だけで持続する渦巻き波が自己組織化した`,
    values: clone(g),
    readout: [R("世代", CYCLIC_GENERATIONS), R("残っている状態の数", cnt.filter((v) => v > 0).length), R("最多の状態の個数", Math.max(...cnt))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// Greenberg–Hastings: 静止0→興奮1→不応2→静止。興奮波の伝播と衝突
// ---------------------------------------------------------------------------
export const GH_ROWS = 15;
export const GH_COLS = 22;
export const GH_SEED = 11;
export const GH_STEPS = 18;
export function ghInitial(): NumGrid {
  const rng = makeLcg(GH_SEED);
  return numGrid(GH_ROWS, GH_COLS, () => {
    const x = rng();
    return x < 0.12 ? 1 : x < 0.3 ? 2 : 0;
  });
}
function ghSteps(): FieldFrame[] {
  let g = ghInitial();
  const frames: FieldFrame[] = [];
  const tally = (): [number, number, number] => {
    const t: [number, number, number] = [0, 0, 0];
    g.flat().forEach((v) => { t[v]++; });
    return t;
  };
  const snapshot = (step: number): void => {
    const [rest, exc, ref] = tally();
    frames.push(fieldFrame({
      description: step === 0
        ? `初期: ${CYCLIC_COLS}×${GH_ROWS} 格子。静止0・興奮1・不応2をランダムに置く(シード${GH_SEED}、興奮${exc}個・不応${ref}個)。規則は 興奮→不応→静止 と一方通行で、静止セルは隣(4近傍)が興奮していれば興奮する。周期境界`
        : `ステップ${step}: 興奮${exc}個・不応${ref}個・静止${rest}個。興奮の波面は静止側へ進み、後ろには不応の尾が残るため、波同士がぶつかると不応領域に阻まれて消える`,
      values: clone(g),
      outlines: g.flatMap((row, r) => row.map((v, c) => (v === 1 ? { r, c, state: "pivot" as StateColorKey } : null)).filter((x): x is FieldOutline => x !== null)),
      readout: [R("ステップ", step), R("興奮", exc), R("不応", ref), R("静止", rest)],
    }));
  };
  snapshot(0);
  for (let step = 1; step <= GH_STEPS; step++) {
    g = numGrid(GH_ROWS, GH_COLS, (r, c) => {
      if (g[r][c] === 1) return 2;
      if (g[r][c] === 2) return 0;
      const hit = DIRS4.some(([dr, dc]) => g[(r + dr + GH_ROWS) % GH_ROWS][(c + dc + GH_COLS) % GH_COLS] === 1);
      return hit ? 1 : 0;
    });
    if (step % 2 === 0) snapshot(step);
  }
  const [rest, exc, ref] = tally();
  frames.push(fieldFrame({
    description: `結論: ${GH_STEPS}ステップ後、興奮${exc}個・不応${ref}個・静止${rest}個。心筋や神経の興奮伝播を3状態に削ぎ落とした模型で、波の衝突消滅と不応期による一方向性がそのまま現れる`,
    values: clone(g),
    readout: [R("ステップ", GH_STEPS), R("興奮", exc), R("不応", ref), R("静止", rest)],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// ターマイト: 3色規則 RLR のアリがトーラス格子を塗り歩く。値はマスの色(0〜2)
// ---------------------------------------------------------------------------
export const TURMITE_ROWS = 10;
export const TURMITE_COLS = 15;
export const TURMITE_RULE = "RLR";
export const TURMITE_STEPS = 6000;
function turmiteSteps(): FieldFrame[] {
  const state = numGrid(TURMITE_ROWS, TURMITE_COLS, () => 0);
  const visits = numGrid(TURMITE_ROWS, TURMITE_COLS, () => 0);
  let r = Math.floor(TURMITE_ROWS / 2);
  let c = Math.floor(TURMITE_COLS / 2);
  let dir = 0; // 0上 1右 2下 3左
  const frames: FieldFrame[] = [];
  const snapshot = (step: number): void => {
    const visited = visits.flat().filter((v) => v > 0).length;
    const painted = state.flat().filter((v) => v > 0).length;
    frames.push(fieldFrame({
      description: step === 0
        ? `初期: ${TURMITE_COLS}×${TURMITE_ROWS} のトーラス格子(端がつながる)は全て色0。アリは中央(行${r},列${c})から上向きに開始。規則 ${TURMITE_RULE} は「色0では右・色1では左・色2では右に曲がり、色を1つ進めて1歩進む」。マスの数値はそのマスの色(0〜2)で、濃淡も色に対応する`
        : `${step}歩目: アリは(行${r},列${c})、訪問済みは ${visited} / ${TURMITE_ROWS * TURMITE_COLS} マス、色0でないマスは ${painted} 個。決定的な規則だけで、規則的な模様と不規則な移動が交互に現れる`,
      values: clone(state),
      points: [{ x: c + 0.5, y: r + 0.5, state: "pivot", label: "アリ" }],
      outlines: [{ r, c, state: "pivot" }],
      readout: [R("歩数", step), R("訪問済みマス", visited), R("色0でないマス", painted), R("アリの位置", `行${r}, 列${c}`)],
    }));
  };
  snapshot(0);
  for (let step = 1; step <= TURMITE_STEPS; step++) {
    const s = state[r][c];
    dir = (dir + (TURMITE_RULE[s] === "R" ? 1 : 3)) % 4;
    state[r][c] = (s + 1) % TURMITE_RULE.length;
    visits[r][c]++;
    const clockwise: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    r = (r + clockwise[dir][0] + TURMITE_ROWS) % TURMITE_ROWS;
    c = (c + clockwise[dir][1] + TURMITE_COLS) % TURMITE_COLS;
    if (step % 750 === 0) snapshot(step);
  }
  const visited = visits.flat().filter((v) => v > 0).length;
  frames.push(fieldFrame({
    description: `結論: ${TURMITE_STEPS}歩で ${visited} / ${TURMITE_ROWS * TURMITE_COLS} マスを訪問し、最大訪問回数は ${Math.max(...visits.flat())} 回。アリは(行${r},列${c})。2色のラングトンのアリを多色・多状態へ一般化したのがターマイトで、内部状態を持つターマイトは、無限に広がる格子を前提にすれば状態機械の設計次第で計算もできる(この有限トーラスではそのまま成り立たない)`,
    values: clone(state),
    points: [{ x: c + 0.5, y: r + 0.5, state: "settled", label: "アリ" }],
    readout: [R("歩数", TURMITE_STEPS), R("訪問済みマス", visited), R("最大訪問回数", Math.max(...visits.flat()))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// 拡散律速凝集(DLA): ランダムウォーク粒子がクラスタに触れたら付着。値は到達順
// ---------------------------------------------------------------------------
export const DLA_ROWS = 18;
export const DLA_COLS = 26;
export const DLA_PARTICLES = 240;
export const DLA_SEED = 2026;
function dlaSteps(): FieldFrame[] {
  const rng = makeLcg(DLA_SEED);
  const order = numGrid(DLA_ROWS, DLA_COLS, () => 0); // 0=空、>0 は付着順
  const cr = Math.floor(DLA_ROWS / 2);
  const cc = Math.floor(DLA_COLS / 2);
  order[cr][cc] = 1;
  let placed = 1;
  let walkSteps = 0;
  const frames: FieldFrame[] = [];
  const snapshot = (): void => {
    frames.push(fieldFrame({
      description: placed === 1
        ? `初期: ${DLA_COLS}×${DLA_ROWS} 格子(周期境界)の中央(行${cr},列${cc})に種粒子1個。粒子はランダムな位置からランダムウォークを始め、クラスタに4近傍で触れたらその場に付着する。マスの数値は付着した順番(空は0)`
        : `付着 ${placed} 個: ここまでのランダムウォークは合計 ${walkSteps} 歩。枝の先端ほど粒子に触れやすく、内側の湾は遮られて育ちにくいため、樹枝状のフラクタルになる`,
      values: clone(order),
      points: [{ x: cc + 0.5, y: cr + 0.5, state: "pivot", label: "種" }],
      readout: [R("付着した粒子", placed), R("ウォークの合計歩数", walkSteps)],
    }));
  };
  snapshot();
  while (placed < DLA_PARTICLES) {
    let r = Math.floor(rng() * DLA_ROWS);
    let c = Math.floor(rng() * DLA_COLS);
    if (order[r][c] > 0) continue;
    for (let walk = 0; walk < 20000; walk++) {
      walkSteps++;
      const touch = DIRS4.some(([dr, dc]) =>
        order[(r + dr + DLA_ROWS) % DLA_ROWS][(c + dc + DLA_COLS) % DLA_COLS] > 0);
      if (touch) {
        placed++;
        order[r][c] = placed;
        break;
      }
      const [dr, dc] = DIRS4[Math.floor(rng() * 4)];
      r = (r + dr + DLA_ROWS) % DLA_ROWS;
      c = (c + dc + DLA_COLS) % DLA_COLS;
    }
    if (placed % 30 === 0 && frames.length < 10) {
      const last = frames[frames.length - 1];
      if (!last.description.startsWith(`付着 ${placed} 個`)) snapshot();
    }
  }
  frames.push(fieldFrame({
    description: `結論: 粒子${placed}個のクラスタができた(占有率 ${fmt(placed / (DLA_ROWS * DLA_COLS), 3)}、ウォーク合計 ${walkSteps} 歩)。雪の結晶や電解めっきの枝分かれと同じで、拡散してくる粒子が先端に付く確率が高いことが枝分かれを決める(この小さい周期格子では占有率が高く、フラクタル次元を測れる段階ではない)`,
    values: clone(order),
    points: [{ x: cc + 0.5, y: cr + 0.5, state: "settled", label: "種" }],
    readout: [R("付着した粒子", placed), R("ウォークの合計歩数", walkSteps), R("占有率", fmt(placed / (DLA_ROWS * DLA_COLS), 3))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// イーデン成長: 境界マスから等確率に1つ選んで増やす。値は到達順
// ---------------------------------------------------------------------------
export const EDEN_ROWS = 16;
export const EDEN_COLS = 24;
export const EDEN_CELLS = 280;
export const EDEN_SEED = 99;
function edenSteps(): FieldFrame[] {
  const rng = makeLcg(EDEN_SEED);
  const order = numGrid(EDEN_ROWS, EDEN_COLS, () => 0);
  const cr = Math.floor(EDEN_ROWS / 2);
  const cc = Math.floor(EDEN_COLS / 2);
  order[cr][cc] = 1;
  let placed = 1;
  const frontier = new Set<string>();
  const addFrontier = (r: number, c: number): void => {
    for (const [dr, dc] of DIRS4) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < EDEN_ROWS && nc >= 0 && nc < EDEN_COLS && order[nr][nc] === 0) frontier.add(`${nr},${nc}`);
    }
  };
  addFrontier(cr, cc);
  const frames: FieldFrame[] = [];
  const snapshot = (): void => {
    frames.push(fieldFrame({
      description: placed === 1
        ? `初期: ${EDEN_COLS}×${EDEN_ROWS} 格子の中央に種1個。成長候補は「占有マスに隣接する空マス」(境界)で、毎回その中から等確率に1つ選んで占有する。マスの数値は占有した順番`
        : `占有 ${placed} 個: 境界候補は ${frontier.size} マス。DLAと違い境界のどこも等確率なので、湾も埋まって丸い塊に育つ(表面は粗いまま)`,
      values: clone(order),
      outlines: [...frontier].slice(0, 200).map((key) => {
        const [r, c] = key.split(",").map(Number);
        return { r, c, state: "comparing" as StateColorKey };
      }),
      readout: [R("占有マス", placed), R("境界候補", frontier.size)],
    }));
  };
  snapshot();
  while (placed < EDEN_CELLS) {
    const list = [...frontier];
    const key = list[Math.floor(rng() * list.length)];
    frontier.delete(key);
    const [r, c] = key.split(",").map(Number);
    placed++;
    order[r][c] = placed;
    addFrontier(r, c);
    if (placed % 35 === 0) snapshot();
  }
  frames.push(fieldFrame({
    description: `結論: ${placed}マスの塊ができた。境界候補はまだ ${frontier.size} マスある。細菌コロニーのような「表面のどこでも等しく増える」成長の基本模型で、形は丸い塊に近づくが表面の粗さは残る(この例では塊が格子の上下端に達しており、形は境界の影響を受けている)`,
    values: clone(order),
    points: [{ x: cc + 0.5, y: cr + 0.5, state: "settled", label: "種" }],
    readout: [R("占有マス", placed), R("境界候補", frontier.size), R("占有率", fmt(placed / (EDEN_ROWS * EDEN_COLS), 3))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// 弾道堆積: 落下粒子が上面か側面に触れたら止まる。値は堆積順、粗い表面が育つ
// ---------------------------------------------------------------------------
export const BALLISTIC_ROWS = 16;
export const BALLISTIC_COLS = 26;
export const BALLISTIC_PARTICLES = 240;
export const BALLISTIC_SEED = 7;
function ballisticSteps(): FieldFrame[] {
  const rng = makeLcg(BALLISTIC_SEED);
  const order = numGrid(BALLISTIC_ROWS, BALLISTIC_COLS, () => 0); // 行0が底
  const height = new Array<number>(BALLISTIC_COLS).fill(0);
  let placed = 0;
  const roughness = (): number => {
    const m = mean(height);
    return Math.sqrt(mean(height.map((h) => (h - m) ** 2)));
  };
  const display = (): NumGrid => numGrid(BALLISTIC_ROWS, BALLISTIC_COLS, (r, c) => order[BALLISTIC_ROWS - 1 - r][c]);
  const frames: FieldFrame[] = [];
  const snapshot = (): void => {
    frames.push(fieldFrame({
      description: placed === 0
        ? `初期: 幅${BALLISTIC_COLS}列の底に粒子を落とす。粒子はランダムな列をまっすぐ落ち、真下か左右の隣に既存粒子があればその場で止まる(側面付着で空洞もできる)。マスの数値は堆積した順番`
        : `堆積 ${placed} 個: 平均高さ ${fmt(mean(height), 2)}、表面の粗さ(高さの標準偏差)${fmt(roughness(), 2)}。側面に引っかかるため、単に積むより粗く空洞の多い堆積物になる`,
      values: clone(display()),
      readout: [R("堆積した粒子", placed), R("平均高さ", fmt(mean(height), 3)), R("粗さ(標準偏差)", fmt(roughness(), 3)), R("最大高さ", Math.max(...height))],
    }));
  };
  snapshot();
  while (placed < BALLISTIC_PARTICLES) {
    const c = Math.floor(rng() * BALLISTIC_COLS);
    const left = c > 0 ? height[c - 1] : 0;
    const right = c < BALLISTIC_COLS - 1 ? height[c + 1] : 0;
    const y = Math.max(height[c], left - 1, right - 1); // 止まる高さ(0=底)
    if (y >= BALLISTIC_ROWS) continue;
    placed++;
    order[y][c] = placed;
    height[c] = Math.max(height[c], y + 1);
    if (placed % 30 === 0) snapshot();
  }
  frames.push(fieldFrame({
    description: `結論: 粒子${placed}個、平均高さ ${fmt(mean(height), 2)}・粗さ ${fmt(roughness(), 2)}・最大高さ ${Math.max(...height)}。蒸着膜の成長のような「届いた場所にそのまま付く」過程では、表面の粗さが時間とともに育つ(この例では最大高さが格子の高さ16に達し、粗さは天井の影響で頭打ちになっている)`,
    values: clone(display()),
    readout: [R("堆積した粒子", placed), R("平均高さ", fmt(mean(height), 3)), R("粗さ(標準偏差)", fmt(roughness(), 3)), R("最大高さ", Math.max(...height))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// 蔵本モデル: 格子状に並んだ振動子が隣と位相を合わせる。値は位相の区間番号+向きの矢印
// ---------------------------------------------------------------------------
export const KURAMOTO_ROWS = 9;
export const KURAMOTO_COLS = 12;
export const KURAMOTO_SECTORS = 8;
export const KURAMOTO_K = 2;
export const KURAMOTO_SEED = 3;
export const KURAMOTO_STEPS = 360;
export const KURAMOTO_DT = 0.05;
export function kuramotoInitial(): { phase: NumGrid; omega: NumGrid } {
  const rng = makeLcg(KURAMOTO_SEED);
  const phase = numGrid(KURAMOTO_ROWS, KURAMOTO_COLS, () => rng() * Math.PI * 2);
  const omega = numGrid(KURAMOTO_ROWS, KURAMOTO_COLS, () => (rng() - 0.5) * 0.6);
  return { phase, omega };
}
function kuramotoSteps(): FieldFrame[] {
  const { phase, omega } = kuramotoInitial();
  let th = phase;
  const orderParam = (): number => {
    let s = 0;
    let co = 0;
    th.flat().forEach((v) => { s += Math.sin(v); co += Math.cos(v); });
    return Math.hypot(s, co) / (KURAMOTO_ROWS * KURAMOTO_COLS);
  };
  const frames: FieldFrame[] = [];
  const snapshot = (step: number): void => {
    // 位相そのもの(小数2桁の壁)ではなく、8区間に分けた番号と向きの矢印で示す
    const sector = (v: number): number => Math.floor((v / (Math.PI * 2)) * KURAMOTO_SECTORS) % KURAMOTO_SECTORS;
    frames.push(fieldFrame({
      description: step === 0
        ? `初期: ${KURAMOTO_COLS}×${KURAMOTO_ROWS} 個の振動子の位相(0〜2π)をランダムに置く(シード${KURAMOTO_SEED})。マスの番号は位相を${KURAMOTO_SECTORS}区間に分けた区間番号、矢印は位相の向き。固有振動数は ±0.3 にばらつく。各振動子は dθ/dt = ω + (K/4)Σ sin(θ隣−θ) で隣に合わせようとし、K=${KURAMOTO_K}。秩序変数 R=${fmt(orderParam(), 3)}(1で完全同期)`
        : `ステップ${step}(時刻 ${fmt(step * KURAMOTO_DT, 1)}): 秩序変数 R=${fmt(orderParam(), 3)}。同じ区間番号・同じ向きの矢印の領域が広がり、境界が移動していく。この例は隣接結合でも同期が進む(全結合モデルの臨界結合の議論とは設定が違う)`,
      values: th.map((row) => row.map(sector)),
      arrows: th.flatMap((row, r) => row.map((v, c) => ({
        x: c + 0.5, y: r + 0.5, dx: Math.cos(v) * 0.34, dy: Math.sin(v) * 0.34, state: "comparing" as StateColorKey,
      }))),
      readout: [R("ステップ", step), R("秩序変数 R", fmt(orderParam(), 4)), R("結合 K", KURAMOTO_K)],
    }));
  };
  snapshot(0);
  for (let step = 1; step <= KURAMOTO_STEPS; step++) {
    const d = numGrid(KURAMOTO_ROWS, KURAMOTO_COLS, (r, c) => {
      let s = 0;
      for (const [dr, dc] of DIRS4) {
        s += Math.sin(th[(r + dr + KURAMOTO_ROWS) % KURAMOTO_ROWS][(c + dc + KURAMOTO_COLS) % KURAMOTO_COLS] - th[r][c]);
      }
      return omega[r][c] + (KURAMOTO_K / 4) * s;
    });
    th = numGrid(KURAMOTO_ROWS, KURAMOTO_COLS, (r, c) => {
      const v = (th[r][c] + KURAMOTO_DT * d[r][c]) % (Math.PI * 2);
      return v < 0 ? v + Math.PI * 2 : v;
    });
    if (step % 45 === 0) snapshot(step);
  }
  frames.push(fieldFrame({
    description: `結論: 秩序変数 R は初期のほぼ0から ${fmt(orderParam(), 3)} まで上がり、矢印の向きがほぼそろった。蛍の同時発光や心臓のペースメーカー細胞、電力網の同期まで、「固有のリズムが違う要素が結合でそろう」現象の最小模型`,
    values: th.map((row) => row.map((v) => Math.floor((v / (Math.PI * 2)) * KURAMOTO_SECTORS) % KURAMOTO_SECTORS)),
    arrows: th.flatMap((row, r) => row.map((v, c) => ({
      x: c + 0.5, y: r + 0.5, dx: Math.cos(v) * 0.34, dy: Math.sin(v) * 0.34, state: "settled" as StateColorKey,
    }))),
    readout: [R("ステップ", KURAMOTO_STEPS), R("秩序変数 R", fmt(orderParam(), 4)), R("結合 K", KURAMOTO_K)],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// ロジスティック写像: 分岐図を密度格子で描く(列=r、行=xの区間)
// ---------------------------------------------------------------------------
export const LOGISTIC_ROWS = 14;
export const LOGISTIC_COLS = 30;
export const LOGISTIC_R_MIN = 2.8;
export const LOGISTIC_R_MAX = 4.0;
export const LOGISTIC_ITERATES = 600;
function logisticColumn(c: number): number[] {
  const r = LOGISTIC_R_MIN + ((LOGISTIC_R_MAX - LOGISTIC_R_MIN) * c) / (LOGISTIC_COLS - 1);
  const bins = new Array<number>(LOGISTIC_ROWS).fill(0);
  let x = 0.3;
  for (let i = 0; i < 200; i++) x = r * x * (1 - x); // 過渡を捨てる
  for (let i = 0; i < LOGISTIC_ITERATES; i++) {
    x = r * x * (1 - x);
    const row = clamp(Math.floor((1 - x) * LOGISTIC_ROWS), 0, LOGISTIC_ROWS - 1);
    bins[row]++;
  }
  return bins.map((n) => Math.sqrt(n / LOGISTIC_ITERATES));
}
function logisticSteps(): FieldFrame[] {
  const density = numGrid(LOGISTIC_ROWS, LOGISTIC_COLS, () => 0);
  const frames: FieldFrame[] = [];
  const rAt = (c: number): number => LOGISTIC_R_MIN + ((LOGISTIC_R_MAX - LOGISTIC_R_MIN) * c) / (LOGISTIC_COLS - 1);
  for (let c0 = 0; c0 < LOGISTIC_COLS; c0 += 5) {
    for (let c = c0; c < Math.min(LOGISTIC_COLS, c0 + 5); c++) {
      const col = logisticColumn(c);
      for (let r = 0; r < LOGISTIC_ROWS; r++) density[r][c] = col[r];
    }
    const cEnd = Math.min(LOGISTIC_COLS, c0 + 5) - 1;
    frames.push(fieldFrame({
      description: c0 === 0
        ? `分岐図: 横軸はパラメータ r(${LOGISTIC_R_MIN}〜${LOGISTIC_R_MAX})、縦軸は x(上が1、下が0)。各列で x←r·x(1−x) を過渡200回の後に${LOGISTIC_ITERATES}回反復し、訪れた x の区間の密度を濃淡で表す。まず r=${fmt(rAt(0), 2)}〜${fmt(rAt(cEnd), 2)}: まだ固定点1つに収束する範囲で、帯は1本だけ`
        : `r=${fmt(rAt(c0), 2)}〜${fmt(rAt(cEnd), 2)} まで計算した。${[
            "r=3を超えて固定点が2周期に割れた範囲",
            "2周期が続く範囲",
            "2周期から4周期、8周期へと倍々に増える周期倍化が進み、蓄積点に近づく範囲",
            "周期倍化の蓄積点(約3.57)を過ぎて帯が広がるカオス領域",
            "カオス領域で、周期の窓も見える範囲",
           ][c0 / 5 - 1]}`,
      values: clone(density),
      outlines: Array.from({ length: LOGISTIC_ROWS }, (_, r) => ({ r, c: cEnd, state: "comparing" as StateColorKey })),
      readout: [R("計算済みの r の上限", fmt(rAt(cEnd), 3)), R("1列あたりの反復", LOGISTIC_ITERATES)],
    }));
  }
  // r=3.2 の2周期点を数値で示す
  let x = 0.3;
  for (let i = 0; i < 500; i++) x = 3.2 * x * (1 - x);
  const p1 = x;
  const p2 = 3.2 * x * (1 - x);
  frames.push(fieldFrame({
    description: `結論: r が約3.57を超えると周期倍化の蓄積点を過ぎてカオスが現れる。例えば r=3.2 では2周期点 ${fmt(Math.min(p1, p2), 4)} と ${fmt(Math.max(p1, p2), 4)} を往復し、r=4 では区間全体を不規則に跳び回る。単純な1次元写像が決定論的カオスの入口になる`,
    values: clone(density),
    readout: [R("r=3.2 の2周期点", `${fmt(Math.min(p1, p2), 4)} / ${fmt(Math.max(p1, p2), 4)}`), R("周期倍化の蓄積点", "約3.57")],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// エノン写像: アトラクタへの訪問密度格子
// ---------------------------------------------------------------------------
export const HENON_ROWS = 14;
export const HENON_COLS = 22;
export const HENON_A = 1.4;
export const HENON_B = 0.3;
export const HENON_ITERATES = 24000;
function henonSteps(): FieldFrame[] {
  const counts = numGrid(HENON_ROWS, HENON_COLS, () => 0);
  let x = 0;
  let y = 0;
  for (let i = 0; i < 500; i++) {
    const nx = 1 - HENON_A * x * x + y;
    y = HENON_B * x;
    x = nx;
  }
  const frames: FieldFrame[] = [];
  const snapshot = (done: number): void => {
    const occupied = counts.flat().filter((v) => v > 0).length;
    frames.push(fieldFrame({
      description: done === 0
        ? `初期: エノン写像 x←1−${HENON_A}x²+y、y←${HENON_B}x を原点から反復し、過渡500回を捨てた。横軸 x(−1.3〜1.3)、縦軸 y(−0.42〜0.42)の格子に訪問回数を数え、log(1+回数) を濃淡で表す`
        : `${done}回反復: 訪問したマスは ${occupied} / ${HENON_ROWS * HENON_COLS}、現在の点は (${fmt(x, 3)}, ${fmt(y, 3)})。点は周期に落ち着かないのに、薄い帯状の集合(ストレンジアトラクタ)の上に閉じ込められる`,
      values: clone(counts.map((row) => row.map((n) => Math.log1p(n)))),
      readout: [R("反復回数", done), R("訪問マス", occupied), R("現在の x / y", `${fmt(x, 4)} / ${fmt(y, 4)}`)],
    }));
  };
  snapshot(0);
  for (let i = 1; i <= HENON_ITERATES; i++) {
    const nx = 1 - HENON_A * x * x + y;
    y = HENON_B * x;
    x = nx;
    const c = clamp(Math.floor(((x + 1.3) / 2.6) * HENON_COLS), 0, HENON_COLS - 1);
    const r = clamp(Math.floor(((0.42 - y) / 0.84) * HENON_ROWS), 0, HENON_ROWS - 1);
    counts[r][c]++;
    if (i % 3000 === 0) snapshot(i);
  }
  const occupied = counts.flat().filter((v) => v > 0).length;
  frames.push(fieldFrame({
    description: `結論: ${HENON_ITERATES}回の反復で ${occupied} マスを訪問した。帯を拡大するとさらに細い帯に分かれるフラクタル構造を持ち、面積は1回ごとに ${HENON_B} 倍に縮む(散逸系)のに軌道は消えない`,
    values: clone(counts.map((row) => row.map((n) => Math.log1p(n)))),
    readout: [R("反復回数", HENON_ITERATES), R("訪問マス", occupied), R("面積の縮小率", HENON_B)],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// ローレンツ系: x-z 平面への射影の訪問密度(蝶の羽)
// ---------------------------------------------------------------------------
export const LORENZ_ROWS = 18;
export const LORENZ_COLS = 28;
export const LORENZ_SIGMA = 10;
export const LORENZ_RHO = 28;
export const LORENZ_BETA = 8 / 3;
export const LORENZ_DT = 0.01;
export const LORENZ_STEPS = 30000;
function lorenzSteps(): FieldFrame[] {
  const deriv = (s: [number, number, number]): [number, number, number] => [
    LORENZ_SIGMA * (s[1] - s[0]),
    s[0] * (LORENZ_RHO - s[2]) - s[1],
    s[0] * s[1] - LORENZ_BETA * s[2],
  ];
  let s: [number, number, number] = [1, 1, 1];
  const rk4 = (): void => {
    const k1 = deriv(s);
    const k2 = deriv([s[0] + (LORENZ_DT / 2) * k1[0], s[1] + (LORENZ_DT / 2) * k1[1], s[2] + (LORENZ_DT / 2) * k1[2]]);
    const k3 = deriv([s[0] + (LORENZ_DT / 2) * k2[0], s[1] + (LORENZ_DT / 2) * k2[1], s[2] + (LORENZ_DT / 2) * k2[2]]);
    const k4 = deriv([s[0] + LORENZ_DT * k3[0], s[1] + LORENZ_DT * k3[1], s[2] + LORENZ_DT * k3[2]]);
    s = [
      s[0] + (LORENZ_DT / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
      s[1] + (LORENZ_DT / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
      s[2] + (LORENZ_DT / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
    ];
  };
  for (let i = 0; i < 1000; i++) rk4(); // 過渡
  const counts = numGrid(LORENZ_ROWS, LORENZ_COLS, () => 0);
  const frames: FieldFrame[] = [];
  let wingSwitches = 0;
  let prevSign = Math.sign(s[0]);
  const snapshot = (done: number): void => {
    const occupied = counts.flat().filter((v) => v > 0).length;
    frames.push(fieldFrame({
      description: done === 0
        ? `初期: ローレンツ系 σ=${LORENZ_SIGMA}、ρ=${LORENZ_RHO}、β=8/3 を RK4(dt=${LORENZ_DT})で積分し、過渡1000ステップを捨てた。横軸 x(−25〜25)、縦軸 z(0〜50)の格子に訪問回数を数え、log(1+回数) を濃淡で表す`
        : `${done}ステップ(時刻 ${fmt(done * LORENZ_DT, 0)}): 訪問マス ${occupied}、現在の状態は (${fmt(s[0], 2)}, ${fmt(s[1], 2)}, ${fmt(s[2], 2)})。2つの羽の周りを回りながら、不規則なタイミングで反対の羽へ跳ぶ(これまでに ${wingSwitches} 回)`,
      values: clone(counts.map((row) => row.map((n) => Math.log1p(n)))),
      readout: [R("ステップ", done), R("訪問マス", occupied), R("羽の切替回数", wingSwitches), R("現在の x / y / z", `${fmt(s[0], 3)} / ${fmt(s[1], 3)} / ${fmt(s[2], 3)}`)],
    }));
  };
  snapshot(0);
  for (let i = 1; i <= LORENZ_STEPS; i++) {
    rk4();
    const sign = Math.sign(s[0]);
    if (sign !== 0 && prevSign !== 0 && sign !== prevSign) wingSwitches++;
    if (sign !== 0) prevSign = sign;
    const c = clamp(Math.floor(((s[0] + 25) / 50) * LORENZ_COLS), 0, LORENZ_COLS - 1);
    const r = clamp(Math.floor(((50 - s[2]) / 50) * LORENZ_ROWS), 0, LORENZ_ROWS - 1);
    counts[r][c]++;
    if (i % 3750 === 0) snapshot(i);
  }
  frames.push(fieldFrame({
    description: `結論: ${LORENZ_STEPS}ステップで羽を ${wingSwitches} 回切り替えた。軌道は有界な集合(ストレンジアトラクタ)に閉じ込められるのに、初期値のわずかな差が指数的に拡大する。これが「バタフライ効果」の数学的な姿`,
    values: clone(counts.map((row) => row.map((n) => Math.log1p(n)))),
    readout: [R("ステップ", LORENZ_STEPS), R("羽の切替回数", wingSwitches), R("最終 x / y / z", `${fmt(s[0], 3)} / ${fmt(s[1], 3)} / ${fmt(s[2], 3)}`)],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// FitzHugh–Nagumo: 相平面(u-v)で興奮の軌道とヌルクラインを見る
// 値 = その点での速度の大きさ log(1+|du/dt|)
// ---------------------------------------------------------------------------
export const FHN_ROWS = 8;
export const FHN_COLS = 14;
export const FHN_EPS = 0.08;
export const FHN_A = 0.7;
export const FHN_B = 0.8;
export const FHN_U_MIN = -2.4;
export const FHN_U_MAX = 2.4;
export const FHN_V_MIN = -1.2;
export const FHN_V_MAX = 1.6;
function fhnSpeedField(): NumGrid {
  return numGrid(FHN_ROWS, FHN_COLS, (r, c) => {
    const u = FHN_U_MIN + ((FHN_U_MAX - FHN_U_MIN) * (c + 0.5)) / FHN_COLS;
    const v = FHN_V_MAX - ((FHN_V_MAX - FHN_V_MIN) * (r + 0.5)) / FHN_ROWS;
    return Math.log1p(Math.abs(u - (u ** 3) / 3 - v));
  });
}
function fhnSteps(): FieldFrame[] {
  const field = fhnSpeedField();
  const toXY = (u: number, v: number): { x: number; y: number } => ({
    x: ((u - FHN_U_MIN) / (FHN_U_MAX - FHN_U_MIN)) * FHN_COLS,
    y: ((FHN_V_MAX - v) / (FHN_V_MAX - FHN_V_MIN)) * FHN_ROWS,
  });
  // ヌルクライン: v = u - u^3/3(3次曲線)と v = (u+a)/b(直線)
  const nullLines: FieldLine[] = [];
  for (let i = 0; i < 40; i++) {
    const u0 = FHN_U_MIN + ((FHN_U_MAX - FHN_U_MIN) * i) / 40;
    const u1 = FHN_U_MIN + ((FHN_U_MAX - FHN_U_MIN) * (i + 1)) / 40;
    const p0 = toXY(u0, u0 - u0 ** 3 / 3);
    const p1 = toXY(u1, u1 - u1 ** 3 / 3);
    nullLines.push({ x1: p0.x, y1: p0.y, x2: p1.x, y2: p1.y, state: "comparing" });
    const q0 = toXY(u0, (u0 + FHN_A) / FHN_B);
    const q1 = toXY(u1, (u1 + FHN_A) / FHN_B);
    nullLines.push({ x1: q0.x, y1: q0.y, x2: q1.x, y2: q1.y, state: "idle", dashed: true });
  }
  // 静止点から刺激電流で蹴り出された軌道を RK4 で積分
  let u = -1.2;
  let v = -0.625;
  const dt = 0.02;
  const traj: { u: number; v: number }[] = [{ u, v }];
  const deriv = (uu: number, vv: number): [number, number] => [uu - uu ** 3 / 3 - vv, FHN_EPS * (uu + FHN_A - FHN_B * vv)];
  for (let i = 0; i < 3000; i++) {
    if (i === 50) u += 1.6; // 刺激: u を跳ね上げる
    const [k1u, k1v] = deriv(u, v);
    const [k2u, k2v] = deriv(u + (dt / 2) * k1u, v + (dt / 2) * k1v);
    const [k3u, k3v] = deriv(u + (dt / 2) * k2u, v + (dt / 2) * k2v);
    const [k4u, k4v] = deriv(u + dt * k3u, v + dt * k3v);
    u += (dt / 6) * (k1u + 2 * k2u + 2 * k3u + k4u);
    v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    if (i % 10 === 0) traj.push({ u, v });
  }
  const frames: FieldFrame[] = [];
  const chunks = 8;
  for (let k = 0; k <= chunks; k++) {
    const upto = Math.floor((traj.length * k) / chunks);
    const head = traj[Math.max(0, upto - 1)];
    const lines: FieldLine[] = [...nullLines];
    for (let i = 1; i < upto; i++) {
      const p0 = toXY(traj[i - 1].u, traj[i - 1].v);
      const p1 = toXY(traj[i].u, traj[i].v);
      if (Math.hypot(p1.x - p0.x, p1.y - p0.y) < 3) lines.push({ x1: p0.x, y1: p0.y, x2: p1.x, y2: p1.y, state: "pivot" });
    }
    const hp = toXY(head.u, head.v);
    frames.push(fieldFrame({
      description: k === 0
        ? `相平面: 横軸 u(膜電位、${FHN_U_MIN}〜${FHN_U_MAX})、縦軸 v(回復変数、${FHN_V_MIN}〜${FHN_V_MAX})。マスの濃淡は |du/dt| の大きさ、実線は u ヌルクライン v=u−u³/3、破線は v ヌルクライン v=(u+${FHN_A})/${FHN_B}。交点(静止点 u≈−1.2, v≈−0.625)から開始し、途中で刺激として u を +1.6 跳ね上げる`
        : `軌道の ${k}/${chunks}: 現在 (u, v) = (${fmt(head.u, 3)}, ${fmt(head.v, 3)})。刺激がしきい値を超えると、u は3次曲線の右枝まで大きく跳んでから、遅い v に引かれて左枝を戻る。これが活動電位の「全か無か」の一巡`,
      values: clone(field),
      lines,
      points: [{ x: hp.x, y: hp.y, state: "pivot", label: "現在" }],
      readout: [R("現在の u / v", `${fmt(head.u, 4)} / ${fmt(head.v, 4)}`), R("ε / a / b", `${FHN_EPS} / ${FHN_A} / ${FHN_B}`)],
    }));
  }
  const last = traj[traj.length - 1];
  frames.push(fieldFrame({
    description: `結論: 軌道は大きく一巡して静止点近く (u, v) = (${fmt(last.u, 3)}, ${fmt(last.v, 3)}) に戻った。速い u と遅い v の時間スケール分離が、神経の興奮と不応期を2変数で再現する`,
    values: clone(field),
    lines: nullLines,
    points: [{ x: toXY(last.u, last.v).x, y: toXY(last.u, last.v).y, state: "settled", label: "静止点" }],
    readout: [R("最終 u / v", `${fmt(last.u, 4)} / ${fmt(last.v, 4)}`), R("刺激の大きさ", "+1.6")],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// 反応拡散(Gray–Scott): 2物質の反応と拡散の競合で斑点・迷路模様が育つ
// ---------------------------------------------------------------------------
export const GS_ROWS = 20;
export const GS_COLS = 30;
export const GS_F = 0.037;
export const GS_K = 0.06;
export const GS_STEPS = 2500;
export const GS_SEEDS: [number, number][] = [[10, 15], [5, 7], [15, 23]];
function grayScottSteps(): FieldFrame[] {
  const n = GS_ROWS * GS_COLS;
  let U = new Float64Array(n).fill(1);
  let V = new Float64Array(n);
  for (const [sr, sc] of GS_SEEDS) {
    for (let r = sr - 2; r <= sr + 2; r++) {
      for (let c = sc - 2; c <= sc + 2; c++) {
        const idx = ((r + GS_ROWS) % GS_ROWS) * GS_COLS + ((c + GS_COLS) % GS_COLS);
        U[idx] = 0.5;
        V[idx] = 0.25;
      }
    }
  }
  const lap = (G: Float64Array, r: number, c: number): number => {
    const up = ((r - 1 + GS_ROWS) % GS_ROWS) * GS_COLS;
    const dn = ((r + 1) % GS_ROWS) * GS_COLS;
    const row = r * GS_COLS;
    const l = (c - 1 + GS_COLS) % GS_COLS;
    const rr = (c + 1) % GS_COLS;
    return 0.2 * (G[row + l] + G[row + rr] + G[up + c] + G[dn + c])
      + 0.05 * (G[up + l] + G[up + rr] + G[dn + l] + G[dn + rr]) - G[row + c];
  };
  const frames: FieldFrame[] = [];
  const snapshot = (step: number): void => {
    let active = 0;
    let vmax = 0;
    V.forEach((x) => { if (x > 0.1) active++; vmax = Math.max(vmax, x); });
    frames.push(fieldFrame({
      description: step === 0
        ? `初期: ${GS_COLS}×${GS_ROWS} 格子に物質 U=1 を満たし、3か所に V=0.25 の種を置く。反応 U+2V→3V と、U の供給 F=${GS_F}・V の除去 F+k=${fmt(GS_F + GS_K, 3)}、拡散係数 Du=0.16 / Dv=0.08(周期境界)。マスの数値は V の濃度`
        : `ステップ${step}: V>0.1 のマスは ${active} / ${GS_ROWS * GS_COLS}、V の最大は ${fmt(vmax, 3)}。反応と拡散の競合が模様を作る(チューリング型の模様形成)`,
      values: clone(numGrid(GS_ROWS, GS_COLS, (r, c) => V[r * GS_COLS + c])),
      readout: [R("ステップ", step), R("V>0.1 のマス", active), R("V の最大", fmt(vmax, 4))],
    }));
  };
  snapshot(0);
  let Un = new Float64Array(n);
  let Vn = new Float64Array(n);
  for (let step = 1; step <= GS_STEPS; step++) {
    for (let r = 0; r < GS_ROWS; r++) {
      for (let c = 0; c < GS_COLS; c++) {
        const idx = r * GS_COLS + c;
        const uvv = U[idx] * V[idx] * V[idx];
        Un[idx] = U[idx] + 0.16 * lap(U, r, c) - uvv + GS_F * (1 - U[idx]);
        Vn[idx] = V[idx] + 0.08 * lap(V, r, c) + uvv - (GS_F + GS_K) * V[idx];
      }
    }
    [U, Un] = [Un, U];
    [V, Vn] = [Vn, V];
    if (step % 500 === 0) snapshot(step);
  }
  let active = 0;
  let vmax = 0;
  V.forEach((x) => { if (x > 0.1) active++; vmax = Math.max(vmax, x); });
  frames.push(fieldFrame({
    description: `結論: ${GS_STEPS}ステップで V>0.1 のマスが ${active} 個まで広がり、斑点が連なる迷路状の模様になった。F と k を変えるだけで斑点・縞・自己複製など全く違う模様が出るため、動物の体表模様の模型にも使われる`,
    values: clone(numGrid(GS_ROWS, GS_COLS, (r, c) => V[r * GS_COLS + c])),
    readout: [R("ステップ", GS_STEPS), R("V>0.1 のマス", active), R("V の最大", fmt(vmax, 4))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// 熱方程式(陽的差分): 高温の塊が拡散して冷える。境界は0度固定
// ---------------------------------------------------------------------------
export const HEAT_ROWS = 10;
export const HEAT_COLS = 14;
export const HEAT_R = 0.2;
export const HEAT_STEPS = 40;
export function heatInitial(): NumGrid {
  return numGrid(HEAT_ROWS, HEAT_COLS, (r, c) => {
    const d2 = ((r - (HEAT_ROWS - 1) / 2) / 2.6) ** 2 + ((c - (HEAT_COLS - 1) / 2) / 3.4) ** 2;
    return Math.exp(-d2);
  });
}
function heatSteps(): FieldFrame[] {
  let u = heatInitial();
  const frames: FieldFrame[] = [];
  const total = (): number => u.flat().reduce((s, v) => s + v, 0);
  const snapshot = (step: number): void => {
    frames.push(fieldFrame({
      description: step === 0
        ? `初期: ${HEAT_COLS}×${HEAT_ROWS} の板の中央に最高1.0の高温の塊(ガウス分布)、境界は0度に固定。陽的差分 u←u+r(上下左右の和−4u)、r=${HEAT_R}(安定条件 r≦0.25)。マスの数値は温度の平方根√u(冷えた後も濃淡が見えるよう強調。最高温度は下の数値)`
        : `ステップ${step}: 最高温度 ${fmt(Math.max(...u.flat()), 3)}、温度の合計 ${fmt(total(), 2)}。山は低く広くなり、境界から熱が逃げて合計も減っていく`,
      values: u.map((row) => row.map((v) => Math.sqrt(Math.max(0, v)))),
      readout: [R("ステップ", step), R("最高温度", fmt(Math.max(...u.flat()), 4)), R("温度の合計", fmt(total(), 3))],
    }));
  };
  snapshot(0);
  for (let step = 1; step <= HEAT_STEPS; step++) {
    u = numGrid(HEAT_ROWS, HEAT_COLS, (r, c) => {
      if (r === 0 || c === 0 || r === HEAT_ROWS - 1 || c === HEAT_COLS - 1) return 0;
      const lap = u[r - 1][c] + u[r + 1][c] + u[r][c - 1] + u[r][c + 1] - 4 * u[r][c];
      return u[r][c] + HEAT_R * lap;
    });
    if (step % 8 === 0) snapshot(step);
  }
  frames.push(fieldFrame({
    description: `結論: ${HEAT_STEPS}ステップで最高温度は ${fmt(Math.max(...u.flat()), 3)} まで下がった。r を0.25より大きくすると陽的差分は発散する(安定条件)ため、細かい格子では刻みを小さくせざるを得ないのが弱点`,
    values: u.map((row) => row.map((v) => Math.sqrt(Math.max(0, v)))),
    readout: [R("ステップ", HEAT_STEPS), R("最高温度", fmt(Math.max(...u.flat()), 4)), R("温度の合計", fmt(total(), 3))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// 波動方程式(FDTD): 中央の盛り上がりが波紋として広がり、境界で反射する
// ---------------------------------------------------------------------------
export const WAVE_ROWS = 11;
export const WAVE_COLS = 15;
export const WAVE_C = 0.45;
export const WAVE_STEPS = 48;
export function waveInitial(): NumGrid {
  return numGrid(WAVE_ROWS, WAVE_COLS, (r, c) => {
    const d2 = ((r - (WAVE_ROWS - 1) / 2) / 1.4) ** 2 + ((c - (WAVE_COLS - 1) / 2) / 1.4) ** 2;
    return Math.exp(-d2);
  });
}
function waveSteps(): FieldFrame[] {
  let prev = waveInitial();
  let curr = waveInitial(); // 初速0
  const frames: FieldFrame[] = [];
  const snapshot = (step: number): void => {
    const mx = Math.max(...curr.flat());
    const mn = Math.min(...curr.flat());
    frames.push(fieldFrame({
      description: step === 0
        ? `初期: ${WAVE_COLS}×${WAVE_ROWS} の膜の中央を高さ1.0まで盛り上げ、初速0で離す。FDTD は u次=2u−u前+c²(上下左右の和−4u)、c=${WAVE_C}(2次元の安定条件 c≦1/√2)。境界は固定(0)。マスの数値は変位の符号付き平方根 sign(u)√|u|(小さな波紋も濃淡で見えるよう強調)`
        : `ステップ${step}: 変位は ${fmt(mn, 3)}〜${fmt(mx, 3)}。波紋が外へ広がり、中央の変位は符号を変えながら振動する。熱拡散と違い、波は形を保って伝わり境界で反射する`,
      values: curr.map((row) => row.map((v) => Math.sign(v) * Math.sqrt(Math.abs(v)))),
      readout: [R("ステップ", step), R("最大変位", fmt(mx, 4)), R("最小変位", fmt(mn, 4)), R("中央の変位", fmt(curr[Math.floor(WAVE_ROWS / 2)][Math.floor(WAVE_COLS / 2)], 4))],
    }));
  };
  snapshot(0);
  for (let step = 1; step <= WAVE_STEPS; step++) {
    const next = numGrid(WAVE_ROWS, WAVE_COLS, (r, c) => {
      if (r === 0 || c === 0 || r === WAVE_ROWS - 1 || c === WAVE_COLS - 1) return 0;
      const lap = curr[r - 1][c] + curr[r + 1][c] + curr[r][c - 1] + curr[r][c + 1] - 4 * curr[r][c];
      return 2 * curr[r][c] - prev[r][c] + WAVE_C * WAVE_C * lap;
    });
    prev = curr;
    curr = next;
    if (step % 6 === 0) snapshot(step);
  }
  frames.push(fieldFrame({
    description: `結論: ${WAVE_STEPS}ステップ後も変位の最大は ${fmt(Math.max(...curr.flat()), 3)} で、エネルギーはほぼ保存されたまま反射を繰り返す。音響・電磁波のシミュレーションで使われる時間領域差分の基本形`,
    values: curr.map((row) => row.map((v) => Math.sign(v) * Math.sqrt(Math.abs(v)))),
    readout: [R("ステップ", WAVE_STEPS), R("最大変位", fmt(Math.max(...curr.flat()), 4)), R("最小変位", fmt(Math.min(...curr.flat()), 4))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// マルチグリッド法: ポアソン方程式を V サイクルで解く(17→9→5→3)
// ---------------------------------------------------------------------------
export const MG_N = 17;
export const MG_DISPLAY_N = 9;
export const MG_CYCLES = 5;
function mgSteps(): FieldFrame[] {
  const levels = [17, 9, 5, 3];
  const mk = (n: number): NumGrid => numGrid(n, n, () => 0);
  const smooth = (u: NumGrid, f: NumGrid, iters: number): void => {
    const n = u.length;
    const h = 1 / (n - 1);
    for (let k = 0; k < iters; k++) {
      for (let r = 1; r < n - 1; r++) {
        for (let c = 1; c < n - 1; c++) {
          u[r][c] = (u[r - 1][c] + u[r + 1][c] + u[r][c - 1] + u[r][c + 1] + h * h * f[r][c]) / 4;
        }
      }
    }
  };
  const residual = (u: NumGrid, f: NumGrid): NumGrid => {
    const n = u.length;
    const h = 1 / (n - 1);
    const res = mk(n);
    for (let r = 1; r < n - 1; r++) {
      for (let c = 1; c < n - 1; c++) {
        res[r][c] = f[r][c] - (4 * u[r][c] - u[r - 1][c] - u[r + 1][c] - u[r][c - 1] - u[r][c + 1]) / (h * h);
      }
    }
    return res;
  };
  const restrict = (res: NumGrid): NumGrid => {
    const n = res.length;
    const m = (n + 1) / 2;
    const out = mk(m);
    for (let r = 1; r < m - 1; r++) {
      for (let c = 1; c < m - 1; c++) {
        const Rr = 2 * r;
        const Cc = 2 * c;
        out[r][c] = (4 * res[Rr][Cc]
          + 2 * (res[Rr - 1][Cc] + res[Rr + 1][Cc] + res[Rr][Cc - 1] + res[Rr][Cc + 1])
          + res[Rr - 1][Cc - 1] + res[Rr - 1][Cc + 1] + res[Rr + 1][Cc - 1] + res[Rr + 1][Cc + 1]) / 16;
      }
    }
    return out;
  };
  const prolongAdd = (u: NumGrid, e: NumGrid): void => {
    const n = u.length;
    const m = e.length;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const fr = r / 2;
        const fc = c / 2;
        const r0 = Math.floor(fr);
        const c0 = Math.floor(fc);
        const r1 = Math.min(m - 1, r0 + 1);
        const c1 = Math.min(m - 1, c0 + 1);
        const tr = fr - r0;
        const tc = fc - c0;
        u[r][c] += (1 - tr) * (1 - tc) * e[r0][c0] + tr * (1 - tc) * e[r1][c0]
          + (1 - tr) * tc * e[r0][c1] + tr * tc * e[r1][c1];
      }
    }
  };
  const vcycle = (u: NumGrid, f: NumGrid, li: number): void => {
    if (li === levels.length - 1) {
      smooth(u, f, 50);
      return;
    }
    smooth(u, f, 2);
    const rc = restrict(residual(u, f));
    const e = mk(levels[li + 1]);
    vcycle(e, rc, li + 1);
    prolongAdd(u, e);
    smooth(u, f, 2);
  };
  const n = MG_N;
  const h = 1 / (n - 1);
  const u = mk(n);
  const f = numGrid(n, n, (r, c) => 2 * Math.PI ** 2 * Math.sin(Math.PI * c * h) * Math.sin(Math.PI * r * h));
  const resNorm = (): number => Math.sqrt(residual(u, f).flat().reduce((s, v) => s + v * v, 0));
  const maxErr = (): number => {
    let err = 0;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        err = Math.max(err, Math.abs(u[r][c] - Math.sin(Math.PI * c * h) * Math.sin(Math.PI * r * h)));
      }
    }
    return err;
  };
  // 表示は17×17の1つおきの節点(=9×9の階層そのもの)だけに間引く。
  // さらに粗い階層の節点位置を線で重ね、細→粗の対応が見えるようにする
  // (破線=5×5の節点を通る線、実線=3×3の節点を通る線)
  const display = (): NumGrid => numGrid(MG_DISPLAY_N, MG_DISPLAY_N, (r, c) => u[r * 2][c * 2]);
  const levelLines: FieldLine[] = [];
  for (const k of [2, 6]) {
    levelLines.push({ x1: k + 0.5, y1: 0, x2: k + 0.5, y2: MG_DISPLAY_N, state: "comparing", dashed: true });
    levelLines.push({ x1: 0, y1: k + 0.5, x2: MG_DISPLAY_N, y2: k + 0.5, state: "comparing", dashed: true });
  }
  levelLines.push({ x1: 4.5, y1: 0, x2: 4.5, y2: MG_DISPLAY_N, state: "pivot" });
  levelLines.push({ x1: 0, y1: 4.5, x2: MG_DISPLAY_N, y2: 4.5, state: "pivot" });
  const frames: FieldFrame[] = [
    fieldFrame({
      lines: levelLines,
      description: `初期: ポアソン方程式 −Δu=2π² sin(πx)sin(πy)(境界0、正解は u=sin(πx)sin(πy))を ${n}×${n} 格子で解く。初期値 u=0、残差ノルム ${fmt(resNorm(), 2)}。Vサイクルは「細かい格子で少し滑らかにする→残差を粗い格子へ移して誤差を解く→戻して補正」を ${levels.join("→")} の階層で繰り返す。表示は1つおきの節点だけに間引いた9×9(第2階層そのもの)で、破線は5×5、実線は3×3の粗い格子の節点を通る線。細かい格子のどのマスが粗い格子の節点に対応するかを示す`,
      values: display(),
      readout: [R("残差ノルム", fmt(resNorm(), 4)), R("正解との最大誤差", fmt(maxErr(), 4))],
    }),
  ];
  for (let cy = 1; cy <= MG_CYCLES; cy++) {
    vcycle(u, f, 0);
    frames.push(fieldFrame({
      description: `Vサイクル${cy}回目: 残差ノルム ${fmt(resNorm(), 4)}、正解との最大誤差 ${fmt(maxErr(), 4)}。細かい格子で消えにくい滑らかな誤差を粗い格子が一気に直すため、1サイクルごとに残差が1桁近く落ちる`,
      values: display(),
      lines: levelLines,
      outlines: [{ r: Math.floor(MG_DISPLAY_N / 2), c: Math.floor(MG_DISPLAY_N / 2), state: "pivot" }],
      readout: [R("Vサイクル", cy), R("残差ノルム", fmt(resNorm(), 6)), R("正解との最大誤差", fmt(maxErr(), 6)), R("u の最大", fmt(Math.max(...u.flat()), 4))],
    }));
  }
  frames.push(fieldFrame({
    description: `結論: ${MG_CYCLES}回のVサイクルで残差ノルムは ${fmt(resNorm(), 6)}、最大誤差 ${fmt(maxErr(), 4)}(離散化誤差の水準)まで下がった。格子を細かくしても反復回数がほぼ増えない O(N) 解法として、大規模シミュレーションの要になる`,
    values: display(),
    lines: levelLines,
    readout: [R("Vサイクル", MG_CYCLES), R("残差ノルム", fmt(resNorm(), 6)), R("正解との最大誤差", fmt(maxErr(), 6))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// クランク–ニコルソン法: 2次元熱方程式を ADI 分割+三重対角解法で大きな刻みで解く
// ---------------------------------------------------------------------------
export const CN_ROWS = 10;
export const CN_COLS = 14;
export const CN_R = 2.0;
export const CN_STEPS = 4;
export function cnInitial(): NumGrid {
  return numGrid(CN_ROWS, CN_COLS, (r, c) => {
    const d2 = ((r - (CN_ROWS - 1) / 2) / 2.4) ** 2 + ((c - (CN_COLS - 1) / 2) / 3.2) ** 2;
    return Math.exp(-d2);
  });
}
/** 三重対角系 (下a・対角b・上c) x = d をトーマス法で解く */
function thomas(a: number[], b: number[], c: number[], d: number[]): number[] {
  const n = d.length;
  const cp = new Array<number>(n).fill(0);
  const dp = new Array<number>(n).fill(0);
  cp[0] = c[0] / b[0];
  dp[0] = d[0] / b[0];
  for (let i = 1; i < n; i++) {
    const m = b[i] - a[i] * cp[i - 1];
    cp[i] = i < n - 1 ? c[i] / m : 0;
    dp[i] = (d[i] - a[i] * dp[i - 1]) / m;
  }
  const x = new Array<number>(n).fill(0);
  x[n - 1] = dp[n - 1];
  for (let i = n - 2; i >= 0; i--) x[i] = dp[i] - cp[i] * x[i + 1];
  return x;
}
function crankNicolsonSteps(): FieldFrame[] {
  let u = cnInitial();
  const frames: FieldFrame[] = [];
  const snapshot = (step: number): void => {
    frames.push(fieldFrame({
      description: step === 0
        ? `初期: ${CN_COLS}×${CN_ROWS} の板の中央に最高1.0の高温の塊、境界0度。クランク–ニコルソンは「今と次の平均」で微分を近似する陰的解法で、無条件安定。ここでは2次元を ADI 分割し、x方向・y方向の三重対角系を交互に解く。刻みは r=${CN_R}(陽的差分の安定限界0.25の8倍)。マスの数値は温度の平方根√u(冷えた後も濃淡が見えるよう強調)`
        : `ステップ${step}: 最高温度 ${fmt(Math.max(...u.flat()), 3)}。大きな刻みでも振動せず滑らかに拡散する。1ステップの計算は三重対角解法(トーマス法)を行と列の本数だけ行う`,
      values: u.map((row) => row.map((v) => Math.sqrt(Math.max(0, v)))),
      readout: [R("ステップ", step), R("最高温度", fmt(Math.max(...u.flat()), 4)), R("r", CN_R)],
    }));
  };
  snapshot(0);
  const half = CN_R / 2;
  for (let step = 1; step <= CN_STEPS; step++) {
    // 半ステップ1: x方向を陰的、y方向を陽的
    const mid = numGrid(CN_ROWS, CN_COLS, () => 0);
    for (let r = 1; r < CN_ROWS - 1; r++) {
      const m = CN_COLS - 2;
      const a = new Array<number>(m).fill(-half);
      const b = new Array<number>(m).fill(1 + 2 * half);
      const c = new Array<number>(m).fill(-half);
      const d = Array.from({ length: m }, (_, i) => {
        const cc = i + 1;
        return half * u[r - 1][cc] + (1 - 2 * half) * u[r][cc] + half * u[r + 1][cc];
      });
      const x = thomas(a, b, c, d);
      for (let i = 0; i < m; i++) mid[r][i + 1] = x[i];
    }
    // 半ステップ2: y方向を陰的、x方向を陽的
    const next = numGrid(CN_ROWS, CN_COLS, () => 0);
    for (let c = 1; c < CN_COLS - 1; c++) {
      const m = CN_ROWS - 2;
      const a = new Array<number>(m).fill(-half);
      const b = new Array<number>(m).fill(1 + 2 * half);
      const cc = new Array<number>(m).fill(-half);
      const d = Array.from({ length: m }, (_, i) => {
        const r = i + 1;
        return half * mid[r][c - 1] + (1 - 2 * half) * mid[r][c] + half * mid[r][c + 1];
      });
      const x = thomas(a, b, cc, d);
      for (let i = 0; i < m; i++) next[i + 1][c] = x[i];
    }
    u = next;
    snapshot(step);
  }
  frames.push(fieldFrame({
    description: `結論: わずか${CN_STEPS}ステップ(r=${CN_R})で最高温度は ${fmt(Math.max(...u.flat()), 3)} まで滑らかに下がった。陽的差分なら同じ時間に約8倍のステップが要る。陰的解法は1ステップが重い代わりに刻みを大きく取れる`,
    values: u.map((row) => row.map((v) => Math.sqrt(Math.max(0, v)))),
    readout: [R("ステップ", CN_STEPS), R("最高温度", fmt(Math.max(...u.flat()), 4)), R("r", CN_R)],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// ベルレ積分: 中心重力の周りを回る粒子群の軌跡密度
// ---------------------------------------------------------------------------
export const VERLET_ROWS = 11;
export const VERLET_COLS = 15;
export const VERLET_PARTICLES = 15;
export const VERLET_SCALE = 0.85;
export const VERLET_DT = 0.01;
export const VERLET_STEPS = 4800;
export const VERLET_MU = 40;
type Particle = { x: number; y: number; px: number; py: number };
export function verletInitial(): Particle[] {
  const out: Particle[] = [];
  for (let i = 0; i < VERLET_PARTICLES; i++) {
    const ring = i % 3;
    const radius = 3.2 + ring * 1.7;
    const ang = (i / VERLET_PARTICLES) * Math.PI * 2 + ring * 0.7;
    const x = Math.cos(ang) * radius;
    const y = Math.sin(ang) * radius * 0.72;
    const speed = Math.sqrt(VERLET_MU / radius) * (0.92 + 0.05 * ring);
    const vx = -Math.sin(ang) * speed;
    const vy = Math.cos(ang) * speed * 0.72;
    out.push({ x, y, px: x - vx * VERLET_DT, py: y - vy * VERLET_DT });
  }
  return out;
}
function verletSteps(): FieldFrame[] {
  const particles = verletInitial();
  const accel = (x: number, y: number): [number, number] => {
    const r2 = x * x + y * y + 0.25;
    const s = -VERLET_MU / (r2 * Math.sqrt(r2));
    return [s * x, s * y];
  };
  const energy = (): number => {
    let e = 0;
    for (const p of particles) {
      const [ax, ay] = accel(p.x, p.y);
      const vx = (p.x - p.px) / VERLET_DT + (ax * VERLET_DT) / 2;
      const vy = (p.y - p.py) / VERLET_DT + (ay * VERLET_DT) / 2;
      e += 0.5 * (vx * vx + vy * vy) - VERLET_MU / Math.sqrt(p.x * p.x + p.y * p.y + 0.25);
    }
    return e;
  };
  const counts = numGrid(VERLET_ROWS, VERLET_COLS, () => 0);
  const frames: FieldFrame[] = [];
  const e0 = energy();
  const snapshot = (step: number): void => {
    frames.push(fieldFrame({
      description: step === 0
        ? `初期: 中心の重力源(μ=${VERLET_MU}、近距離の発散を避ける軟化0.25入り)の周りに粒子${VERLET_PARTICLES}個を3つの輪に配置。ベルレ積分は速度を持たず「現在と1つ前の位置」から次を決める: x次=2x−x前+a(x)dt²、dt=${VERLET_DT}。マスの濃淡は軌跡の訪問回数 log(1+回数)`
        : `ステップ${step}(時刻 ${fmt(step * VERLET_DT, 1)}): 全エネルギー ${fmt(energy(), 3)}(初期 ${fmt(e0, 3)})。軌跡は輪状の帯に収まり、エネルギーはほぼ保存される。時間反転対称性が長期の安定性を生む`,
      values: clone(counts.map((row) => row.map((n) => Math.log1p(n)))),
      points: [
        { x: VERLET_COLS / 2, y: VERLET_ROWS / 2, state: "pivot" as StateColorKey, label: "重力源" },
        ...particles.map((p) => ({
          x: VERLET_COLS / 2 + p.x * VERLET_SCALE,
          y: VERLET_ROWS / 2 + p.y * VERLET_SCALE,
          state: "comparing" as StateColorKey,
        })),
      ],
      readout: [R("ステップ", step), R("全エネルギー", fmt(energy(), 4)), R("初期エネルギー", fmt(e0, 4))],
    }));
  };
  snapshot(0);
  for (let step = 1; step <= VERLET_STEPS; step++) {
    for (const p of particles) {
      const [ax, ay] = accel(p.x, p.y);
      const nx = 2 * p.x - p.px + ax * VERLET_DT * VERLET_DT;
      const ny = 2 * p.y - p.py + ay * VERLET_DT * VERLET_DT;
      p.px = p.x;
      p.py = p.y;
      p.x = nx;
      p.y = ny;
      const c = clamp(Math.floor(VERLET_COLS / 2 + p.x * VERLET_SCALE), 0, VERLET_COLS - 1);
      const r = clamp(Math.floor(VERLET_ROWS / 2 + p.y * VERLET_SCALE), 0, VERLET_ROWS - 1);
      counts[r][c]++;
    }
    if (step % 600 === 0) snapshot(step);
  }
  frames.push(fieldFrame({
    description: `結論: ${VERLET_STEPS}ステップ後も全エネルギーは ${fmt(energy(), 3)}(初期 ${fmt(e0, 3)}、ずれ ${fmt(Math.abs(energy() - e0), 4)})で、粒子は軌道から外れていない。分子動力学やゲーム物理で標準的に使われる理由がこの長期安定性`,
    values: clone(counts.map((row) => row.map((n) => Math.log1p(n)))),
    points: [{ x: VERLET_COLS / 2, y: VERLET_ROWS / 2, state: "settled", label: "重力源" }],
    readout: [R("ステップ", VERLET_STEPS), R("全エネルギー", fmt(energy(), 4)), R("エネルギーのずれ", fmt(Math.abs(energy() - e0), 5))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// Barnes–Hut法: 四分木で遠方の粒子群を重心1点にまとめて重力を近似する
// ---------------------------------------------------------------------------
export const BH_ROWS = 9;
export const BH_COLS = 13;
export const BH_TARGET = { x: 6.5, y: 7.5 };
export const BH_PARTICLES = 420;
export const BH_SEED = 123;
export const BH_THETAS = [1.2, 0.8, 0.55, 0.35, 0.2];
export type BhParticle = { x: number; y: number };
export function bhParticles(): BhParticle[] {
  const rng = makeLcg(BH_SEED);
  const gauss = (): number => {
    const u1 = Math.max(1e-9, rng());
    const u2 = rng();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };
  const centers: [number, number][] = [[4, 4], [9, 5], [7, 2.5]];
  return Array.from({ length: BH_PARTICLES }, (_, i) => {
    const [cx, cy] = centers[i % centers.length];
    return { x: clamp(cx + gauss() * 1.4, 0.2, BH_COLS - 0.2), y: clamp(cy + gauss() * 1.2, 0.2, BH_ROWS - 0.2) };
  });
}
type BhNode = {
  x0: number; y0: number; size: number; mass: number; cx: number; cy: number;
  children: BhNode[] | null; particle: BhParticle | null;
};
function bhBuild(particles: BhParticle[], x0: number, y0: number, size: number): BhNode {
  const mass = particles.length;
  const cx = mass ? particles.reduce((s, p) => s + p.x, 0) / mass : x0 + size / 2;
  const cy = mass ? particles.reduce((s, p) => s + p.y, 0) / mass : y0 + size / 2;
  if (mass <= 1 || size < 0.4) return { x0, y0, size, mass, cx, cy, children: null, particle: particles[0] ?? null };
  const half = size / 2;
  const quads: BhParticle[][] = [[], [], [], []];
  for (const p of particles) {
    const qi = (p.y >= y0 + half ? 2 : 0) + (p.x >= x0 + half ? 1 : 0);
    quads[qi].push(p);
  }
  const children = quads.map((q, i) => bhBuild(q, x0 + (i % 2) * half, y0 + Math.floor(i / 2) * half, half));
  return { x0, y0, size, mass, cx, cy, children, particle: null };
}
function barnesHutSteps(): FieldFrame[] {
  const particles = bhParticles();
  const counts = numGrid(BH_ROWS, BH_COLS, () => 0);
  for (const p of particles) counts[clamp(Math.floor(p.y), 0, BH_ROWS - 1)][clamp(Math.floor(p.x), 0, BH_COLS - 1)]++;
  const density = counts.map((row) => row.map((n) => Math.log1p(n)));
  const target = BH_TARGET;
  const rootSize = 16;
  const tree = bhBuild(particles, -1.5, -3.5, rootSize);
  const direct = (): [number, number] => {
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
    return [fx, fy];
  };
  const [dfx, dfy] = direct();
  const frames: FieldFrame[] = [
    fieldFrame({
      description: `初期: 粒子${BH_PARTICLES}個が3つの塊を作っている(マスの濃淡は粒子密度 log(1+個数)、シード${BH_SEED})。対象点(行${target.y},列${target.x})が受ける重力を、四分木で近似する。力には軟化0.1が入っており、辺0.4未満の葉はθによらず重心の1点で代表させる。全粒子との直接計算は ${BH_PARTICLES} 回の相互作用で、力は (${fmt(dfx, 4)}, ${fmt(dfy, 4)})`,
      values: clone(density),
      points: [{ x: target.x, y: target.y, state: "pivot", label: "対象" }],
      readout: [R("粒子数", BH_PARTICLES), R("直接計算の相互作用", BH_PARTICLES), R("直接計算の力 fx / fy", `${fmt(dfx, 5)} / ${fmt(dfy, 5)}`)],
    }),
  ];
  for (const theta of BH_THETAS) {
    let fx = 0;
    let fy = 0;
    let interactions = 0;
    const boxes: FieldLine[] = [];
    const visit = (node: BhNode): void => {
      if (node.mass === 0) return;
      const dx = node.cx - target.x;
      const dy = node.cy - target.y;
      const dist = Math.hypot(dx, dy);
      const isLeaf = node.children === null;
      if (isLeaf || node.size / Math.max(dist, 1e-9) < theta) {
        const r2 = dx * dx + dy * dy + 0.1;
        const s = node.mass / (r2 * Math.sqrt(r2));
        fx += s * dx;
        fy += s * dy;
        interactions++;
        if (node.size >= 2 && node.size <= 8) {
          boxes.push(
            { x1: node.x0, y1: node.y0, x2: node.x0 + node.size, y2: node.y0, state: "comparing" },
            { x1: node.x0 + node.size, y1: node.y0, x2: node.x0 + node.size, y2: node.y0 + node.size, state: "comparing" },
            { x1: node.x0 + node.size, y1: node.y0 + node.size, x2: node.x0, y2: node.y0 + node.size, state: "comparing" },
            { x1: node.x0, y1: node.y0 + node.size, x2: node.x0, y2: node.y0, state: "comparing" },
          );
        }
        return;
      }
      for (const child of node.children as BhNode[]) visit(child);
    };
    visit(tree);
    const err = Math.hypot(fx - dfx, fy - dfy) / Math.hypot(dfx, dfy);
    frames.push(fieldFrame({
      description: `θ=${theta}: セルの一辺/距離 < θ のセルは重心の1点として扱う(枠は辺2以上の採用セルだけ。細かいセルは枠を省く)。相互作用は ${interactions} 回(直接計算の ${fmt((interactions / BH_PARTICLES) * 100, 1)}%)、力は (${fmt(fx, 4)}, ${fmt(fy, 4)})、相対誤差 ${fmt(err * 100, 2)}%`,
      values: clone(density),
      lines: boxes,
      points: [{ x: target.x, y: target.y, state: "pivot", label: "対象" }],
      arrows: [{ x: target.x, y: target.y, dx: (fx / Math.hypot(fx, fy)) * 1.8, dy: (fy / Math.hypot(fx, fy)) * 1.8, state: "settled" }],
      readout: [R("θ", theta), R("相互作用の回数", interactions), R("近似の力 fx / fy", `${fmt(fx, 5)} / ${fmt(fy, 5)}`), R("相対誤差", `${fmt(err * 100, 3)}%`)],
    }));
  }
  frames.push(fieldFrame({
    description: `結論: θを小さくするほど誤差は減るが相互作用は増える。θ=0.5〜0.7 前後が精度と速度の定番の妥協で、全粒子分を合わせると平均的には O(N²) が O(N log N) になる(分布が偏ると悪化する)。銀河シミュレーションの標準手法`,
    values: clone(density),
    points: [{ x: target.x, y: target.y, state: "settled", label: "対象" }],
    readout: [R("粒子数", BH_PARTICLES), R("直接計算の力 fx / fy", `${fmt(dfx, 5)} / ${fmt(dfy, 5)}`)],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// 格子ボルツマン法(D2Q9): 円柱まわりの流れ。値は流速の大きさ
// ---------------------------------------------------------------------------
export const LBM_ROWS = 18;
export const LBM_COLS = 32;
export const LBM_TAU = 0.6;
export const LBM_FORCE = 0.0005;
export const LBM_STEPS = 1000;
export const LBM_CYLINDER = { r: 9, c: 8, radius: 3 };
const LBM_E: [number, number][] = [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]];
const LBM_W = [4 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 36, 1 / 36, 1 / 36, 1 / 36];
const LBM_OPP = [0, 3, 4, 1, 2, 7, 8, 5, 6];
export function lbmSolid(r: number, c: number): boolean {
  return r === 0 || r === LBM_ROWS - 1
    || (c - LBM_CYLINDER.c) ** 2 + (r - LBM_CYLINDER.r) ** 2 <= LBM_CYLINDER.radius ** 2;
}
function lbmSteps(): FieldFrame[] {
  type Dist = number[][][]; // [r][c][9]
  let f: Dist = Array.from({ length: LBM_ROWS }, () =>
    Array.from({ length: LBM_COLS }, () => [...LBM_W]));
  const feq = (rho: number, ux: number, uy: number, i: number): number => {
    const eu = LBM_E[i][0] * ux + LBM_E[i][1] * uy;
    return LBM_W[i] * rho * (1 + 3 * eu + 4.5 * eu * eu - 1.5 * (ux * ux + uy * uy));
  };
  const macro = (): { speed: NumGrid; mass: number; maxSpeed: number } => {
    const speed = numGrid(LBM_ROWS, LBM_COLS, () => 0);
    let mass = 0;
    let maxSpeed = 0;
    for (let r = 0; r < LBM_ROWS; r++) {
      for (let c = 0; c < LBM_COLS; c++) {
        let rho = 0;
        let mx = 0;
        let my = 0;
        for (let i = 0; i < 9; i++) {
          rho += f[r][c][i];
          mx += LBM_E[i][0] * f[r][c][i];
          my += LBM_E[i][1] * f[r][c][i];
        }
        if (!lbmSolid(r, c)) mass += rho;
        if (!lbmSolid(r, c) && rho > 0) {
          speed[r][c] = Math.hypot(mx / rho, my / rho);
          maxSpeed = Math.max(maxSpeed, speed[r][c]);
        }
      }
    }
    return { speed, mass, maxSpeed };
  };
  const frames: FieldFrame[] = [];
  const snapshot = (step: number): void => {
    const { speed, mass, maxSpeed } = macro();
    const upstream = speed[LBM_CYLINDER.r][2];
    const wake = speed[LBM_CYLINDER.r][LBM_CYLINDER.c + 9];
    frames.push(fieldFrame({
      description: step === 0
        ? `初期: ${LBM_COLS}×${LBM_ROWS} の流路(上下は壁、左右は周期境界)に半径${LBM_CYLINDER.radius}の円柱。D2Q9 は各格子点で9方向の粒子分布を持ち、衝突(BGK、緩和時間 τ=${LBM_TAU})と移流を繰り返す。外力 ${LBM_FORCE} で右向きに駆動。マスの数値は流速の大きさ(固体は0)`
        : `ステップ${step}: 最大流速 ${fmt(maxSpeed, 3)}、上流の流速 ${fmt(upstream, 3)} に対して円柱の後ろ(後流)は ${fmt(wake, 3)} と遅い。全質量 ${fmt(mass, 2)} は保存される`,
      values: clone(speed),
      outlines: Array.from({ length: LBM_ROWS }, (_, r) =>
        Array.from({ length: LBM_COLS }, (_, c) => (lbmSolid(r, c) ? { r, c, state: "idle" as StateColorKey } : null)),
      ).flat().filter((x): x is FieldOutline => x !== null),
      readout: [R("ステップ", step), R("最大流速", fmt(maxSpeed, 4)), R("上流の流速", fmt(upstream, 4)), R("後流の流速", fmt(wake, 4)), R("全質量", fmt(mass, 3))],
    }));
  };
  snapshot(0);
  let nf: Dist = Array.from({ length: LBM_ROWS }, () =>
    Array.from({ length: LBM_COLS }, () => new Array<number>(9).fill(0)));
  for (let step = 1; step <= LBM_STEPS; step++) {
    for (const row of nf) for (const cell of row) cell.fill(0);
    for (let r = 0; r < LBM_ROWS; r++) {
      for (let c = 0; c < LBM_COLS; c++) {
        if (lbmSolid(r, c)) continue;
        let rho = 0;
        let mx = 0;
        let my = 0;
        for (let i = 0; i < 9; i++) {
          rho += f[r][c][i];
          mx += LBM_E[i][0] * f[r][c][i];
          my += LBM_E[i][1] * f[r][c][i];
        }
        const ux = mx / rho + (LBM_TAU * LBM_FORCE) / rho;
        const uy = my / rho;
        for (let i = 0; i < 9; i++) {
          const post = f[r][c][i] - (f[r][c][i] - feq(rho, ux, uy, i)) / LBM_TAU;
          const nc = (c + LBM_E[i][0] + LBM_COLS) % LBM_COLS;
          const nr = r + LBM_E[i][1];
          if (nr < 0 || nr >= LBM_ROWS || lbmSolid(nr, nc)) nf[r][c][LBM_OPP[i]] += post;
          else nf[nr][nc][i] += post;
        }
      }
    }
    [f, nf] = [nf, f];
    if (step % 200 === 0) snapshot(step);
  }
  const { speed, mass, maxSpeed } = macro();
  frames.push(fieldFrame({
    description: `結論: ${LBM_STEPS}ステップで定常な流れになり、円柱の脇で加速(最大 ${fmt(maxSpeed, 3)})、後ろに遅い後流ができた。壁・円柱では跳ね返り(バウンスバック)だけで境界条件が済み、並列化も容易なのが格子ボルツマン法の強み`,
    values: clone(speed),
    readout: [R("ステップ", LBM_STEPS), R("最大流速", fmt(maxSpeed, 4)), R("後流の流速", fmt(speed[LBM_CYLINDER.r][LBM_CYLINDER.c + 9], 4)), R("全質量", fmt(mass, 3))],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// Potts模型(モンテカルロ): q=4 状態のドメインが粗大化する
// ---------------------------------------------------------------------------
export const POTTS_ROWS = 16;
export const POTTS_COLS = 24;
export const POTTS_Q = 4;
export const POTTS_T = 0.7;
export const POTTS_SEED = 5;
export const POTTS_SWEEPS = 60;
export function pottsInitial(): NumGrid {
  const rng = makeLcg(POTTS_SEED);
  return numGrid(POTTS_ROWS, POTTS_COLS, () => Math.floor(rng() * POTTS_Q));
}
function pottsSteps(): FieldFrame[] {
  const g = pottsInitial();
  const rng = makeLcg(POTTS_SEED + 1000);
  const energy = (): number => {
    let e = 0;
    for (let r = 0; r < POTTS_ROWS; r++) {
      for (let c = 0; c < POTTS_COLS; c++) {
        if (g[r][c] === g[r][(c + 1) % POTTS_COLS]) e--;
        if (g[r][c] === g[(r + 1) % POTTS_ROWS][c]) e--;
      }
    }
    return e;
  };
  const frames: FieldFrame[] = [];
  const snapshot = (sweep: number, accepted: number): void => {
    const cnt = new Array<number>(POTTS_Q).fill(0);
    g.flat().forEach((v) => { cnt[v]++; });
    frames.push(fieldFrame({
      description: sweep === 0
        ? `初期: ${POTTS_COLS}×${POTTS_ROWS} 格子に ${POTTS_Q} 状態をランダム配置(シード${POTTS_SEED})、エネルギー ${energy()}。隣と同じ状態だとエネルギーが下がる模型で、温度 T=${POTTS_T} のメトロポリス法で状態変更を提案する。周期境界`
        : `${sweep}スイープ: エネルギー ${energy()}、状態ごとの個数 ${cnt.join(" / ")}、直前のスイープで受理された変更は ${accepted} 回。同じ状態のドメインが育ち、境界が縮んでいく(粗大化)`,
      values: clone(g),
      readout: [R("スイープ", sweep), R("エネルギー", energy()), R("受理された変更(直前)", accepted)],
    }));
  };
  snapshot(0, 0);
  for (let sweep = 1; sweep <= POTTS_SWEEPS; sweep++) {
    let accepted = 0;
    for (let trial = 0; trial < POTTS_ROWS * POTTS_COLS; trial++) {
      const r = Math.floor(rng() * POTTS_ROWS);
      const c = Math.floor(rng() * POTTS_COLS);
      const cur = g[r][c];
      const next = Math.floor(rng() * POTTS_Q);
      if (next === cur) continue;
      let sameCur = 0;
      let sameNext = 0;
      for (const [dr, dc] of DIRS4) {
        const nv = g[(r + dr + POTTS_ROWS) % POTTS_ROWS][(c + dc + POTTS_COLS) % POTTS_COLS];
        if (nv === cur) sameCur++;
        if (nv === next) sameNext++;
      }
      const dE = sameCur - sameNext; // E = -Σ δ の変化
      if (dE <= 0 || rng() < Math.exp(-dE / POTTS_T)) {
        g[r][c] = next;
        accepted++;
      }
    }
    if (sweep % 10 === 0) snapshot(sweep, accepted);
  }
  frames.push(fieldFrame({
    description: `結論: ${POTTS_SWEEPS}スイープでエネルギー ${energy()} まで下がり、大きなドメインが残った。イジング模型(q=2)の一般化で、結晶粒の成長や画像分割の事前分布など「隣とそろいたい」系の模型になる`,
    values: clone(g),
    readout: [R("スイープ", POTTS_SWEEPS), R("エネルギー", energy())],
  }));
  return frames;
}

// ---------------------------------------------------------------------------
// レジストリとメタ情報
// ---------------------------------------------------------------------------
/**
 * 最終フレームに「確定」の枠を付ける。値の濃淡だけの図は、状態種別が「待機」になって
 * HUD・タイムラインで結果と読めないため、最大値のマスを確定色の枠で示す。
 */
function withFinalMark(fn: () => FieldFrame[]): () => FieldFrame[] {
  return () => {
    const frames = fn();
    const last = frames[frames.length - 1];
    const hasState = [...last.outlines, ...last.arrows, ...last.points].some((e) => e.state !== "idle");
    if (hasState) return frames;
    let best = { r: 0, c: 0, v: -Infinity };
    last.values.forEach((row, r) => row.forEach((v, c) => {
      if (v !== null && v > best.v) best = { r, c, v };
    }));
    frames[frames.length - 1] = {
      ...last,
      outlines: [...last.outlines, { r: best.r, c: best.c, state: "settled" }],
    };
    return frames;
  };
}

const B08_RAW: Record<string, () => FieldFrame[]> = {
  "cyclic-cellular-automaton": cyclicSteps,
  "greenberg-hastings-model": ghSteps,
  "turmite": turmiteSteps,
  "diffusion-limited-aggregation": dlaSteps,
  "eden-growth-model": edenSteps,
  "ballistic-deposition": ballisticSteps,
  "kuramoto-model": kuramotoSteps,
  "logistic-map": logisticSteps,
  "henon-map": henonSteps,
  "lorenz-system": lorenzSteps,
  "fitzhugh-nagumo-model": fhnSteps,
  "reaction-diffusion-gray-scott": grayScottSteps,
  "heat-equation-finite-difference": heatSteps,
  "wave-equation-fdtd": waveSteps,
  "multigrid-method": mgSteps,
  "crank-nicolson-method": crankNicolsonSteps,
  "verlet-integration": verletSteps,
  "barnes-hut-simulation": barnesHutSteps,
  "lattice-boltzmann-method": lbmSteps,
  "potts-model-monte-carlo": pottsSteps,
};

export const ZUKAN4_B08_VISUALIZERS: Record<string, () => FieldFrame[]> = Object.fromEntries(
  Object.entries(B08_RAW).map(([id, fn]) => [id, withFinalMark(fn)]),
);

export const ZUKAN4_B08_META: Record<string, FieldMeta> = {
  "cyclic-cellular-automaton": meta([`${CYCLIC_COLS}×${CYCLIC_ROWS}`, `${CYCLIC_STATES}状態`, "8近傍・周期境界", `シード${CYCLIC_SEED}`], 0, CYCLIC_STATES - 1, "セルの状態", 0, LEG_STD, { overwrites: true }),
  "greenberg-hastings-model": meta([`${GH_COLS}×${GH_ROWS}`, "静止0/興奮1/不応2", "4近傍・周期境界", `シード${GH_SEED}`], 0, 2, "セルの状態", 0, [["pivot", "興奮しているセル"]], { overwrites: true }),
  "turmite": meta([`${TURMITE_COLS}×${TURMITE_ROWS} トーラス`, `規則${TURMITE_RULE}`, `${TURMITE_STEPS}歩`], 0, 2, "マスの色(状態)", 0, [["pivot", "アリの現在位置"], ["settled", "最終位置"]], { overwrites: true }),
  "diffusion-limited-aggregation": meta([`${DLA_COLS}×${DLA_ROWS}`, `粒子${DLA_PARTICLES}個`, `シード${DLA_SEED}`], 0, DLA_PARTICLES, "付着した順番(0=空)", 0, [["pivot", "種粒子"], ["settled", "種粒子"]], { overwrites: true }),
  "eden-growth-model": meta([`${EDEN_COLS}×${EDEN_ROWS}`, `${EDEN_CELLS}マス`, `シード${EDEN_SEED}`], 0, EDEN_CELLS, "占有した順番(0=空)", 0, [["comparing", "境界候補"], ["settled", "種"]], { overwrites: true }),
  "ballistic-deposition": meta([`幅${BALLISTIC_COLS}列`, `粒子${BALLISTIC_PARTICLES}個`, `シード${BALLISTIC_SEED}`], 0, BALLISTIC_PARTICLES, "堆積した順番(0=空)", 0, LEG_STD, { overwrites: true }),
  "kuramoto-model": meta([`${KURAMOTO_COLS}×${KURAMOTO_ROWS} 振動子`, `K=${KURAMOTO_K}`, "隣接結合・周期境界"], 0, KURAMOTO_SECTORS - 1, "位相の区間(1区間=π/4)", 0, [["comparing", "位相の向き"], ["settled", "位相の向き(最終)"]], { overwrites: true }),
  "logistic-map": meta([`r=${LOGISTIC_R_MIN}〜${LOGISTIC_R_MAX}`, "分岐図(密度)", `各列${LOGISTIC_ITERATES}回反復`], 0, 1, "訪問密度(√正規化)", 2, [["comparing", "いま計算した列"]], { overwrites: true, axisLabel: { x: "r", y: "x" } }),
  "henon-map": meta([`a=${HENON_A}`, `b=${HENON_B}`, `${HENON_ITERATES}回反復`], 0, 7.2, "訪問回数 log(1+n)", 1, LEG_STD, { overwrites: true, axisLabel: { x: "x", y: "y" } }),
  "lorenz-system": meta([`σ=${LORENZ_SIGMA}`, `ρ=${LORENZ_RHO}`, "β=8/3", "RK4"], 0, 6.6, "訪問回数 log(1+n)", 1, LEG_STD, { overwrites: true, axisLabel: { x: "x", y: "z" } }),
  "fitzhugh-nagumo-model": meta(["相平面 u-v", `ε=${FHN_EPS}`, "ヌルクライン付き"], 0, 1.6, "|du/dt| の log(1+値)", 1, [["comparing", "uヌルクライン"], ["pivot", "軌道と現在位置"], ["settled", "静止点"]], { overwrites: true, axisLabel: { x: "u", y: "v" } }),
  "reaction-diffusion-gray-scott": meta([`${GS_COLS}×${GS_ROWS}`, `F=${GS_F}`, `k=${GS_K}`, "周期境界"], 0, 0.45, "V の濃度", 2, LEG_STD, { overwrites: true }),
  "heat-equation-finite-difference": meta([`${HEAT_COLS}×${HEAT_ROWS}`, `r=${HEAT_R}`, "境界0度"], 0, 1, "温度の平方根 √u", 1, LEG_STD, { overwrites: true }),
  "wave-equation-fdtd": meta([`${WAVE_COLS}×${WAVE_ROWS}`, `c=${WAVE_C}`, "境界固定"], -0.65, 1, "変位の符号付き平方根", 1, LEG_STD, { overwrites: true }),
  "multigrid-method": meta([`${MG_N}×${MG_N}を${MG_DISPLAY_N}×${MG_DISPLAY_N}表示`, "Vサイクル 17→9→5→3", "ポアソン方程式"], 0, 1.05, "解 u", 1, [["comparing", "5×5の節点を通る線(破線)"], ["pivot", "3×3の節点を通る線・中心"]], { overwrites: true }),
  "crank-nicolson-method": meta([`${CN_COLS}×${CN_ROWS}`, `r=${CN_R}`, "ADI分割+トーマス法"], 0, 1, "温度の平方根 √u", 1, LEG_STD, { overwrites: true }),
  "verlet-integration": meta([`粒子${VERLET_PARTICLES}個`, `dt=${VERLET_DT}`, "中心重力"], 0, 8.5, "軌跡の訪問回数 log(1+n)", 0, [["comparing", "粒子"], ["pivot", "重力源"], ["settled", "重力源"]], { overwrites: true }),
  "barnes-hut-simulation": meta([`粒子${BH_PARTICLES}個`, "四分木", `θ=${BH_THETAS.join("/")}`], 0, 3.4, "粒子密度 log(1+n)", 1, [["comparing", "採用したセル(辺2以上)"], ["pivot", "対象点"], ["settled", "力の向き"]], { overwrites: true }),
  "lattice-boltzmann-method": meta([`${LBM_COLS}×${LBM_ROWS}`, "D2Q9", `τ=${LBM_TAU}`, "円柱まわり"], 0, 0.16, "流速の大きさ", 3, [["idle", "壁・円柱(固体)"]], { overwrites: true }),
  "potts-model-monte-carlo": meta([`${POTTS_COLS}×${POTTS_ROWS}`, `q=${POTTS_Q}`, `T=${POTTS_T}`, "周期境界"], 0, POTTS_Q - 1, "状態", 0, LEG_STD, { overwrites: true }),
};

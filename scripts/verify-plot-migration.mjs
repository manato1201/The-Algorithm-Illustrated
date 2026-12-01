// 関数のグラフ(plot)へ移した 12 件(二分法・割線法・三分探索・オイラー法・ルンゲ=クッタ法・台形則・シンプソンの公式・
// 山登り法・タブーサーチ・トンプソンサンプリング・ウィルソンスコア区間・中点変位法)の検証。verify-figure-kinds.mjs から呼ばれる。
// どのチェックも、可視化コードを信頼せず、このファイルで独立に書いた参照計算(閉じた式・別に書いた乱数・総当たり)とフレームを突き合わせる。

import * as PLOT from "../src/lib/plot-visualizers.ts";
import * as VK from "../src/lib/visual-kind.ts";
import { SEARCH_VISUALIZERS } from "../src/lib/search-visualizers.ts";
import { BAR_VISUALIZERS } from "../src/lib/bar-visualizers.ts";
import { BANDIT_PROBS } from "../src/lib/estimate-visualizers.ts";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const near = (a, b, tol = 1e-12) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

/** 別に書いた乱数(Numerical Recipes の LCG)。ライブラリは Math.imul、こちらは BigInt で計算する。 */
function refLcg(seed) {
  let s = BigInt(seed >>> 0);
  return () => {
    s = (1664525n * s + 1013904223n) % 4294967296n;
    return Number(s) / 4294967296;
  };
}

export const MIGRATED_IDS = [
  "bisection-method", "secant-method", "ternary-search", "eulers-method", "runge-kutta-method", "trapezoidal-rule",
  "simpsons-rule", "hill-climbing", "tabu-search", "thompson-sampling", "wilson-score-interval", "midpoint-displacement",
];

const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
/** Beta(a, b) の密度(a, b は整数): p^(a−1)(1−p)^(b−1)·(a+b−1)! / ((a−1)!(b−1)!)。ガンマ関数を使わない別の式。 */
const betaRef = (p, a, b) => (p ** (a - 1) * (1 - p) ** (b - 1) * fact(a + b - 1)) / (fact(a - 1) * fact(b - 1));

export function runPlotMigrationChecks({ check, section }) {
  section("plot へ移した 12 件: 古い棒グラフ版の除去と、独立に計算した正解との照合");

  // ---- 全件共通: 登録の移動・軸の範囲 ----
  check("12 件: すべて PLOT_VISUALIZERS・PLOT_META にあり、種類は plot", MIGRATED_IDS.every((id) => id in PLOT.PLOT_VISUALIZERS && id in PLOT.PLOT_META && VK.visualKindOf(id) === "plot"));
  check(
    "12 件: 古い棒グラフ版(SEARCH_VISUALIZERS・BAR_VISUALIZERS)に残っていない",
    MIGRATED_IDS.every((id) => !(id in SEARCH_VISUALIZERS) && !(id in BAR_VISUALIZERS)),
    MIGRATED_IDS.filter((id) => id in SEARCH_VISUALIZERS || id in BAR_VISUALIZERS).join(","),
  );
  for (const id of MIGRATED_IDS) {
    const frames = PLOT.PLOT_VISUALIZERS[id]();
    const m = PLOT.PLOT_META[id];
    const inY = (y) => y >= m.y.min - 1e-9 && y <= m.y.max + 1e-9;
    check(`${id}: 点が縦軸の範囲 [${m.y.min}, ${m.y.max}] の中(描かれずに消えない)`, frames.every((f) => f.points.every((p) => inY(p.y))));
    check(`${id}: 曲線の標本の座標が有限`, frames.every((f) => f.curves.every((c) => c.points.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y)))));
    check(`${id}: 区間の帯の x が固定の軸の範囲内`, frames.every((f) => f.ribbons.every((r) => r.points.every(([x, lo, hi]) => x >= m.x.min - 1e-9 && x <= m.x.max + 1e-9 && lo <= hi)) && f.bands.every((b) => b.x0 <= b.x1 && b.x0 >= m.x.min - 1e-9 && b.x1 <= m.x.max + 1e-9)));
    check(`${id}: 面積の点の x が軸の範囲内`, frames.every((f) => f.areas.every((a) => a.points.every(([x]) => x >= m.x.min - 1e-9 && x <= m.x.max + 1e-9))));
    check(`${id}: ラベルを付けた曲線の labelAt が軸の範囲内`, frames.every((f) => f.curves.every((c) => c.labelAt === undefined || (c.labelAt >= m.x.min && c.labelAt <= m.x.max))));
  }

  // ---- 二分法 ----
  {
    const id = "bisection-method";
    const { frames, steps, widths, root } = PLOT.bisectionRun();
    const f = (x) => x * x - 2;
    // 別に書いた二分法(中点の符号だけを見る)
    let a = 0;
    let b = 3;
    const ref = [];
    while (b - a >= 1e-3) {
      const m = (a + b) / 2;
      ref.push({ a, b, m, left: f(a) * f(m) < 0 });
      if (f(a) * f(m) < 0) b = m;
      else a = m;
    }
    check(`${id}: ${steps.length} 回の中点・残した側が、別に書いたループ(符号 f(a)·f(m) < 0)と一致`, steps.length === ref.length && steps.every((s, i) => s.a === ref[i].a && s.b === ref[i].b && s.m === ref[i].m && s.keepLeft === ref[i].left));
    check(`${id}: 区間の幅が毎回ちょうど半分(3/2ᵏ)で、フレーム数は 2×反復+2`, widths.every((w, k) => w === 3 / 2 ** k) && frames.length === 2 * steps.length + 2);
    check(`${id}: 毎回の区間の両端で f の符号が違う(根を挟んでいる)`, steps.every((s) => f(s.a) * f(s.b) < 0));
    check(`${id}: 根の近似が √2 から 区間の幅(1e-3)以内(誤差 ${Math.abs(root - Math.SQRT2).toExponential(2)})`, Math.abs(root - Math.SQRT2) < 1e-3);
    check(`${id}: 最後の区間が √2 を含む`, (() => { const s = steps.at(-1); const lo = s.keepLeft ? s.a : s.m; const hi = s.keepLeft ? s.m : s.b; return lo <= Math.SQRT2 && Math.SQRT2 <= hi; })());
    const newton = PLOT.PLOT_VISUALIZERS["newton-method"]();
    check(`${id}: ニュートン法と同じ関数(曲線の標本が完全に一致)・同じ表示範囲`, same(frames[0].curves[0].points, newton[0].curves[0].points) && same(PLOT.PLOT_META[id].x, PLOT.PLOT_META["newton-method"].x) && same(PLOT.PLOT_META[id].y, PLOT.PLOT_META["newton-method"].y));
    const bandFrames = frames.filter((fr) => fr.description.includes("中点 m"));
    check(`${id}: 中点の計算のフレームで、帯 [a, b] と目印 a・b・m が、反復の値と一致`, bandFrames.length === steps.length && bandFrames.every((fr, i) => {
      const band = fr.bands.find((x) => x.id === "ab");
      const mk = Object.fromEntries(fr.markers.map((x) => [x.id, x.x]));
      return band.x0 === ref[i].a && band.x1 === ref[i].b && mk.a === ref[i].a && mk.b === ref[i].b && mk.m === ref[i].m;
    }));
    const last = frames.at(-1);
    check(`${id}: 最後のフレームの幅のパネルが 3/2ᵏ と一致(対数の目盛り)・最後の点は確定`, last.panels[0].series[0].values.every((v, k) => v === 3 / 2 ** k) && last.points.some((p) => p.state === "settled"));
  }

  // ---- 割線法 ----
  {
    const id = "secant-method";
    const { frames, iterates } = PLOT.secantRun();
    const f = (x) => x * x - 2;
    // 別の式: x₂ = (x₀f(x₁) − x₁f(x₀)) / (f(x₁) − f(x₀))
    const ref = [3, 2];
    for (let k = 1; k < 12; k++) {
      const [x0, x1] = [ref[k - 1], ref[k]];
      if (f(x1) === f(x0)) break;
      const next = (x0 * f(x1) - x1 * f(x0)) / (f(x1) - f(x0));
      ref.push(next);
      if (Math.abs(next - x1) < 1e-12) break;
    }
    check(`${id}: 反復の列(${iterates.length - 2} 回)が、別の式 (x₀f₁ − x₁f₀)/(f₁ − f₀) のループと一致(相対 1e-12)`, iterates.length === ref.length && iterates.every((x, i) => near(x, ref[i], 1e-12)), `${iterates} vs ${ref}`);
    check(`${id}: √2 に 1e-12 以内で収束`, Math.abs(iterates.at(-1) - Math.SQRT2) < 1e-12);
    const e = iterates.map((x) => Math.abs(x - Math.SQRT2));
    const orders = e.slice(1, 5).map((ek, k) => Math.log(e[k + 2]) / Math.log(ek));
    check(`${id}: 超 1 次収束(log eₖ₊₁ / log eₖ が 1.4 以上。黄金比 1.618 に近づく: ${orders.map((o) => o.toFixed(2)).join(", ")})`, orders.every((o) => o > 1.4));
    const secs = frames.filter((fr) => fr.segments.some((s) => s.extend));
    check(`${id}: 割線(extend)が、直近 2 点 (xₖ₋₁, f) と (xₖ, f) を通り、x 軸と交わる所が次の推定値`, secs.length === iterates.length - 2 && secs.every((fr, i) => {
      const s = fr.segments.find((x) => x.extend);
      const [p, q] = [s.from, s.to];
      const xr = p[0] - (p[1] * (q[0] - p[0])) / (q[1] - p[1]);
      return near(p[0], iterates[i], 1e-14) && near(p[1], f(iterates[i]), 1e-12) && near(q[0], iterates[i + 1], 1e-14) && near(q[1], f(iterates[i + 1]), 1e-12) && near(xr, iterates[i + 2], 1e-9);
    }));
    check(`${id}: 誤差のパネルが |xₖ − √2|(下限 1e-16)と一致・導関数を使う説明が無い`, frames.at(-1).panels[0].series[0].values.every((v, k) => v === Math.max(e[k], 1e-16)) && frames.every((fr) => !fr.description.includes("f'(x")));
    check(`${id}: ニュートン法と同じ関数・同じ表示範囲`, same(frames[0].curves[0].points, PLOT.PLOT_VISUALIZERS["newton-method"]()[0].curves[0].points) && same(PLOT.PLOT_META[id].x, PLOT.PLOT_META["newton-method"].x));
  }

  // ---- 三分探索 ----
  {
    const id = "ternary-search";
    const { frames, steps, widths, best } = PLOT.ternaryRun();
    const f = (x) => 4 - 0.25 * (x - 3.7) ** 2 + 0.4 * Math.sin(x);
    // 総当たり: 細かい格子の最大と、単峰性(増加→減少が 1 回だけ)
    let argmax = 0;
    let signChanges = 0;
    let prevDiff = 0;
    for (let i = 1; i <= 800000; i++) {
      const x = i / 100000;
      if (f(x) > f(argmax)) argmax = x;
      const d = f(x) - f((i - 1) / 100000);
      if (prevDiff !== 0 && Math.sign(d) !== Math.sign(prevDiff)) signChanges++;
      prevDiff = d;
    }
    check(`${id}: 関数が単峰(格子 80 万点で、増加から減少への向きの変化がちょうど 1 回)`, signChanges === 1);
    check(`${id}: 見つけた最大の位置 ${best.toFixed(4)} が、総当たりの最大(x = ${argmax.toFixed(4)})から 0.02 以内`, Math.abs(best - argmax) < 0.02);
    check(`${id}: どの反復でも、総当たりの最大の位置が残した区間に入っている(最大を捨てない)`, steps.every((s) => { const lo = s.keepRight ? s.m1 : s.l; const hi = s.keepRight ? s.r : s.m2; return lo <= argmax && argmax <= hi; }));
    check(`${id}: 区間の幅が毎回 2/3(8·(2/3)ᵏ)・最初に幅 0.02 以上、最後に未満`, widths.every((w, k) => near(w, 8 * (2 / 3) ** k, 1e-12)) && widths.slice(0, -1).every((w) => w >= 0.02) && widths.at(-1) < 0.02);
    check(`${id}: 2 点 m1・m2 が区間を三等分し(l + (r−l)/3 と r − (r−l)/3)、比べる向き(f(m1) < f(m2) なら左を捨てる)が定義どおり`, steps.every((s) => near(s.m1, s.l + (s.r - s.l) / 3) && near(s.m2, s.r - (s.r - s.l) / 3) && s.keepRight === (f(s.m1) < f(s.m2)) && s.f1 === f(s.m1) && s.f2 === f(s.m2)));
    check(`${id}: フレーム数は 2×反復+2、評価の回数は反復の 2 倍と説明が一致`, frames.length === 2 * steps.length + 2 && frames.at(-1).description.includes(`評価は ${steps.length * 2} 回`));
    check(`${id}: 残す区間の帯(pivot)が捨てる 1/3(swapping)と重ならず、合わせて直前の区間になる`, frames.filter((fr) => fr.bands.some((b) => b.id === "cut")).every((fr, i) => {
      const cut = fr.bands.find((b) => b.id === "cut");
      const keep = fr.bands.find((b) => b.id === "lr");
      const s = steps[i];
      const [lo, hi] = [Math.min(cut.x0, keep.x0), Math.max(cut.x1, keep.x1)];
      return near(lo, s.l) && near(hi, s.r) && (near(cut.x1, keep.x0) || near(keep.x1, cut.x0));
    }));
  }

  // ---- オイラー法・RK4 ----
  {
    const h = 0.25;
    const n = 8;
    const E = PLOT.eulerRun();
    const R = PLOT.rungeKuttaRun();
    // y' = y の閉じた形: オイラーは (1 + h)ᵏ、RK4 は (1 + h + h²/2 + h³/6 + h⁴/24)ᵏ(テイラー展開の 4 次まで)
    const gE = 1 + h;
    const gR = 1 + h + h ** 2 / 2 + h ** 3 / 6 + h ** 4 / 24;
    check("eulers-method: 近似値が閉じた形 (1+h)ᵏ と一致(相対 1e-12)", E.ys.length === n + 1 && E.ys.every((y, k) => near(y, gE ** k, 1e-12)));
    check("runge-kutta-method: 近似値が閉じた形 (1 + h + h²/2 + h³/6 + h⁴/24)ᵏ と一致(相対 1e-12)", R.ys.length === n + 1 && R.ys.every((y, k) => near(y, gR ** k, 1e-12)));
    check("eulers-method/runge-kutta-method: 同じ刻み幅 h = 0.25・同じ歩数 8・同じ縦軸・同じ誤差パネルの目盛り", PLOT.ODE_H === h && PLOT.ODE_STEPS === n && same(PLOT.PLOT_META["eulers-method"].y, PLOT.PLOT_META["runge-kutta-method"].y) && same(PLOT.PLOT_META["eulers-method"].panels, PLOT.PLOT_META["runge-kutta-method"].panels.map((p) => ({ ...p, title: PLOT.PLOT_META["eulers-method"].panels[0].title }))));
    check("eulers-method/runge-kutta-method: 誤差が |yₖ − e^(kh)| と一致", E.errors.every((e, k) => near(e, Math.abs(gE ** k - Math.exp(k * h)), 1e-9)) && R.errors.every((e, k) => near(e, Math.abs(gR ** k - Math.exp(k * h)), 1e-9)));
    check(`eulers-method/runge-kutta-method: どの歩(k ≥ 1)でも オイラーの誤差 > RK4 の誤差(最後 ${E.errors[n].toFixed(3)} と ${R.errors[n].toExponential(2)}。1000 倍以上)`, E.errors.every((e, k) => k === 0 || e > R.errors[k]) && E.errors[n] > 1000 * R.errors[n]);
    check("eulers-method: オイラー法は真の解より常に下(凸な解を接線で進むので過小評価)", E.ys.every((y, k) => k === 0 || y < Math.exp(k * h)));
    for (const [id, run] of [["eulers-method", E], ["runge-kutta-method", R]]) {
      const frames = run.frames;
      check(`${id}: フレーム数は 2×歩数+2(歩ごとに「傾きを測る」「進む」)`, frames.length === 2 * n + 2);
      const approxLen = frames.map((fr) => fr.curves.find((c) => c.id === "approx").points.length);
      check(`${id}: 近似の折れ線は、いまの歩までの点だけ(先の点を見せない)で、最後に 9 点`, approxLen.every((len, i) => len === Math.floor(i / 2) + 1) && approxLen.at(-1) === n + 1);
      check(`${id}: 真の解の曲線が全フレームで e^x(標本が Math.exp と一致)`, frames.every((fr) => fr.curves.find((c) => c.id === "exact").points.every(([x, y]) => y === Math.exp(x))));
      const stepFrames = frames.filter((fr) => fr.segments.some((s) => s.id === "step"));
      check(`${id}: 「進む」フレームの線分が、(xₖ, yₖ) から (xₖ₊₁, yₖ₊₁) で、ずれの線が真の値 e^x まで届く`, stepFrames.length === n && stepFrames.every((fr, k) => {
        const s = fr.segments.find((x) => x.id === "step");
        const g = fr.segments.find((x) => x.id === "gap");
        return near(s.from[0], k * h) && near(s.from[1], run.ys[k]) && near(s.to[0], (k + 1) * h) && near(s.to[1], run.ys[k + 1]) && near(g.to[1], Math.exp((k + 1) * h));
      }));
      check(`${id}: 誤差のパネルが max(|yₖ − eˣ|, 1e-8) と一致`, frames.at(-1).panels[0].series[0].values.every((v, k) => v === Math.max(run.errors[k], 1e-8)));
    }
    // RK4 の傾き k₁〜k₄ を、別の式で
    const rkFrames = R.frames.filter((fr) => fr.points.some((p) => p.id === "k2"));
    check("runge-kutta-method: 傾きを測るフレームの点が、k₂ = y + h/2·k₁ など 4 次の公式どおりの位置にある", rkFrames.length === n && rkFrames.every((fr, i) => {
      const y = R.ys[i];
      const k1 = y;
      const k2 = y + (h / 2) * k1;
      const k3 = y + (h / 2) * k2;
      const p = Object.fromEntries(fr.points.map((q) => [q.id, q]));
      return near(p.k2.y, k2, 1e-12) && near(p.k3.y, k3, 1e-12) && near(p.k4.y, y + h * k3, 1e-12) && near(p.k4.x, (i + 1) * h);
    }));
  }

  // ---- 台形則・シンプソンの公式 ----
  {
    const T = PLOT.trapezoidRun();
    const S = PLOT.simpsonRun();
    const n = 6;
    const h = Math.PI / n;
    const f = Math.sin;
    let exact = 0; // 別に積分: 中点則で 100 万分割
    for (let i = 0; i < 1000000; i++) exact += f(((i + 0.5) * Math.PI) / 1000000) * (Math.PI / 1000000);
    check(`trapezoidal-rule/simpsons-rule: 正解 ∫₀^π sin x dx = 2(中点則 100 万分割で ${exact.toFixed(9)})`, Math.abs(exact - 2) < 1e-9 && PLOT.INTEGRAL_EXACT === 2);
    // 別の式(合成公式)
    let trap = (f(0) + f(Math.PI)) / 2;
    for (let i = 1; i < n; i++) trap += f(i * h);
    trap *= h;
    let simp = f(0) + f(Math.PI);
    for (let i = 1; i < n; i++) simp += (i % 2 === 1 ? 4 : 2) * f(i * h);
    simp *= h / 3;
    check(`trapezoidal-rule: 近似 ${T.estimate.toFixed(8)} が合成台形公式 h(f₀/2 + f₁ + … + fₙ/2) と一致`, near(T.estimate, trap, 1e-13) && T.pieces.length === n);
    check(`simpsons-rule: 近似 ${S.estimate.toFixed(8)} が合成シンプソン公式 (h/3)(f₀ + 4f₁ + 2f₂ + … + fₙ) と一致`, near(S.estimate, simp, 1e-13) && S.pieces.length === n / 2);
    const tErr = Math.abs(T.estimate - 2);
    const sErr = Math.abs(S.estimate - 2);
    check(`trapezoidal-rule/simpsons-rule: 同じ ${n} 分割で、シンプソンの誤差 ${sErr.toExponential(2)} < 台形則の誤差 ${tErr.toExponential(2)}(50 倍以上)`, sErr < tErr && tErr > 50 * sErr);
    check("trapezoidal-rule: sin x は上に凸なので、台形則は正解より小さい(過小評価)", T.estimate < 2);
    // 理論の誤差: 台形 ≈ −(b−a)h²/12·f''(平均 = −2/π) → 約 −π h²/12·(−1)·… を、実測の比で確かめる(分割数を 2 倍にすると誤差が約 1/4)
    const trap12 = (() => { const hh = Math.PI / 12; let s = (f(0) + f(Math.PI)) / 2; for (let i = 1; i < 12; i++) s += f(i * hh); return s * hh; })();
    check("trapezoidal-rule: 分割を 6 → 12 にすると誤差がおよそ 1/4(2 次の精度)", Math.abs(Math.abs(trap12 - 2) / tErr - 0.25) < 0.03);
    for (const [id, run, per, size] of [["trapezoidal-rule", T, 1, 2], ["simpsons-rule", S, 2, 3]]) {
      const frames = run.frames;
      const pieces = run.pieces.length;
      check(`${id}: フレーム数は 2×区画+2、足し終えた区画(settled)の面積の数が 0,0,0,1,1,2,… と増える(最後は全部)`, frames.length === 2 * pieces + 2 && frames.every((fr, i) => fr.areas.filter((a) => a.state === "settled").length === Math.max(0, Math.floor((i - 1) / 2))));
      check(`${id}: 区画の面積の塗りが、折れ線を台形則で数え直した面積と一致(放物線は標本 24 区間で 1e-3 以内)`, run.pieces.every((p, j) => {
        const area = frames.at(-1).areas[j].points;
        let s = 0;
        for (let i = 1; i < area.length; i++) s += ((area[i][0] - area[i - 1][0]) * (area[i][1] + area[i - 1][1])) / 2;
        return Math.abs(s - p.area) < 1e-3 && area.length === (id === "trapezoidal-rule" ? 2 : 25);
      }));
      check(`${id}: 1 区画が小区間 ${per} 個ぶん(幅 ${per}·h)で、区画がすき間なく [0, π] を埋める`, run.pieces.every((p, j) => p.to - p.from === per && p.from === j * per) && run.pieces.at(-1).to === n && run.pieces.every((p) => p.nodes.length === size));
      const sums = frames.at(-1).panels[0].series.find((s) => s.id === "sum").values;
      let acc = 0;
      check(`${id}: 累計のパネルが区画の面積の累積和で、最後が近似値`, sums.every((v, k) => { if (k > 0) acc += run.pieces[k - 1].area; return near(v, acc, 1e-12); }) && near(sums.at(-1), run.estimate));
      check(`${id}: 正解の線(settled)がどの点でも 2`, frames.at(-1).panels[0].series.find((s) => s.id === "exact").values.every((v) => v === 2));
    }
    // 放物線が 3 点を通る
    check("simpsons-rule: 各区画の放物線の塗りが、3 つの分割点 (x₀, sin x₀)・(x₁, sin x₁)・(x₂, sin x₂) を通る", S.pieces.every((p, j) => {
      const pts = S.frames.at(-1).areas[j].points;
      return p.nodes.every((x) => pts.some(([px, py]) => near(px, x, 1e-12) && near(py, f(x), 1e-9)));
    }));
  }

  // ---- 山登り法・タブーサーチ ----
  {
    const sa = PLOT.annealingRun();
    const H = PLOT.hillRun();
    const T = PLOT.tabuRun();
    const f = (x) => 1.6 * Math.sin(1.9 * x) + 1.0 * Math.sin(4.3 * x + 1) + 0.28 * x;
    const saCurve = sa.frames[0].curves[0].points;
    check("hill-climbing/tabu-search: 焼きなまし法と同じ地形(曲線の標本が完全に一致)・同じ軸・同じスコアの縦軸", same(H.frames[0].curves[0].points, saCurve) && same(T.frames[0].curves[0].points, saCurve) && same(PLOT.PLOT_META["hill-climbing"].x, PLOT.PLOT_META["simulated-annealing"].x) && same(PLOT.PLOT_META["tabu-search"].y, PLOT.PLOT_META["simulated-annealing"].y) && same(PLOT.PLOT_META["hill-climbing"].panels[0].y, PLOT.PLOT_META["simulated-annealing"].panels[0].y));
    let dense = 0;
    for (let i = 0; i <= 100000; i++) if (f(i / 10000) > f(dense)) dense = i / 10000;
    // 別に書いた山登り(座標を整数の目盛りで持つ)
    const grid = (k) => f(k * 0.25);
    const around = (k) => [-2, -1, 1, 2].map((d) => k + d).filter((v) => v >= 0 && v <= 40);
    let k = 10;
    const climb = [k];
    for (;;) {
      const best = around(k).reduce((a, v) => (grid(v) > grid(a) ? v : a));
      if (grid(best) <= grid(k)) break;
      k = best;
      climb.push(k);
    }
    check(`hill-climbing: 移動の列(x = ${climb.map((c) => c * 0.25).join(" → ")})が、別に書いた山登りと一致`, same([H.rounds[0].from, ...H.rounds.filter((r) => r.moved).map((r) => r.best)], climb));
    check("hill-climbing: 移るたびに f が真に増える", climb.every((c, i) => i === 0 || grid(c) > grid(climb[i - 1])));
    check(`hill-climbing: 最後の位置 x = ${H.end * 0.25} は、近傍がどれも低い局所最大で、大域最大(x ≈ ${dense.toFixed(2)})には届かない(差 1 以上)`, around(H.end).every((v) => grid(v) <= grid(H.end)) && grid(H.end) < f(dense) - 1 && H.end === climb.at(-1));
    check("hill-climbing: 最後のフレームに大域最大の目印があり、止まった点が確定(settled)", H.frames.at(-1).markers.some((m) => Math.abs(m.x - dense) < 1e-3) && H.frames.at(-1).points.some((p) => p.state === "settled"));
    // 別に書いたタブーサーチ
    const tabu = [];
    let cur = 10;
    let best = cur;
    const path = [cur];
    const bests = [best];
    for (let i = 0; i < 16; i++) {
      const cands = around(cur).filter((v) => !tabu.includes(v));
      const next = cands.reduce((a, v) => (grid(v) > grid(a) ? v : a));
      tabu.push(cur);
      while (tabu.length > 4) tabu.shift();
      cur = next;
      if (grid(cur) > grid(best)) best = cur;
      path.push(cur);
      bests.push(best);
    }
    check(`tabu-search: 16 回の移動の列が、別に書いたタブーサーチ(直近 4 件を禁止)と一致`, same(T.moves.map((m) => m.next), path.slice(1)) && same(T.moves.map((m) => m.best), bests.slice(1)));
    check("tabu-search: 移動先が一度もタブーの位置ではない・タブーは直近 4 件以内", T.moves.every((m) => !m.tabu.includes(m.next) && m.tabu.length <= 4));
    check("tabu-search: タブーのおかげで悪くなる移動を含む(山登り法なら止まる所を越える)", T.moves.some((m) => grid(m.next) < grid(m.from)) && T.moves.some((m) => grid(m.next) > grid(m.from)));
    check(`tabu-search: 最良 x = ${T.best * 0.25}(f = ${grid(T.best).toFixed(3)})が大域最大(${f(dense).toFixed(3)})に 0.1 以内、山登り法の止まった所(${grid(H.end).toFixed(3)})より 3 以上高い`, grid(T.best) > f(dense) - 0.1 && grid(T.best) > grid(H.end) + 3);
    const lastPanel = T.frames.at(-1).panels[0];
    const bestSeries = lastPanel.series.find((s) => s.id === "best").values;
    check("tabu-search: 最良の f のパネルが単調に減らず、最後が最良の f", bestSeries.every((v, i) => i === 0 || v >= bestSeries[i - 1]) && bestSeries.at(-1) === grid(T.best));
    check("tabu-search: 反復ごとに 2 フレーム(近傍・移動)+最初と最後。タブーの点(swapping)が最大 4 個", T.frames.length === 2 * 16 + 2 && T.frames.every((fr) => fr.points.filter((p) => p.state === "swapping").length <= 4));
    check("hill-climbing/tabu-search: 開始点・近傍・格子が同じ(最初のフレームの点が同じ x)", H.frames[0].points[0].x === T.frames[0].points[0].x && H.frames[0].points[0].x === 2.5);
  }

  // ---- トンプソンサンプリング ----
  {
    const id = "thompson-sampling";
    const { frames, rounds, alpha, beta } = PLOT.thompsonRun();
    const probs = [0.3, 0.5, 0.7];
    // 別に書いた Beta 標本器(Marsaglia–Tsang)と、BigInt の LCG による全ラウンドの再現
    const rng = refLcg(3 + 100);
    const normal = () => Math.sqrt(-2 * Math.log(rng() + 1e-12)) * Math.cos(2 * Math.PI * rng());
    const gamma = (shape) => {
      if (shape < 1) return gamma(shape + 1) * rng() ** (1 / shape);
      const d = shape - 1 / 3;
      const c = 1 / Math.sqrt(9 * d);
      for (;;) {
        const x = normal();
        const v = (1 + c * x) ** 3;
        if (v <= 0) continue;
        const u = rng();
        if (Math.log(u + 1e-300) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v;
      }
    };
    const draw = (a, b) => {
      const x = gamma(a);
      return x / (x + gamma(b));
    };
    const wins = [0, 0, 0];
    const losses = [0, 0, 0];
    let replay = true;
    let abOk = true;
    let argmaxOk = true;
    for (const r of rounds) {
      const samples = [0, 1, 2].map((i) => draw(1 + wins[i], 1 + losses[i]));
      const arm = samples.indexOf(Math.max(...samples));
      const reward = rng() < probs[arm] ? 1 : 0;
      if (!same(samples, r.samples) || arm !== r.arm || reward !== r.reward) replay = false;
      if (!r.alpha.every((a, i) => a === 1 + wins[i]) || !r.beta.every((b, i) => b === 1 + losses[i])) abOk = false;
      if (r.arm !== r.samples.indexOf(Math.max(...r.samples))) argmaxOk = false;
      wins[arm] += reward;
      losses[arm] += 1 - reward;
    }
    check(`${id}: 40 ラウンドの標本・選んだ腕・当たりが、別に書いた Beta 標本器と BigInt の LCG(シード 103)で完全に再現できる`, replay && rounds.length === 40);
    check(`${id}: どのラウンドでも、各腕の α = 1 + これまでの当たり、β = 1 + これまでのはずれ`, abOk);
    check(`${id}: 最後の α・β が履歴の集計と一致し、α + β − 2 の合計が 40(引いた回数)`, same(alpha, wins.map((w) => 1 + w)) && same(beta, losses.map((l) => 1 + l)) && alpha.reduce((s, a, i) => s + a + beta[i] - 2, 0) === 40);
    check(`${id}: 選んだ腕は標本が最大の腕で、フレームの目印(chosen)がその標本の位置`, argmaxOk && frames.slice(1, 41).every((fr, i) => fr.markers.find((m) => m.id === "chosen").x === rounds[i].samples[rounds[i].arm]));
    // 曲線 = 別の式の密度
    let curveOk = true;
    let sampleOnCurve = true;
    frames.slice(0, 41).forEach((fr, t) => {
      const r = rounds[Math.max(0, t - 1)];
      const a = t === 0 ? [1, 1, 1] : r.alpha;
      const b = t === 0 ? [1, 1, 1] : r.beta;
      fr.curves.forEach((c, i) => {
        if (!c.points.every(([p, y], j) => near(y, betaRef(p, a[i], b[i]), 1e-8) && (j === 0 || p > c.points[j - 1][0]))) curveOk = false;
      });
      if (t > 0) fr.points.forEach((pt, i) => { if (!near(pt.y, betaRef(pt.x, a[i], b[i]), 1e-8) || pt.x !== r.samples[i]) sampleOnCurve = false; });
    });
    check(`${id}: 全フレームの 3 本の曲線が、別の式 p^(α−1)(1−p)^(β−1)(α+β−1)!/((α−1)!(β−1)!) の密度と一致(最初は 3 本とも平ら)`, curveOk);
    check(`${id}: 標本の点が、その腕の曲線の上(x = 標本、y = 密度)にある`, sampleOnCurve);
    check(`${id}: どの曲線も面積がおよそ 1(台形則で 0.02 以内)で、縦軸が全フレームの最大密度を超える`, frames.every((fr) => fr.curves.every((c) => { let s = 0; for (let i = 1; i < c.points.length; i++) s += ((c.points[i][0] - c.points[i - 1][0]) * (c.points[i][1] + c.points[i - 1][1])) / 2; return Math.abs(s - 1) < 0.02; })) && frames.every((fr) => fr.curves.every((c) => c.points.every(([, y]) => y <= PLOT.PLOT_META[id].y.max))));
    const pulls = [0, 1, 2].map((a) => rounds.filter((r) => r.arm === a).length);
    check(`${id}: 最も当たりやすい腕(真の確率 0.7)が最も多く引かれる(${pulls})`, pulls.indexOf(Math.max(...pulls)) === 2);
    check(`${id}: 引いた腕の曲線が pivot、ほかが comparing。最後は 3 本とも settled で、真の確率の目印が 3 つ`, frames.slice(1, 41).every((fr, i) => fr.curves.every((c, a) => c.state === (a === rounds[i].arm ? "pivot" : "comparing"))) && frames.at(-1).curves.every((c) => c.state === "settled") && frames.at(-1).markers.map((m) => m.x).join() === probs.join());
    const cum = frames.at(-1).panels[0].series.find((s) => s.id === "sum").values;
    check("thompson-sampling: 当たりの累計のパネルが、履歴の累積和", cum.every((v, k) => v === rounds.slice(0, k).reduce((s, r) => s + r.reward, 0)));
    // Beta 標本器そのもの: 平均 a/(a+b)、分散 ab/((a+b)²(a+b+1))
    let momentsOk = true;
    for (const [a, b] of [[1, 1], [3, 7], [0.5, 0.5], [20, 5]]) {
      const sample = PLOT.makeBetaSampler(refLcg(2024));
      const xs = Array.from({ length: 40000 }, () => sample(a, b));
      const mean = xs.reduce((s, v) => s + v, 0) / xs.length;
      const variance = xs.reduce((s, v) => s + (v - mean) ** 2, 0) / xs.length;
      if (Math.abs(mean - a / (a + b)) > 0.01 || Math.abs(variance - (a * b) / ((a + b) ** 2 * (a + b + 1))) > 0.005 || xs.some((v) => v < 0 || v > 1)) momentsOk = false;
    }
    check("thompson-sampling: Beta 標本器の平均・分散が Beta(1,1)・(3,7)・(0.5,0.5)・(20,5) の理論値に近い(4 万個)", momentsOk);
    check("thompson-sampling: UCB1 と同じ真の確率(0.3・0.5・0.7)を使い、フレーム数は 1 + 40 + 1", same(BANDIT_PROBS, probs) && frames.length === 42);
  }

  // ---- ウィルソンスコア区間 ----
  {
    const id = "wilson-score-interval";
    const { frames, trials, intervals, ratios } = PLOT.wilsonRun();
    const z = 1.96;
    const rng = refLcg(11);
    const refTrials = Array.from({ length: 40 }, () => (rng() < 0.7 ? 1 : 0));
    check(`${id}: 試行の列が、別に書いた LCG(BigInt・シード 11)で p = 0.7 の成功を引いたものと一致`, same(trials, refTrials) && trials.length === 40);
    // 別の導出: (p̂ − p)² = z²p(1−p)/n を p について解いた二次方程式 (1 + z²/n)p² − (2p̂ + z²/n)p + p̂² = 0 の 2 つの解
    const roots = (k, n) => {
      const ph = k / n;
      const a = 1 + (z * z) / n;
      const b = -(2 * ph + (z * z) / n);
      const c = ph * ph;
      const disc = Math.sqrt(b * b - 4 * a * c);
      return [(-b - disc) / (2 * a), (-b + disc) / (2 * a)];
    };
    let k = 0;
    let formulaOk = true;
    let containsOk = true;
    trials.forEach((t, i) => {
      k += t;
      const n = i + 1;
      const [lo, hi] = roots(k, n);
      const [flo, fhi] = intervals[n];
      if (!near(lo, flo, 1e-12) || !near(hi, fhi, 1e-12)) formulaOk = false;
      if (!(flo <= ratios[n] + 1e-12 && ratios[n] <= fhi + 1e-12) || ratios[n] !== k / n || flo < 0 || fhi > 1 + 1e-12) containsOk = false;
    });
    check(`${id}: 40 回すべての区間 [下限, 上限] が、二次方程式の 2 つの解として独立に求めた値と一致(1e-12)`, formulaOk);
    check(`${id}: どの n でも、帯の中に観測した割合が入り、0 ≤ 下限 ≤ 割合 ≤ 上限 ≤ 1`, containsOk);
    check(`${id}: 帯の点がフレーム n で n+1 個(n = 0 は [0, 1] 全体)で、各点が区間の値と一致`, frames.slice(1, 41).every((fr, i) => { const n = i + 1; const r = fr.ribbons[0]; return r.points.length === n + 1 && r.points.every(([x, lo, hi], i) => x === i && lo === intervals[i][0] && hi === intervals[i][1]); }) && same(intervals[0], [0, 1]));
    check(`${id}: 最初の 4 回がすべて成功のとき、下限は閉じた式 n/(n+z²) = ${(4 / (4 + z * z)).toFixed(4)}(試行の少ない満点は大きく割り引かれる)`, trials.slice(0, 4).every((t) => t === 1) && near(intervals[4][0], 4 / (4 + z * z), 1e-12) && intervals[4][0] < 0.55);
    const width = (n) => intervals[n][1] - intervals[n][0];
    check(`${id}: 区間の幅が n = 1(${width(1).toFixed(3)})→ 10(${width(10).toFixed(3)})→ 20 → 40(${width(40).toFixed(3)})と狭まり、n = 40 は n = 10 の 0.65 倍未満(幅はおよそ 1/√n で縮む。割合が違えば幅も変わるので、毎回の単調減少ではない)`, width(1) > width(10) && width(10) > width(20) && width(20) > width(40) && width(40) / width(10) < 0.65);
    check(`${id}: 幅のパネルが 上限 − 下限 と一致し、最後の区間に真の成功率 0.7 が入る`, frames.at(-1).panels[0].series[0].values.every((v, n) => near(v, width(n), 1e-12)) && intervals[40][0] <= 0.7 && 0.7 <= intervals[40][1]);
    check(`${id}: 観測した割合の曲線は n ≥ 2 から、x が n・y が成功数/試行数`, frames.slice(2, 41).every((fr, i) => { const c = fr.curves[0]; const n = i + 2; return c.points.length === n && c.points.every(([x, y]) => y === ratios[x] && Number.isInteger(x)); }));
    check(`${id}: フレーム数は 1 + 40 + 1`, frames.length === 42);
  }

  // ---- 中点変位法 ----
  {
    const id = "midpoint-displacement";
    const { frames, levels } = PLOT.midpointRun();
    const rng = refLcg(5);
    // 別に書いた再帰ではなく、段階ごとの反復(区間の幅 span を半分にしていく)
    const h = Array(17).fill(NaN);
    h[0] = 40;
    h[16] = 60;
    const refLevels = [];
    for (let level = 1; level <= 4; level++) {
      const span = 16 / 2 ** (level - 1);
      const amp = 40 / 2 ** (level - 1);
      const mids = [];
      for (let left = 0; left < 16; left += span) {
        const shift = (rng() * 2 - 1) * amp;
        const avg = (h[left] + h[left + span]) / 2;
        h[left + span / 2] = avg + shift;
        mids.push({ mid: left + span / 2, avg, shift });
      }
      refLevels.push({ amp, mids, h: [...h] });
    }
    check(`${id}: 4 段階の中点(平均・ずれ・高さ)が、別に書いた反復と BigInt の LCG(シード 5)で完全に再現できる`, levels.length === 4 && levels.every((L, i) => L.amplitude === refLevels[i].amp && L.mids.every((m, j) => m.mid === refLevels[i].mids[j].mid && m.average === refLevels[i].mids[j].avg && m.shift === refLevels[i].mids[j].shift) && L.heights.every((v, j) => (Number.isNaN(refLevels[i].h[j]) ? v === null : v === refLevels[i].h[j]))));
    check("midpoint-displacement: ずれの幅が段階ごとに半分(40, 20, 10, 5)で、各中点が「両端の平均 ± 幅」の範囲内", levels.every((L, i) => L.amplitude === 40 / 2 ** i && L.mids.every((m) => Math.abs(m.shift) <= L.amplitude && near(L.heights[m.mid], m.average + m.shift) && near(m.average, (L.heights[m.left] + L.heights[m.right]) / 2))));
    const pointCount = (fr) => fr.curves.find((c) => c.id === "terrain").points.length;
    check("midpoint-displacement: 点の数が段階ごとに 2, 3, 5, 9, 17(2ᵏ + 1)", same([pointCount(frames[0]), ...levels.map((_, i) => pointCount(frames[2 + 2 * i]))], [2, 3, 5, 9, 17]) && pointCount(frames.at(-1)) === 17);
    check("midpoint-displacement: 両端(点 0 と点 16)が全フレームで 40・60 のまま・x が昇順で、端が必ず含まれる", frames.every((fr) => { const t = fr.curves.find((c) => c.id === "terrain").points; return t[0][0] === 0 && t[0][1] === 40 && t.at(-1)[0] === 16 && t.at(-1)[1] === 60; }));
    check("midpoint-displacement: 新しい段階のフレームで、前の段階が faint の曲線として残り、新しい点(pivot)の数が 2ᵏ⁻¹", levels.every((L, i) => {
      const fr = frames[2 + 2 * i];
      const prev = fr.curves.find((c) => c.id === "prev");
      const prevCount = i === 0 ? 2 : 2 ** i + 1;
      return prev.tone === "faint" && prev.points.length === prevCount && fr.points.filter((p) => p.state === "pivot").length === L.mids.length && L.mids.length === 2 ** i;
    }));
    check("midpoint-displacement: 平均のフレームでは新しい点が前の段階の線の上(両端の平均)にあり、ずらしたフレームの線(dashed)が平均から新しい高さへ", levels.every((L, i) => {
      const avgFrame = frames[1 + 2 * i];
      const moveFrame = frames[2 + 2 * i];
      return L.mids.every((m) => avgFrame.points.some((p) => p.x === m.mid && p.y === m.average && p.state === "comparing") && moveFrame.segments.some((s) => s.from[0] === m.mid && s.from[1] === m.average && s.to[1] === L.heights[m.mid] && s.dashed));
    }));
    check("midpoint-displacement: 高さが 0〜100(縦軸)に収まる・最後は 17 点がすべて確定(settled)", levels.at(-1).heights.every((v) => v >= 0 && v <= 100) && frames.at(-1).points.length === 17 && frames.at(-1).points.every((p) => p.state === "settled"));
    check("midpoint-displacement: フレーム数は 1 + 2×4 + 1、推移のパネルは無い(メタ情報も空)", frames.length === 10 && PLOT.PLOT_META[id].panels.length === 0 && frames.every((fr) => fr.panels.length === 0));
  }
}

// signal-1 バッチ(22件)の検証。可視化コードを信頼せず、定義式・総当たり・
// 既知の正解値・不変条件で独立に照合する。入力定数の共有のみ可。

import * as S from "../src/lib/more-signal-1-visualizers.ts";

const lastPanel = (frames, id) => frames.at(-1).panels.find((p) => p.id === id).values;
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const rms = (a) => Math.sqrt(mean(a.map((v) => v * v)));
const close = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
const allClose = (a, b, eps = 1e-6) => a.length === b.length && a.every((v, i) => close(v, b[i], eps));

export function runMoreSignal1Checks({ check, section, checkWellFormed }) {
  section("SIGNAL-1: 構造・決定性(22件)");
  const ids = Object.keys(S.MORE_SIGNAL_1_VISUALIZERS);
  check("signal-1: 22件登録され、全件にMETAチップがある",
    ids.length === 22 && ids.every((id) => (S.MORE_SIGNAL_1_META[id]?.chips.length ?? 0) > 0));
  for (const id of ids) {
    const frames = S.MORE_SIGNAL_1_VISUALIZERS[id]();
    checkWellFormed(id, frames);
    check(`${id}: フレーム数5〜120・パネル2〜4枚・決定性`,
      frames.length >= 5 && frames.length <= 120 &&
      frames.every((f) => f.panels.length >= 2 && f.panels.length <= 4) &&
      JSON.stringify(S.MORE_SIGNAL_1_VISUALIZERS[id]()) === JSON.stringify(frames));
    let inRange = true;
    for (const f of frames) for (const p of f.panels) {
      if (!(p.yMin < p.yMax)) inRange = false;
      for (const v of [...p.values, ...(p.reference ?? [])])
        if (Number.isFinite(v) && (v < p.yMin - 1e-9 || v > p.yMax + 1e-9)) inRange = false;
      for (const k of Object.keys(p.highlight)) if (!(Number(k) >= 0 && Number(k) < p.values.length)) inRange = false;
    }
    check(`${id}: 全値が固定y範囲内・highlight添字が範囲内`, inRange);
  }

  section("SIGNAL-1: ペーシング制御系");
  { // AIディレクター: 目標カーブの定義と出現強度の式を独立に再計算
    const f = S.MORE_SIGNAL_1_VISUALIZERS["ai-director-pacing"]();
    const target = lastPanel(f, "target"); const tension = lastPanel(f, "tension"); const spawn = lastPanel(f, "spawn");
    const expectedTarget = target.map((_, k) => 5 * (0.5 + 0.5 * Math.sin((2 * Math.PI * k) / 60 - Math.PI / 2)));
    check("ai-director: 目標カーブが定義式と一致", allClose(target, expectedTarget, 1e-9));
    check("ai-director: 出現強度=clamp(0.5+(目標−現在)/10)で、平均誤差<1.5",
      spawn.every((s, k) => close(s, Math.min(1, Math.max(0, 0.5 + (target[k] - tension[k]) / 10)), 1e-9)) &&
      mean(target.map((v, k) => Math.abs(v - tension[k]))) < 1.5);
  }
  { // DDA: EMAとクランプを成績列から独立に再構成
    const f = S.MORE_SIGNAL_1_VISUALIZERS["dynamic-difficulty-adjustment"]();
    const perf = lastPanel(f, "perf"); const skill = lastPanel(f, "skill"); const diff = lastPanel(f, "diff");
    let est = 0.7; let ok = true;
    perf.forEach((p, k) => {
      est = 0.15 * p + 0.85 * est;
      if (!close(skill[k], est, 1e-9)) ok = false;
      if (!close(diff[k], Math.min(1.4, Math.max(0.6, 1 + est - 0.7)), 1e-9)) ok = false;
    });
    check("dda: 推定がEMA(α=0.15)、倍率がクランプ付き定義式と一致", ok);
    check("dda: 1ステップの倍率変化が0.1未満(滑らか)",
      Math.max(...diff.slice(1).map((v, k) => Math.abs(v - diff[k]))) < 0.1);
  }
  { // ポアソン: 間隔の平均・累積・率の定義
    const f = S.MORE_SIGNAL_1_VISUALIZERS["poisson-process-spawn-pacing"]();
    const wait = lastPanel(f, "wait"); const time = lastPanel(f, "time"); const rate = lastPanel(f, "rate");
    check("poisson: 累積時刻が間隔の累積和と一致し単調増加",
      time.every((t, k) => close(t, wait.slice(0, k + 1).reduce((s, v) => s + v, 0), 1e-9)) &&
      time.every((t, k) => k === 0 || t > time[k - 1]));
    check("poisson: 平均間隔が理論1/λ=1.25の±25%以内、最終率がλの±25%以内",
      Math.abs(mean(wait) - 1.25) < 0.32 && Math.abs(rate.at(-1) - 0.8) < 0.2);
  }
  { // ラバーバンド: 補正なしの独立シミュレーションより差が小さい
    const f = S.MORE_SIGNAL_1_VISUALIZERS["rubber-band-ai"]();
    const gap = lastPanel(f, "gap"); const adj = lastPanel(f, "adj");
    let xp = 0; let xc = 0; let maxGapNoBand = 0;
    for (let t = 0; t < 60; t++) {
      maxGapNoBand = Math.max(maxGapNoBand, Math.abs(xp - xc));
      xp += (t < 25 ? 12 : t < 40 ? 8.5 : 11) * 0.5;
      xc += 10 * 0.5;
    }
    check("rubber-band: 補正が±0.3以内で、最大の差が補正なしより小さい",
      adj.every((a) => Math.abs(a) <= 0.3 + 1e-9) &&
      Math.max(...gap.map(Math.abs)) < maxGapNoBand);
  }

  section("SIGNAL-1: 信号処理系");
  { // Bluestein: 素朴DFT(定義式)と全ビン照合
    const f = S.MORE_SIGNAL_1_VISUALIZERS["bluestein-fft"]();
    const x = lastPanel(f, "x"); const mag = lastPanel(f, "mag"); const n = x.length;
    const expected = Array.from({ length: n }, (_, k) => {
      let re = 0; let im = 0;
      x.forEach((v, t) => { const a = (-2 * Math.PI * k * t) / n; re += v * Math.cos(a); im += v * Math.sin(a); });
      return Math.hypot(re, im);
    });
    check("bluestein: |X|が素朴DFTと全ビン一致(素数長13)", allClose(mag, expected, 1e-8));
    check("bluestein: ピークがk=2で6.5、k=5で3.25(既知値)", close(mag[2], 6.5, 1e-8) && close(mag[5], 3.25, 1e-8));
  }
  { // DWT: エネルギー保存と逆変換による完全復元
    const f = S.MORE_SIGNAL_1_VISUALIZERS["discrete-wavelet-transform"]();
    const x = lastPanel(f, "x"); const ca = lastPanel(f, "ca1"); const cd = lastPanel(f, "cd1");
    const energy = (a) => a.reduce((s, v) => s + v * v, 0);
    check("dwt: エネルギー保存 Σx²=ΣcA²+ΣcD²", close(energy(x), energy(ca) + energy(cd), 1e-8));
    const restored = [];
    ca.forEach((v, i) => { restored.push((v + cd[i]) / Math.SQRT2, (v - cd[i]) / Math.SQRT2); });
    check("dwt: 逆Haar変換で入力を完全復元", allClose(restored, x, 1e-9));
  }
  { // ヒルベルト: エンベロープが真の変調と一致、x²+x̂²=|z|²
    const f = S.MORE_SIGNAL_1_VISUALIZERS["hilbert-transform"]();
    const x = lastPanel(f, "x"); const h = lastPanel(f, "h"); const env = lastPanel(f, "env");
    const trueEnv = x.map((_, n) => 0.65 + 0.35 * Math.cos((2 * Math.PI * n) / 64));
    check("hilbert: 推定エンベロープが真の変調と一致(RMS<0.01)",
      rms(env.map((v, n) => v - trueEnv[n])) < 0.01);
    check("hilbert: x²+x̂²=|z|²が全サンプルで成立",
      x.every((v, n) => close(v * v + h[n] * h[n], env[n] * env[n], 1e-9)));
  }
  { // Schönhage-Strassen: BigIntの積と照合、畳み込みを素朴計算と照合
    const f = S.MORE_SIGNAL_1_VISUALIZERS["schonhage-strassen"]();
    const conv = lastPanel(f, "conv"); const digits = lastPanel(f, "digits");
    const a = [..."12345678"].reverse().map(Number); const b = [..."87654321"].reverse().map(Number);
    const naive = new Array(16).fill(0);
    a.forEach((av, i) => b.forEach((bv, j) => { naive[i + j] += av * bv; }));
    check("schonhage: FFT畳み込み係数が素朴畳み込みと一致", allClose(conv, naive, 0));
    const product = [...digits].reverse().join("").replace(/^0+(?=\d)/, "");
    check("schonhage: 繰り上げ後の積がBigIntの積と一致",
      product === (12345678n * 87654321n).toString(), product);
  }

  section("SIGNAL-1: 制御・状態推定系");
  { // EKF: 最終誤差と共分散の減少(真値は定義から再構成)
    const f = S.MORE_SIGNAL_1_VISUALIZERS["extended-kalman-filter"]();
    const ex = lastPanel(f, "ex"); const ey = lastPanel(f, "ey"); const trace = lastPanel(f, "trace");
    const last = ex.length - 1;
    const trueX = 1 + 0.8 * last * 0.2; const trueY = 2 + 0.45 * last * 0.2;
    check("ekf: 最終推定誤差が初期誤差(約2.43)の1/5未満",
      Math.hypot(ex[last] - trueX, ey[last] - trueY) < Math.hypot(0.4, 2.4) / 5);
    check("ekf: tr(P)が2から単調に近い形で減少し最終<0.1",
      trace.at(-1) < 0.1 && trace.at(-1) < trace[0]);
  }
  { // UKF: シグマ点の重み和・平均・分散の再構成(不変条件)
    const { points, weights } = S.sigmaPoints(1.3, 0.49, 1);
    const m = points.reduce((s, v, i) => s + weights[i] * v, 0);
    const v = points.reduce((s, p, i) => s + weights[i] * (p - m) ** 2, 0);
    check("ukf: シグマ点の重み和=1、再構成した平均・分散が元と一致",
      close(weights.reduce((s, w) => s + w, 0), 1, 1e-12) && close(m, 1.3, 1e-12) && close(v, 0.49, 1e-12));
    const f = S.MORE_SIGNAL_1_VISUALIZERS["unscented-kalman-filter"]();
    const est = lastPanel(f, "est"); const variance = lastPanel(f, "var");
    let trueX = 0.5;
    for (let k = 0; k < 40; k++) trueX = trueX + 0.12 * Math.sin(trueX) + 0.05;
    check("ukf: 最終推定が真値(独立に遷移を回した値)に0.1以内で一致し分散が減少",
      Math.abs(est.at(-1) - trueX) < 0.1 && variance.at(-1) < variance[0]);
  }
  { // フィードフォワード: u_ffの定義と追従誤差の比較
    const f = S.MORE_SIGNAL_1_VISUALIZERS["feedforward-control"]();
    const uff = lastPanel(f, "uff"); const xff = lastPanel(f, "xff"); const xpd = lastPanel(f, "xpd");
    const expectedU = uff.map((_, k) => 2 * -Math.sin(k * 0.1) + 0.4 * Math.cos(k * 0.1));
    check("feedforward: u_ff=m·a_d+c·v_dの定義式と一致", allClose(uff, expectedU, 1e-9));
    const target = xff.map((_, k) => Math.sin(k * 0.1));
    check("feedforward: FF+PDの追従RMSがPDのみの半分未満",
      rms(xff.map((v, k) => v - target[k])) < rms(xpd.map((v, k) => v - target[k])) / 2);
  }
  { // H∞: リカッチ方程式の残差を独立に評価
    const f = S.MORE_SIGNAL_1_VISUALIZERS["h-infinity-control"]();
    const gamma = lastPanel(f, "gamma"); const p = lastPanel(f, "p"); const pole = lastPanel(f, "pole");
    const residual = gamma.map((g, k) => 2 * 0.2 * p[k] + (1 / (g * g) - 1) * p[k] * p[k] + 1);
    check("h-infinity: 全γでリカッチ方程式の残差がほぼ0でP>0",
      residual.every((r) => Math.abs(r) < 1e-8) && p.every((v) => v > 0));
    check("h-infinity: γを下げるほどPが増え、閉ループ極は常に負",
      p.every((v, k) => k === 0 || v > p[k - 1]) && pole.every((v) => v < 0));
  }
  { // LQR: DARE残差と収束。Pは公開ソルバから取り、方程式自体を独立に評価
    const { p, gain } = S.lqrSolve();
    const dt = 0.1; const b = [(dt * dt) / 2, dt];
    const pa = [[p[0][0], dt * p[0][0] + p[0][1]], [p[1][0], dt * p[1][0] + p[1][1]]];
    const atpa = [[pa[0][0], pa[0][1]], [dt * pa[0][0] + pa[1][0], dt * pa[0][1] + pa[1][1]]];
    const pb = [p[0][0] * b[0] + p[0][1] * b[1], p[1][0] * b[0] + p[1][1] * b[1]];
    const atpb = [pb[0], dt * pb[0] + pb[1]];
    const denom = 1 + b[0] * pb[0] + b[1] * pb[1];
    const rhs = [
      [10 + atpa[0][0] - (atpb[0] * atpb[0]) / denom, atpa[0][1] - (atpb[0] * atpb[1]) / denom],
      [atpa[1][0] - (atpb[1] * atpb[0]) / denom, 1 + atpa[1][1] - (atpb[1] * atpb[1]) / denom],
    ];
    check("lqr: PがDAREを満たす(残差<1e-8)しゲインが定義式と一致",
      rhs.every((row, i) => row.every((v, j) => close(v, p[i][j], 1e-8))) &&
      close(gain[0], atpb[0] / denom, 1e-9) && close(gain[1], atpb[1] / denom, 1e-9));
    const f = S.MORE_SIGNAL_1_VISUALIZERS["lqr-control"]();
    const pos = lastPanel(f, "pos"); const u = lastPanel(f, "u"); const vel = lastPanel(f, "vel");
    check("lqr: u=−Kxが全時刻で成立し位置が原点へ収束",
      u.every((v, k) => close(v, -(gain[0] * pos[k] + gain[1] * vel[k]), 1e-9)) &&
      Math.abs(pos.at(-1)) < 0.01);
  }
  { // MPC: 制約遵守と目標到達、外乱後の回復
    const f = S.MORE_SIGNAL_1_VISUALIZERS["model-predictive-control"]();
    const pos = lastPanel(f, "pos"); const u = lastPanel(f, "u"); const pred = lastPanel(f, "pred");
    check("mpc: |u|≤1.5を全時刻で守り、最終位置が目標2±0.05",
      u.every((v) => Math.abs(v) <= 1.5 + 1e-9) && Math.abs(pos.at(-1) - 2) < 0.05);
    check("mpc: 最終フレームの予測列が現在位置から始まる",
      close(pred[0], pos.at(-1), 1e-9) && pred.length === 9);
  }
  { // スライディングモード: 面への収束と目標到達
    const f = S.MORE_SIGNAL_1_VISUALIZERS["sliding-mode-control"]();
    const pos = lastPanel(f, "pos"); const s = lastPanel(f, "s");
    check("sliding: 最終位置が目標1±0.05、|s|が初期の1/10未満",
      Math.abs(pos.at(-1) - 1) < 0.05 && Math.abs(s.at(-1)) < Math.abs(s[0]) / 10);
  }

  section("SIGNAL-1: 音響効果・符号化系");
  { // フォルマント: 共振器を独立に再実装して出力と照合
    const f = S.MORE_SIGNAL_1_VISUALIZERS["formant-synthesis"]();
    const src = lastPanel(f, "src"); const out = lastPanel(f, "out"); const spec = lastPanel(f, "spec");
    const expected = new Array(src.length).fill(0);
    for (const { f: freq, bw, g } of S.FORMANT.formants) {
      const r = Math.exp((-Math.PI * bw) / 8000); const th = (2 * Math.PI * freq) / 8000;
      const a1 = 2 * r * Math.cos(th); const a2 = -r * r;
      const gain = g * (1 - r) * Math.sqrt(1 - 2 * r * Math.cos(2 * th) + r * r);
      let y1 = 0; let y2 = 0;
      src.forEach((xn, n) => { const yn = gain * xn + a1 * y1 + a2 * y2; expected[n] += yn; y2 = y1; y1 = yn; });
    }
    check("formant: 合成出力が独立実装の共振器和と一致", allClose(out, expected, 1e-9));
    const peakBin = spec.indexOf(Math.max(...spec));
    check("formant: 音源パルスが64サンプル間隔、スペクトルピークがF1近傍(ビン4〜7)",
      src.every((v, n) => v === (n % 64 === 0 ? 1 : 0)) && peakBin >= 4 && peakBin <= 7);
  }
  { // ハース: 右が左の遅延コピーであること
    const f = S.MORE_SIGNAL_1_VISUALIZERS["haas-effect-stereo-widening"]();
    const left = lastPanel(f, "left"); const right = lastPanel(f, "right"); const sum = lastPanel(f, "sum");
    check("haas: R[n]=L[n−24]、先頭24サンプルは無音",
      right.every((v, n) => close(v, n >= 24 ? left[n - 24] : 0, 1e-12)));
    check("haas: 合算が(L+R)/2と一致しRMSが原音より小さい(コムフィルタ)",
      sum.every((v, n) => close(v, (left[n] + right[n]) / 2, 1e-12)) && rms(sum) < rms(left));
  }
  { // フェイザー: オールパス縦列を独立に再実装
    const f = S.MORE_SIGNAL_1_VISUALIZERS["phaser-effect"]();
    const dry = lastPanel(f, "dry"); const out = lastPanel(f, "out"); const coeff = lastPanel(f, "lfo");
    const state = Array.from({ length: 4 }, () => ({ xPrev: 0, yPrev: 0 }));
    const expected = dry.map((v, n) => {
      let s = v;
      for (const st of state) {
        const y = -coeff[n] * s + st.xPrev + coeff[n] * st.yPrev;
        st.xPrev = s; st.yPrev = y; s = y;
      }
      return (v + s) / 2;
    });
    check("phaser: 出力が独立実装のオールパス4段+ドライ混合と一致", allClose(out, expected, 1e-9));
    check("phaser: 出力RMSがドライより小さい(ノッチの打ち消し)", rms(out) < rms(dry));
  }
  { // PSOLA: 自己相関で周期が短くなったことを確認
    const f = S.MORE_SIGNAL_1_VISUALIZERS["pitch-shifting-psola"]();
    const input = lastPanel(f, "in"); const output = lastPanel(f, "out");
    const autocorrPeak = (sig) => {
      let best = -1; let bestVal = -Infinity;
      for (let lag = 6; lag <= 24; lag++) {
        let s = 0;
        for (let n = 24; n < 72; n++) s += sig[n] * sig[n + lag];
        if (s > bestVal) { bestVal = s; best = lag; }
      }
      return best;
    };
    check("psola: 長さが保持され、自己相関ピークの周期が16→11付近へ短縮",
      input.length === output.length && autocorrPeak(input) === 16 &&
      autocorrPeak(output) >= 9 && autocorrPeak(output) <= 13,
      `in=${autocorrPeak(input)} out=${autocorrPeak(output)}`);
  }
  { // 心理音響マスキング: 閾値以下のビット0と予算
    const f = S.MORE_SIGNAL_1_VISUALIZERS["psychoacoustic-masking-mp3-coding"]();
    const spec = lastPanel(f, "spec"); const thr = lastPanel(f, "thr"); const bits = lastPanel(f, "bits");
    check("masking: 信号が閾値以下のビンはビット0で、そのビンが存在する",
      bits.every((b, i) => spec[i] > thr[i] || b === 0) && bits.some((b) => b === 0));
    check("masking: 合計ビットが予算96の±10%以内で、マスカービンにビットが付く",
      Math.abs(bits.reduce((s, v) => s + v, 0) - 96) <= 10 && bits[8] > 0 && bits[20] > 0);
  }
  { // シュレーダー: 入力停止後の残響と減衰
    const f = S.MORE_SIGNAL_1_VISUALIZERS["schroeder-reverb"]();
    const input = lastPanel(f, "in"); const out = lastPanel(f, "out");
    check("schroeder: 入力が16以降0でも出力の残響が残る",
      input.slice(16).every((v) => v === 0) && rms(out.slice(32, 64)) > 0.01);
    check("schroeder: 残響が時間とともに減衰する",
      rms(out.slice(64)) < rms(out.slice(32, 64)));
  }
  { // サブバンド: 完全再構成(量子化前)とビット配分
    const run = S.subbandRun();
    check("subband: 帯域信号の和が入力と一致(完全再構成)",
      allClose(run.exact, run.input, 1e-9));
    const f = S.MORE_SIGNAL_1_VISUALIZERS["subband-coding"]();
    const bits = lastPanel(f, "bits"); const out = lastPanel(f, "out"); const input = lastPanel(f, "in");
    check("subband: 合計ビットが24±4、再構成RMS誤差<0.15",
      Math.abs(bits.reduce((s, v) => s + v, 0) - 24) <= 4 &&
      rms(out.map((v, n) => v - input[n])) < 0.15);
  }
}

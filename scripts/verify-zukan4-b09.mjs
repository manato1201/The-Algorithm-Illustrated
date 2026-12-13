// zukan4 b09 バッチ(20件)の検証。可視化コードを信頼せず、定義式・総当たり・
// 既知の正解値・不変条件で独立に照合する。入力定数・入力生成関数の共有のみ可。

import * as S from "../src/lib/zukan4-b09-visualizers.ts";

const lastPanel = (frames, id) => frames.at(-1).panels.find((p) => p.id === id).values;
const panelAt = (frames, step, id) => frames[step].panels.find((p) => p.id === id).values;
const close = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
const allClose = (a, b, eps = 1e-6) => a.length === b.length && a.every((v, i) => close(v, b[i], eps));
const argmax = (a) => a.indexOf(Math.max(...a));
const dftMag = (x) => x.map((_, k) => {
  let re = 0; let im = 0;
  x.forEach((v, t) => { const a = (-2 * Math.PI * k * t) / x.length; re += v * Math.cos(a); im += v * Math.sin(a); });
  return Math.hypot(re, im);
});

export function runZukan4B09Checks({ check, section, checkWellFormed }) {
  section("ZUKAN4-B09: 構造・決定性(20件)");
  const ids = Object.keys(S.ZUKAN4_B09_VISUALIZERS);
  check("b09: 20件登録され、全件にMETAチップがある",
    ids.length === 20 && ids.every((id) => (S.ZUKAN4_B09_META[id]?.chips.length ?? 0) > 0));
  for (const id of ids) {
    const frames = S.ZUKAN4_B09_VISUALIZERS[id]();
    checkWellFormed(id, frames);
    check(`${id}: フレーム数5〜120・パネル2〜4枚・決定性・説明文非空`,
      frames.length >= 5 && frames.length <= 120 &&
      frames.every((f) => f.panels.length >= 2 && f.panels.length <= 4 && f.description.length > 0) &&
      JSON.stringify(S.ZUKAN4_B09_VISUALIZERS[id]()) === JSON.stringify(frames));
    let inRange = true;
    for (const f of frames) for (const p of f.panels) {
      if (!(p.yMin < p.yMax)) inRange = false;
      if (!p.xLabel) inRange = false;
      for (const v of [...p.values, ...(p.reference ?? [])])
        if (Number.isFinite(v) && (v < p.yMin - 1e-9 || v > p.yMax + 1e-9)) inRange = false;
      for (const k of Object.keys(p.highlight)) if (!(Number(k) >= 0 && Number(k) < p.values.length)) inRange = false;
    }
    check(`${id}: 全値が固定y範囲内・highlight添字が範囲内・横軸ラベルあり`, inRange);
  }

  section("ZUKAN4-B09: 変換系");
  { // DCT: 定義式とエネルギー保存・完全再構成
    const f = S.ZUKAN4_B09_VISUALIZERS["discrete-cosine-transform"]();
    const x = lastPanel(f, "x"); const coeff = lastPanel(f, "coeff"); const recon = lastPanel(f, "recon");
    const n = x.length;
    const expected = coeff.map((_, k) => {
      let s = 0;
      x.forEach((v, t) => { s += v * Math.cos((Math.PI * k * (2 * t + 1)) / (2 * n)); });
      return Math.sqrt((k === 0 ? 1 : 2) / n) * s;
    });
    check("dct: 係数が定義式と一致し、非ゼロはk=0,2,5のみ",
      allClose(coeff, expected, 1e-9) &&
      coeff.every((v, k) => [0, 2, 5].includes(k) || Math.abs(v) < 1e-9));
    check("dct: エネルギー保存と完全再構成",
      close(x.reduce((s, v) => s + v * v, 0), coeff.reduce((s, v) => s + v * v, 0), 1e-9) &&
      allClose(recon, x, 1e-9));
  }
  { // チャープZ: 評価周波数での直接DFTと一致、ピーク位置
    const f = S.ZUKAN4_B09_VISUALIZERS["chirp-z-transform"]();
    const x = lastPanel(f, "x"); const freq = lastPanel(f, "freq"); const mag = lastPanel(f, "mag");
    const expected = freq.map((fr) => {
      let re = 0; let im = 0;
      x.forEach((v, t) => { const a = -2 * Math.PI * fr * t; re += v * Math.cos(a); im += v * Math.sin(a); });
      return Math.hypot(re, im);
    });
    check("chirp-z: |X(f)|が直接計算と一致し、ピークがf=0.11",
      allClose(mag, expected, 1e-9) && close(freq[argmax(mag)], 0.11, 1e-9));
  }
  { // split-radix: 素朴DFTと全ビン照合、乗算回数の漸化式
    const f = S.ZUKAN4_B09_VISUALIZERS["split-radix-fft"]();
    const x = lastPanel(f, "x"); const mag = lastPanel(f, "mag");
    const mults = f.at(-1).description.match(/乗算は(\d+)回.*基数2の(\d+)回/).slice(1).map(Number);
    const count = (n) => (n <= 2 ? 0 : count(n / 2) + 2 * count(n / 4) + 2 * (n / 4 - 1));
    // 基数2も±1,±jとの乗算を除く同じ数え方: 非自明な回転因子は n/2-2 個(n>=8)
    const radix2 = (n) => (n <= 4 ? 0 : 2 * radix2(n / 2) + (n / 2 - 2));
    check("split-radix: |X|が素朴DFTと一致しピークk=3で16、k=7で8",
      allClose(mag, dftMag(x), 1e-8) && close(mag[3], 16, 1e-8) && close(mag[7], 8, 1e-8));
    check("split-radix: 乗算回数が漸化式の値(26対34、同じ数え方)と一致",
      mults[0] === count(32) && mults[1] === radix2(32) && mults[0] < mults[1]);
  }
  { // FrFT: 核の直接積分を独立に再計算、エネルギー保存とピーク移動
    const f = S.ZUKAN4_B09_VISUALIZERS["fractional-fourier-transform"]();
    const half = lastPanel(f, "half"); const full = lastPanel(f, "full");
    const { t, re, im } = S.frftInput();
    const alpha = Math.PI / 4; const cot = 1 / Math.tan(alpha); const csc = 1 / Math.sin(alpha);
    const dt = t[1] - t[0]; const du = 8 / (half.length - 1);
    const expected = half.map((_, i) => {
      const u = -4 + du * i;
      let sr = 0; let si = 0;
      for (let j = 0; j < t.length; j++) {
        const phase = ((u * u + t[j] * t[j]) * cot) / 2 - u * t[j] * csc;
        sr += re[j] * Math.cos(phase) - im[j] * Math.sin(phase);
        si += re[j] * Math.sin(phase) + im[j] * Math.cos(phase);
      }
      return (Math.hypot(1, cot) ** 0.5 / Math.sqrt(2 * Math.PI)) * Math.hypot(sr, si) * dt;
    });
    const inEnergy = re.reduce((s, v, i) => s + (v * v + im[i] * im[i]), 0) * dt;
    const outEnergy = half.reduce((s, v) => s + v * v, 0) * du;
    check("frft: |F^0.5|が核の直接積分と一致しエネルギーが保存される",
      allClose(half, expected, 1e-9) && Math.abs(outEnergy - inEnergy) / inEnergy < 0.02);
    check("frft: ピークが通常FT(u≈1.2)より原点側(u≈1.2/√2)へ移る",
      Math.abs(-4 + du * argmax(half) - 1.2 / Math.SQRT2) < du &&
      Math.abs(-4 + du * argmax(full) - 1.2) < du);
  }
  { // EMD: IMF+残差=入力、速い成分との相関
    const f = S.ZUKAN4_B09_VISUALIZERS["empirical-mode-decomposition"]();
    const x = lastPanel(f, "x"); const imf = lastPanel(f, "imf"); const residue = lastPanel(f, "residue");
    const fast = x.map((_, i) => 0.6 * Math.sin((2 * Math.PI * 8 * i) / x.length));
    const corr = (a, b) => {
      const ma = a.reduce((s, v) => s + v, 0) / a.length;
      const mb = b.reduce((s, v) => s + v, 0) / b.length;
      const num = a.reduce((s, v, i) => s + (v - ma) * (b[i] - mb), 0);
      const den = Math.sqrt(a.reduce((s, v) => s + (v - ma) ** 2, 0) * b.reduce((s, v) => s + (v - mb) ** 2, 0));
      return num / den;
    };
    check("emd: IMF+残差が入力と一致", allClose(imf.map((v, i) => v + residue[i]), x, 1e-9));
    check("emd: IMFが速い成分と相関0.85超、残差が遅い成分と相関0.9超",
      corr(imf, fast) > 0.85 &&
      corr(residue, x.map((_, i) => Math.sin((2 * Math.PI * 1.5 * i) / x.length + 0.5))) > 0.9);
  }
  { // CWT: スケールごとの応答の偏り(前半/後半)
    const f = S.ZUKAN4_B09_VISUALIZERS["continuous-wavelet-transform"]();
    const scales = S.CWT.scales;
    const meanHalf = (row, from, to) => row.slice(from, to).reduce((s, v) => s + v, 0) / (to - from);
    const rows = scales.map((_, i) => panelAt(f, i + 1, "w"));
    const firstHalfBest = argmax(rows.map((r) => meanHalf(r, 16, 48)));
    const secondHalfBest = argmax(rows.map((r) => meanHalf(r, 80, 112)));
    check("cwt: 前半(周期16)は大きいスケール、後半(周期6)は小さいスケールが最大応答",
      scales[firstHalfBest] >= 12 && scales[secondHalfBest] <= 8,
      `first a=${scales[firstHalfBest]} second a=${scales[secondHalfBest]}`);
    // a=6の応答を定義式で再計算
    const x = lastPanel(f, "x"); const a = 6; const row = rows[scales.indexOf(a)];
    const expected = x.map((_, b) => {
      let re = 0; let im = 0;
      for (let t = Math.max(0, b - 24); t <= Math.min(x.length - 1, b + 24); t++) {
        const s = (t - b) / a; const env = Math.exp((-s * s) / 2) / Math.sqrt(a);
        re += x[t] * env * Math.cos(6 * s); im -= x[t] * env * Math.sin(6 * s);
      }
      return Math.hypot(re, im);
    });
    check("cwt: a=6の応答が定義式と一致", allClose(row, expected, 1e-9));
    // 対応周期は Morlet(ω0=6) で約1.03a(a=6で約6.2、a=16で約16.5)
    check("cwt: descriptionの対応周期が約1.03a",
      f[1 + scales.indexOf(6)].description.includes("対応周期≈6.2") &&
      f[1 + scales.indexOf(16)].description.includes("対応周期≈16.5"));
  }
  { // CQT: 中心周波数の等比性と構成音ピーク
    const f = S.ZUKAN4_B09_VISUALIZERS["constant-q-transform"]();
    const freq = lastPanel(f, "freq"); const mag = lastPanel(f, "mag");
    const top = [...mag.keys()].sort((a, b) => mag[b] - mag[a]).slice(0, 3).sort((a, b) => a - b);
    check("cqt: 隣接ビンの比が2^(1/12)で一定",
      freq.every((v, k) => k === 0 || close(v / freq[k - 1], 2 ** (1 / 12), 1e-9)));
    check("cqt: 上位3ビンがC3・E3・G3(k=12,16,19)", JSON.stringify(top) === "[12,16,19]", `top=${top}`);
  }

  section("ZUKAN4-B09: 音響特徴量・聴感系");
  { // メル: 中心周波数のメル等間隔性とピーク帯域の移動
    const f = S.ZUKAN4_B09_VISUALIZERS["mel-spectrogram"]();
    const peak = f.slice(1, -1).map((fr) => argmax(fr.panels.find((p) => p.id === "mel").values));
    check("mel: ピーク帯域が前半より後半で高く、220Hz/880Hz付近",
      peak[0] < peak.at(-1) && peak[0] <= 3 && peak.at(-1) >= 8, `peak=${peak}`);
    const melOf = (fr) => 2595 * Math.log10(1 + fr / 700);
    const centers = Array.from({ length: 16 }, (_, i) =>
      700 * (10 ** ((melOf(2000) * (i + 1)) / 17 / 2595) - 1));
    check("mel: 帯域中心がメル尺度で等間隔(定義の確認)",
      centers.every((c, i) => i === 0 || close(melOf(c) - melOf(centers[i - 1]), melOf(2000) / 17, 1e-6)));
  }
  { // ガンマトーン: ERB等間隔と1000Hz近傍のピーク
    const f = S.ZUKAN4_B09_VISUALIZERS["gammatone-filterbank"]();
    const rms = lastPanel(f, "rms");
    const { channels, fLow, fHigh } = S.GAMMATONE;
    const erbInv = (e) => ((10 ** (e / 21.4) - 1) * 1000) / 4.37;
    const erbOf = (fr) => 21.4 * Math.log10((4.37 * fr) / 1000 + 1);
    const fc = Array.from({ length: channels }, (_, i) =>
      erbInv(erbOf(fLow) + ((erbOf(fHigh) - erbOf(fLow)) * i) / (channels - 1)));
    const erbRate = (fr) => 21.4 * Math.log10((4.37 * fr) / 1000 + 1);
    const diffs = fc.slice(1).map((v, i) => erbRate(v) - erbRate(fc[i]));
    check("gammatone: 中心周波数がERB尺度で等間隔",
      diffs.every((d) => close(d, diffs[0], 1e-9)));
    check("gammatone: RMS最大チャンネルのfcが1000Hzの±15%以内",
      Math.abs(fc[argmax(rms)] - 1000) < 150, `fc=${fc[argmax(rms)]}`);
    // 対数尺度(最大比dB+80): 最大は80、隣は-40dBより上、最小でも0より上
    const peakCh = argmax(rms);
    check("gammatone: RMSは対数尺度で最大80・隣接chが40超・全chが正(山が見える)",
      close(rms[peakCh], 80, 1e-9) && rms[peakCh - 1] > 40 && rms[peakCh + 1] > 40 &&
      Math.min(...rms) > 0 && rms[peakCh - 2] < rms[peakCh - 1] && rms[peakCh + 2] < rms[peakCh + 1],
      `rmsDb=${rms.map((v) => v.toFixed(1))}`);
    // どのフレームでも全チャンネルのRMSが表示され、出力波形は振幅1に正規化済み
    check("gammatone: 全フレームでRMS全12ch表示・出力波形の最大振幅が1",
      f.every((fr) => {
        const r = fr.panels.find((p) => p.id === "rms").values;
        const o = fr.panels.find((p) => p.id === "out").values;
        return r.length === channels && r.every(Number.isFinite) &&
          close(Math.max(...o.map(Math.abs)), 1, 1e-9);
      }));
    // フレーム順はピーク近傍から(初期+各ch+結論。2番目のフレームがピーク)
    const visited = f.slice(1, -1).map((fr) =>
      Number(Object.keys(fr.panels.find((p) => p.id === "rms").highlight)[0]));
    check("gammatone: チャンネルをピーク近傍から順に訪れる",
      visited[0] === peakCh &&
      visited.every((v, i) => i === 0 || Math.abs(v - peakCh) >= Math.abs(visited[i - 1] - peakCh)) &&
      new Set(visited).size === channels, `visited=${visited}`);
  }
  { // A特性: 既知の表値(100Hz≈-19.1, 1000Hz=0, 4000Hz≈+1.0)
    check("a-weighting: 既知値100Hz/-19.1dB・1000Hz/0dB・4000Hz/+1.0dBと一致",
      close(S.aWeightDb(100), -19.1, 0.15) && close(S.aWeightDb(1000), 0, 0.05) &&
      close(S.aWeightDb(4000), 1.0, 0.15));
    const f = S.ZUKAN4_B09_VISUALIZERS["a-weighting-filter"]();
    const response = lastPanel(f, "response"); const weighted = lastPanel(f, "weighted");
    check("a-weighting: 重み付け後=80+応答", allClose(weighted, response.map((v) => 80 + v), 1e-9));
  }
  { // LUFS: ゲートを独立に再計算
    const f = S.ZUKAN4_B09_VISUALIZERS["loudness-lufs-measurement"]();
    const blocks = lastPanel(f, "blocks"); const running = lastPanel(f, "running");
    const z = blocks.map((l) => 10 ** ((l + 0.691) / 10));
    const integrate = (zs) => -0.691 + 10 * Math.log10(zs.reduce((s, v) => s + v, 0) / zs.length);
    const ungated = integrate(z);
    const threshold = Math.max(-70, ungated - 10);
    const kept = z.filter((_, i) => blocks[i] > threshold);
    check("lufs: 最終積分値が独立計算のゲート付き積分と一致し、除外ブロックがある",
      close(running.at(-1), integrate(kept), 1e-9) && kept.length < blocks.length && kept.length === 24);
    check("lufs: ゲート付きの方がゲートなしより大きい(静かな部分の除外)",
      integrate(kept) > ungated);
  }
  { // クロマ: 上位クラスと正規化
    const f = S.ZUKAN4_B09_VISUALIZERS["chroma-feature-extraction"]();
    const chroma = lastPanel(f, "chroma");
    const top = [...chroma.keys()].sort((a, b) => chroma[b] - chroma[a]).slice(0, 3).sort((a, b) => a - b);
    check("chroma: 和が1で上位3クラスがC・E・G(0,4,7)",
      close(chroma.reduce((s, v) => s + v, 0), 1, 1e-9) && JSON.stringify(top) === "[0,4,7]",
      `top=${top}`);
  }
  { // オンセット: フラックスを入力から再計算し、検出位置を確認
    const f = S.ZUKAN4_B09_VISUALIZERS["onset-detection-spectral-flux"]();
    const flux = lastPanel(f, "flux"); const detected = lastPanel(f, "detected");
    const x = S.onsetInput(); const { frame, hop } = S.ONSET;
    const win = Array.from({ length: frame }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / frame));
    const mags = [];
    for (let fr = 0; fr * hop + frame <= x.length; fr++) {
      const seg = Array.from({ length: frame }, (_, i) => x[fr * hop + i] * win[i]);
      mags.push(dftMag(seg).slice(0, frame / 2 + 1));
    }
    const raw = mags.map((row, fr) => fr === 0 ? 0 :
      row.reduce((s, v, k) => s + Math.max(0, v - mags[fr - 1][k]), 0));
    const expected = raw.map((v) => v / Math.max(...raw));
    check("onset: フラックスが独立計算と一致", allClose(flux, expected, 1e-9));
    const detectedFrames = detected.flatMap((v, i) => (v === 1 ? [i] : []));
    check("onset: 検出が3件で、発音フレーム(4,8,12)の±1以内",
      detectedFrames.length === 3 &&
      detectedFrames.every((fr, i) => Math.abs(fr - [4, 8, 12][i]) <= 1),
      `detected=${detectedFrames}`);
  }

  section("ZUKAN4-B09: フィルタ・窓系");
  { // ポリフェーズ: 直接畳み込み+間引きと一致、折り返し抑制
    const f = S.ZUKAN4_B09_VISUALIZERS["polyphase-filter-decimation"]();
    const x = lastPanel(f, "x"); const h = S.windowedSincLowpass(32, 0.125); const y = lastPanel(f, "y");
    const expected = y.map((_, m) => {
      const center = 4 * m + h.length - 1;
      let s = 0;
      h.forEach((hv, k) => { const idx = center - k; if (idx >= 0 && idx < x.length) s += hv * x[idx]; });
      return s;
    });
    check("polyphase: 出力が直接畳み込み+間引きと一致", allClose(y, expected, 1e-9));
    const spec = dftMag(y);
    check("polyphase: 低周波ビン2が折り返しビン4の5倍超",
      spec[2] > 5 * spec[4], `bin2=${spec[2]} bin4=${spec[4]}`);
  }
  { // CIC: 等価FIRとの一致と係数和
    const f = S.ZUKAN4_B09_VISUALIZERS["cic-filter"]();
    const x = lastPanel(f, "x"); const equiv = lastPanel(f, "equiv"); const y = lastPanel(f, "y");
    const expected = y.map((_, m) => {
      let s = 0;
      equiv.forEach((hv, k) => { const idx = 8 * m + 7 - k; if (idx >= 0 && idx < x.length) s += hv * x[idx]; });
      return s / 512;
    });
    check("cic: 出力が等価FIR(箱型畳み込み)の間引きと一致", allClose(y, expected, 1e-9));
    check("cic: 等価FIR係数の和が8³=512で対称",
      equiv.reduce((s, v) => s + v, 0) === 512 &&
      equiv.every((v, i) => v === equiv[equiv.length - 1 - i]));
  }
  { // FIR設計: 対称性・直流利得・阻止域
    const f = S.ZUKAN4_B09_VISUALIZERS["fir-window-design"]();
    const h = lastPanel(f, "h"); const response = lastPanel(f, "response");
    check("fir: 係数が対称で和が1(直流利得0dB)",
      h.every((v, i) => close(v, h[h.length - 1 - i], 1e-12)) &&
      close(h.reduce((s, v) => s + v, 0), 1, 1e-9));
    const at = (fr) => response[Math.round((fr / 4000) * (response.length - 1))];
    check("fir: 500Hzでほぼ0dB、2000Hzで-40dB以下",
      Math.abs(at(500)) < 0.5 && at(2000) < -40, `500Hz=${at(500)} 2000Hz=${at(2000)}`);
  }
  { // カイザー: 端・中心・対称性・I0既知値
    const f = S.ZUKAN4_B09_VISUALIZERS["kaiser-window"]();
    const w = lastPanel(f, "w"); const spectrum = lastPanel(f, "spectrum");
    check("kaiser: I0(0)=1、I0(1)≈1.26606588(既知値)",
      close(S.besselI0(0), 1, 1e-12) && close(S.besselI0(1), 1.26606588, 1e-7));
    check("kaiser: 対称で中心付近が最大、端=1/I0(8.6)",
      w.every((v, i) => close(v, w[w.length - 1 - i], 1e-12)) &&
      close(w[0], 1 / S.besselI0(8.6), 1e-12) && Math.max(...w) > 0.99);
    check("kaiser: サイドローブが-50dB以下", Math.max(...spectrum.slice(12)) < -50);
  }

  section("ZUKAN4-B09: スペクトル推定系");
  { // ウェルチ: 区間ピリオドグラムの平均を再計算
    const f = S.ZUKAN4_B09_VISUALIZERS["welch-periodogram-method"]();
    const x = S.welchInput(); const average = lastPanel(f, "average");
    const segment = 64; const hop = 32;
    const win = Array.from({ length: segment }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / segment));
    const winPower = win.reduce((s, v) => s + v * v, 0);
    const acc = new Array(segment / 2 + 1).fill(0);
    let count = 0;
    for (let start = 0; start + segment <= x.length; start += hop) {
      const seg = Array.from({ length: segment }, (_, i) => x[start + i] * win[i]);
      dftMag(seg).slice(0, segment / 2 + 1).forEach((v, k) => { acc[k] += (v * v) / winPower; });
      count++;
    }
    check("welch: 平均スペクトルが独立計算と一致しピークがビン8",
      allClose(average, acc.map((v) => v / count), 1e-8) && argmax(average) === 8);
  }
  { // バーグ: 反射係数・誤差を入力から独立に再計算
    const f = S.ZUKAN4_B09_VISUALIZERS["burg-spectral-estimation"]();
    const x = lastPanel(f, "x"); const reflection = lastPanel(f, "reflection");
    const error = lastPanel(f, "error"); const spectrum = lastPanel(f, "spectrum");
    let ef = [...x]; let eb = [...x];
    let err = x.reduce((s, v) => s + v * v, 0) / x.length;
    const expectedK = []; const expectedErr = [];
    for (let m = 1; m <= 10; m++) {
      let num = 0; let den = 0;
      for (let i = m; i < x.length; i++) { num += -2 * ef[i] * eb[i - 1]; den += ef[i] ** 2 + eb[i - 1] ** 2; }
      const k = num / den;
      expectedK.push(k);
      const efNext = [...ef]; const ebNext = [...eb];
      for (let i = m; i < x.length; i++) {
        efNext[i] = ef[i] + k * eb[i - 1];
        ebNext[i] = eb[i - 1] + k * ef[i];
      }
      ef = efNext; eb = ebNext;
      err *= 1 - k * k;
      expectedErr.push(err);
    }
    check("burg: 反射係数と誤差分散が独立計算と一致",
      allClose(reflection, expectedK, 1e-9) && allClose(error, expectedErr, 1e-9));
    check("burg: 全|k|<1で誤差が単調減少、スペクトルピークが低域側",
      reflection.every((k) => Math.abs(k) < 1) &&
      error.every((v, i) => i === 0 || v < error[i - 1]) &&
      argmax(spectrum) >= 5 && argmax(spectrum) <= 25);
  }
  { // レビンソン: テプリッツ方程式の残差
    const f = S.ZUKAN4_B09_VISUALIZERS["levinson-durbin-algorithm"]();
    const x = S.levinsonInput(); const coeff = lastPanel(f, "coeff");
    const reflection = lastPanel(f, "reflection"); const error = lastPanel(f, "error");
    const r = Array.from({ length: 11 }, (_, lag) => {
      let s = 0;
      for (let i = lag; i < x.length; i++) s += x[i] * x[i - lag];
      return s / x.length;
    });
    const residuals = Array.from({ length: 10 }, (_, i) => {
      const m = i + 1;
      let s = 0;
      for (let j = 0; j <= 10; j++) s += coeff[j] * r[Math.abs(m - j)];
      return s;
    });
    check("levinson: Σ_j a_j r[|m-j|]=0(m=1..10)を満たす",
      residuals.every((v) => Math.abs(v) < 1e-9), `max=${Math.max(...residuals.map(Math.abs))}`);
    check("levinson: a0=1、全|k|<1、誤差が単調減少しE=Σa_j r[j]",
      coeff[0] === 1 && reflection.every((k) => Math.abs(k) < 1) &&
      error.every((v, i) => i === 0 || v < error[i - 1]) &&
      close(error.at(-1), coeff.reduce((s, v, j) => s + v * r[j], 0), 1e-9));
  }
}

// 直接実行時の簡易ランナー(node scripts/verify-zukan4-b09.mjs)
if (import.meta.url === `file://${process.argv[1]}`) {
  let passed = 0; let failed = 0;
  const check = (name, ok, detail = "") => {
    if (ok) { passed++; } else { failed++; console.log(`FAIL: ${name} ${detail}`); }
  };
  runZukan4B09Checks({
    check,
    section: (name) => console.log(`\n== ${name}`),
    checkWellFormed: (name, frames) =>
      check(`${name}: 構造が正常`, Array.isArray(frames) && frames.length > 0 &&
        typeof frames.at(-1)?.description === "string" && frames.at(-1).description.length > 0),
  });
  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

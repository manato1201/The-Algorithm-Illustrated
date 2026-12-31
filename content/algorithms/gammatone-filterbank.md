---
name: ガンマトーンフィルタバンク(Gammatone Filterbank)
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(C・N・L)(Cはチャンネル数、Lはインパルス応答長)
summary: 聴覚系の周波数分析を模した帯域フィルタの並び。各チャンネルの中心周波数と帯域幅がERB尺度で決まり、音の知覚的な分解に使われる。
---

## 概要

人間の内耳(蝸牛)では、基底膜の場所ごとに共振する周波数が異なり、音は場所ごとの振動として周波数分解される。この聴覚フィルタの特性を数式で近似したものがガンマトーンフィルタで、そのインパルス応答がガンマ分布に似た包絡を持つことから名付けられた。中心周波数の異なるガンマトーンフィルタを並べたフィルタバンクは、聴覚モデル・補聴器の信号処理・音声特徴抽出など、「耳がどう聞いているか」を模したい場面で使われる。メルフィルタバンクがスペクトル上の重み付けであるのに対し、こちらは時間領域のフィルタとして信号そのものを帯域ごとに分離できる点が異なる。

## 仕組み

中心周波数fcのガンマトーンフィルタのインパルス応答は、次数4の形が標準的に使われる。

`g(t) = t³ · exp(−2πb·t) · cos(2πfc·t)` (t≥0)

1. 包絡t³·exp(−2πbt)は、立ち上がってから減衰するガンマ分布型。bが帯域幅を決める
2. bは等価矩形帯域幅(ERB)から決める。ERB(fc) = 24.7·(4.37·fc/1000 + 1) Hz で、b = 1.019·ERB とするのが標準的な近似
3. チャンネルの中心周波数はERB尺度 ERB-rate(f) = 21.4·log₁₀(4.37f/1000 + 1) で等間隔に置く。低域では密に、高域では疎になる
4. 各チャンネルで入力信号とインパルス応答を畳み込むと、その帯域成分の時間波形が得られる。包絡(ヒルベルト変換の絶対値など)を取れば帯域ごとのエネルギーの時間変化になる
5. 実装では、IIRフィルタの縦列として実現する方法が効率的だが、FIRとして切り取って畳み込む方法でも近似できる

## 特性・トレードオフ

- **聴覚に忠実な帯域分割**: 帯域幅が周波数とともに広がる様子が実測の聴覚フィルタに合うよう調整されている。マスキング現象のモデル化などに向く
- **時間波形が得られる**: スペクトル上の重み付けと違い、帯域ごとの信号を時間領域で取り出せるため、包絡抽出や再合成に使える
- **完全再構成ではない**: チャンネル出力を単純に足しても元の信号には戻らない。再合成が必要な用途では位相の扱いに工夫が要る
- **計算コスト**: チャンネル数×応答長に比例する。IIR実現やFFT経由の畳み込みで軽減できる
- **使いどころ**: 聴覚モデル、補聴器・人工内耳の前処理、音声特徴抽出、音質評価

## 使うときの注意

ERBの式やbの係数は、聴覚実験に基づく近似値であり、研究によって微妙に異なる値が使われる。再現性が要る場合は、採用した式と係数を明記すること。また低域チャンネルはインパルス応答が長く、FIRで切り取る場合は長さを十分に取る必要がある。

## 実装例

ERB尺度で等間隔な中心周波数列を作り、各チャンネル出力のRMSを返す。インパルス応答はエネルギーで正規化する。

```python
import math

def gammatone_rms(x: list[float], fs: float, channels: int,
                  f_low: float, f_high: float) -> list[float]:
    def erb_rate(f: float) -> float:
        return 21.4 * math.log10(4.37 * f / 1000 + 1)
    def erb_rate_inv(e: float) -> float:
        return (10 ** (e / 21.4) - 1) * 1000 / 4.37
    centers = [erb_rate_inv(erb_rate(f_low) +
               (erb_rate(f_high) - erb_rate(f_low)) * i / (channels - 1))
               for i in range(channels)]
    tap_len = 256
    out = []
    for fc in centers:
        b = 1.019 * 24.7 * (4.37 * fc / 1000 + 1)
        g = []
        for t in range(tap_len):
            s = t / fs
            g.append(s ** 3 * math.exp(-2 * math.pi * b * s) * math.cos(2 * math.pi * fc * s))
        norm = math.sqrt(sum(v * v for v in g))
        taps = [v / norm for v in g]
        energy = 0.0
        count = 0
        for n in range(len(x)):
            y = sum(taps[k] * x[n - k] for k in range(min(tap_len, n + 1)))
            if n >= tap_len:
                energy += y * y
                count += 1
        out.append(math.sqrt(energy / max(1, count)))
    return out
```

```typescript
function gammatoneRms(
  x: number[], fs: number, channels: number, fLow: number, fHigh: number,
): number[] {
  const erbRate = (f: number): number => 21.4 * Math.log10((4.37 * f) / 1000 + 1);
  const erbRateInv = (e: number): number => ((10 ** (e / 21.4) - 1) * 1000) / 4.37;
  const centers = Array.from({ length: channels }, (_, i) =>
    erbRateInv(erbRate(fLow) + ((erbRate(fHigh) - erbRate(fLow)) * i) / (channels - 1)));
  const tapLen = 256;
  return centers.map((fc) => {
    const b = 1.019 * 24.7 * ((4.37 * fc) / 1000 + 1);
    const g = Array.from({ length: tapLen }, (_, t) => {
      const s = t / fs;
      return s ** 3 * Math.exp(-2 * Math.PI * b * s) * Math.cos(2 * Math.PI * fc * s);
    });
    const norm = Math.sqrt(g.reduce((sum, v) => sum + v * v, 0));
    const taps = g.map((v) => v / norm);
    let energy = 0;
    let count = 0;
    for (let n = 0; n < x.length; n++) {
      let y = 0;
      for (let k = 0; k < Math.min(tapLen, n + 1); k++) y += taps[k] * x[n - k];
      if (n >= tapLen) {
        energy += y * y;
        count++;
      }
    }
    return Math.sqrt(energy / Math.max(1, count));
  });
}
```

```cpp
#include <vector>
#include <cmath>
#include <algorithm>
#include <numbers>

std::vector<double> gammatoneRms(const std::vector<double>& x, double fs, int channels,
                                 double fLow, double fHigh) {
    auto erbRate = [](double f) { return 21.4 * std::log10(4.37 * f / 1000 + 1); };
    auto erbRateInv = [](double e) { return (std::pow(10.0, e / 21.4) - 1) * 1000 / 4.37; };
    const int tapLen = 256;
    std::vector<double> out;
    for (int i = 0; i < channels; i++) {
        double fc = erbRateInv(erbRate(fLow) +
                    (erbRate(fHigh) - erbRate(fLow)) * i / (channels - 1));
        double b = 1.019 * 24.7 * (4.37 * fc / 1000 + 1);
        std::vector<double> taps(tapLen);
        double norm = 0;
        for (int t = 0; t < tapLen; t++) {
            double s = t / fs;
            taps[t] = s * s * s * std::exp(-2 * std::numbers::pi * b * s) * std::cos(2 * std::numbers::pi * fc * s);
            norm += taps[t] * taps[t];
        }
        norm = std::sqrt(norm);
        for (double& v : taps) v /= norm;
        double energy = 0;
        int count = 0;
        for (int n = 0; n < (int)x.size(); n++) {
            double y = 0;
            for (int k = 0; k < std::min(tapLen, n + 1); k++) y += taps[k] * x[n - k];
            if (n >= tapLen) { energy += y * y; count++; }
        }
        out.push_back(std::sqrt(energy / std::max(1, count)));
    }
    return out;
}
```

```rust
fn gammatone_rms(x: &[f64], fs: f64, channels: usize, f_low: f64, f_high: f64) -> Vec<f64> {
    let erb_rate = |f: f64| 21.4 * (4.37 * f / 1000.0 + 1.0).log10();
    let erb_rate_inv = |e: f64| (10f64.powf(e / 21.4) - 1.0) * 1000.0 / 4.37;
    let tap_len = 256usize;
    (0..channels)
        .map(|i| {
            let fc = erb_rate_inv(
                erb_rate(f_low) + (erb_rate(f_high) - erb_rate(f_low)) * i as f64 / (channels - 1) as f64,
            );
            let b = 1.019 * 24.7 * (4.37 * fc / 1000.0 + 1.0);
            let mut taps: Vec<f64> = (0..tap_len)
                .map(|t| {
                    let s = t as f64 / fs;
                    s.powi(3) * (-2.0 * std::f64::consts::PI * b * s).exp()
                        * (2.0 * std::f64::consts::PI * fc * s).cos()
                })
                .collect();
            let norm = taps.iter().map(|v| v * v).sum::<f64>().sqrt();
            for v in &mut taps {
                *v /= norm;
            }
            let (mut energy, mut count) = (0.0, 0usize);
            for n in 0..x.len() {
                let mut y = 0.0;
                for k in 0..tap_len.min(n + 1) {
                    y += taps[k] * x[n - k];
                }
                if n >= tap_len {
                    energy += y * y;
                    count += 1;
                }
            }
            (energy / count.max(1) as f64).sqrt()
        })
        .collect()
}
```

```csharp
static double[] GammatoneRms(double[] x, double fs, int channels, double fLow, double fHigh)
{
    double ErbRate(double f) => 21.4 * Math.Log10(4.37 * f / 1000 + 1);
    double ErbRateInv(double e) => (Math.Pow(10, e / 21.4) - 1) * 1000 / 4.37;
    const int tapLen = 256;
    var outArr = new double[channels];
    for (int i = 0; i < channels; i++)
    {
        double fc = ErbRateInv(ErbRate(fLow) +
            (ErbRate(fHigh) - ErbRate(fLow)) * i / (channels - 1));
        double b = 1.019 * 24.7 * (4.37 * fc / 1000 + 1);
        var taps = new double[tapLen];
        double norm = 0;
        for (int t = 0; t < tapLen; t++)
        {
            double s = t / fs;
            taps[t] = s * s * s * Math.Exp(-2 * Math.PI * b * s) * Math.Cos(2 * Math.PI * fc * s);
            norm += taps[t] * taps[t];
        }
        norm = Math.Sqrt(norm);
        for (int t = 0; t < tapLen; t++) taps[t] /= norm;
        double energy = 0;
        int count = 0;
        for (int n = 0; n < x.Length; n++)
        {
            double y = 0;
            for (int k = 0; k < Math.Min(tapLen, n + 1); k++) y += taps[k] * x[n - k];
            if (n >= tapLen) { energy += y * y; count++; }
        }
        outArr[i] = Math.Sqrt(energy / Math.Max(1, count));
    }
    return outArr;
}
```

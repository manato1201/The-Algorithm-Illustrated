---
name: 定Q変換(Constant-Q Transform)
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(B・N)(Bはビン数。窓長はビンごとに異なる)
summary: 中心周波数が対数間隔で、相対帯域幅Qが全ビンで一定になる変換。半音単位でビンを置けるため、音楽信号の音高解析に直接使える。
---

## 概要

音楽の音高は対数尺度で並んでいる。1オクターブ上の音は周波数が2倍で、半音は2^(1/12)倍である。通常のDFTは周波数を線形間隔に区切るため、低音域では半音の間隔がビン幅より狭くなって音を区別できず、高音域では逆にビンが細かすぎる。定Q変換(CQT、Constant-Q Transform)は、ビンの中心周波数を対数間隔に置き、各ビンの帯域幅を中心周波数に比例させる(比Q=中心周波数/帯域幅が一定)ことで、半音ごとに1ビンという音楽に自然な表現を与える。自動採譜やコード認識の前段として広く使われる。

## 仕組み

1. ビンkの中心周波数を f_k = f_min · 2^(k/B) とする。Bは1オクターブあたりのビン数で、半音単位ならB=12
2. Q = 1/(2^(1/B) − 1) と定めると、隣接ビンの帯域がちょうど接する。B=12ではQ≈16.8
3. ビンkの窓長を N_k = Q・fs/f_k とする。低い周波数ほど長い窓、高い周波数ほど短い窓になる
4. 各ビンでは、窓(ハニング窓など)を掛けた信号と周波数f_kの複素正弦波との内積を取る。窓長がビンごとに違う点がDFTと異なる
5. 時間方向に窓をずらしながら繰り返すと、横軸時間・縦軸音高のスペクトログラム(コンスタントQスペクトログラム)が得られる

## 特性・トレードオフ

- **音高に直結する表現**: ビンが半音に対応するため、ピークの位置がそのまま音名として読める。和音の構成音や旋律の追跡に向く
- **低音域の時間分解能が低い**: 低いビンほど窓が長く、発音時刻の特定がぼやける。低音の速いパッセージでは不利になる
- **計算の工夫が要る**: ビンごとに窓長が違うため単一のFFTでは計算できず、素朴にはビンごとの内積になる。FFTの結果へ疎な核行列を掛ける高速化が知られている
- **使いどころ**: 自動採譜、コード認識、音高推定、音楽構造解析の特徴量

## 使うときの注意

最低周波数f_minを低くしすぎると、そのビンの窓長が信号長を超えてしまう。解析したい最低音と、許容できる時間分解能からf_minとBを決める必要がある。また倍音は上のビンにもピークを作るため、基音の判定には倍音構造の考慮が要る。

## 実装例

1フレーム分のCQTの大きさを求める。窓は信号の中央に置き、窓長が信号長を超えるビンは切り詰める(そのビンではQは維持できない)。

```python
import cmath
import math

def cqt_magnitudes(x: list[float], fs: float, fmin: float, bins: int,
                   bins_per_octave: int = 12) -> list[float]:
    q = 1 / (2 ** (1 / bins_per_octave) - 1)
    out = []
    for k in range(bins):
        f = fmin * 2 ** (k / bins_per_octave)
        length = min(len(x), max(8, math.ceil(q * fs / f)))
        start = (len(x) - length) // 2
        s = 0j
        w_sum = 0.0
        for i in range(length):
            w = 0.5 - 0.5 * math.cos(2 * math.pi * i / length)
            s += x[start + i] * w * cmath.exp(-2j * math.pi * f * (start + i) / fs)
            w_sum += w
        out.append(2 * abs(s) / w_sum)
    return out
```

```typescript
function cqtMagnitudes(
  x: number[], fs: number, fmin: number, bins: number, binsPerOctave = 12,
): number[] {
  const q = 1 / (2 ** (1 / binsPerOctave) - 1);
  return Array.from({ length: bins }, (_, k) => {
    const f = fmin * 2 ** (k / binsPerOctave);
    const length = Math.min(x.length, Math.max(8, Math.ceil((q * fs) / f)));
    const start = Math.floor((x.length - length) / 2);
    let re = 0;
    let im = 0;
    let wSum = 0;
    for (let i = 0; i < length; i++) {
      const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / length);
      const a = (-2 * Math.PI * f * (start + i)) / fs;
      re += x[start + i] * w * Math.cos(a);
      im += x[start + i] * w * Math.sin(a);
      wSum += w;
    }
    return (2 * Math.hypot(re, im)) / wSum;
  });
}
```

```cpp
#include <vector>
#include <cmath>
#include <complex>
#include <algorithm>
#include <numbers>

std::vector<double> cqtMagnitudes(const std::vector<double>& x, double fs, double fmin,
                                  int bins, int binsPerOctave = 12) {
    double q = 1 / (std::pow(2.0, 1.0 / binsPerOctave) - 1);
    std::vector<double> out(bins);
    for (int k = 0; k < bins; k++) {
        double f = fmin * std::pow(2.0, (double)k / binsPerOctave);
        int length = std::min((int)x.size(), std::max(8, (int)std::ceil(q * fs / f)));
        int start = ((int)x.size() - length) / 2;
        std::complex<double> s = 0;
        double wSum = 0;
        for (int i = 0; i < length; i++) {
            double w = 0.5 - 0.5 * std::cos(2 * std::numbers::pi * i / length);
            s += x[start + i] * w *
                 std::exp(std::complex<double>(0, -2 * std::numbers::pi * f * (start + i) / fs));
            wSum += w;
        }
        out[k] = 2 * std::abs(s) / wSum;
    }
    return out;
}
```

```rust
fn cqt_magnitudes(x: &[f64], fs: f64, fmin: f64, bins: usize, bins_per_octave: f64) -> Vec<f64> {
    let q = 1.0 / (2f64.powf(1.0 / bins_per_octave) - 1.0);
    (0..bins)
        .map(|k| {
            let f = fmin * 2f64.powf(k as f64 / bins_per_octave);
            let length = x.len().min(((q * fs / f).ceil() as usize).max(8));
            let start = (x.len() - length) / 2;
            let (mut re, mut im, mut w_sum) = (0.0, 0.0, 0.0);
            for i in 0..length {
                let w = 0.5 - 0.5 * (2.0 * std::f64::consts::PI * i as f64 / length as f64).cos();
                let a = -2.0 * std::f64::consts::PI * f * (start + i) as f64 / fs;
                re += x[start + i] * w * a.cos();
                im += x[start + i] * w * a.sin();
                w_sum += w;
            }
            2.0 * (re * re + im * im).sqrt() / w_sum
        })
        .collect()
}
```

```csharp
static double[] CqtMagnitudes(double[] x, double fs, double fmin, int bins,
                              int binsPerOctave = 12)
{
    double q = 1 / (Math.Pow(2, 1.0 / binsPerOctave) - 1);
    var outArr = new double[bins];
    for (int k = 0; k < bins; k++)
    {
        double f = fmin * Math.Pow(2, (double)k / binsPerOctave);
        int length = Math.Min(x.Length, Math.Max(8, (int)Math.Ceiling(q * fs / f)));
        int start = (x.Length - length) / 2;
        double re = 0, im = 0, wSum = 0;
        for (int i = 0; i < length; i++)
        {
            double w = 0.5 - 0.5 * Math.Cos(2 * Math.PI * i / length);
            double a = -2 * Math.PI * f * (start + i) / fs;
            re += x[start + i] * w * Math.Cos(a);
            im += x[start + i] * w * Math.Sin(a);
            wSum += w;
        }
        outArr[k] = 2 * Math.Sqrt(re * re + im * im) / wSum;
    }
    return outArr;
}
```

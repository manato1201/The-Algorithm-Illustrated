---
name: メルスペクトログラム(Mel Spectrogram)
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(F・(N log N + B・N))(Fはフレーム数、Bは帯域数)
summary: STFTの振幅スペクトルを、人間の聴覚に合わせたメル尺度の三角フィルタで束ねた時間-周波数表現。音声認識や音響イベント検出の入力特徴量として標準的。
---

## 概要

人間の耳は周波数の違いに対する感度が一様ではない。低い周波数ではわずかな違いを聞き分けられるが、高い周波数では大きな差がないと区別できない。この知覚特性に合わせて周波数軸を圧縮した尺度がメル尺度で、スペクトログラムをメル尺度で表したものがメルスペクトログラムである。音声認識の特徴量MFCCの中間表現として生まれ、現在では深層学習モデルへ直接入力する時間-周波数表現として、音声合成・音響イベント検出・音楽解析まで幅広く使われている。

## 仕組み

1. 信号を短いフレーム(20〜40ms程度)に切り、窓を掛けてFFTし、パワースペクトルを得る(STFT)
2. 周波数をメル尺度へ変換する。代表的な式は mel(f) = 2595·log₁₀(1 + f/700) で、低域ではほぼ線形、高域では対数的に圧縮される
3. メル尺度で等間隔に置いた中心周波数を持つ三角フィルタをB個用意し、各フィルタでパワースペクトルの重み付き和を取る。低域のフィルタは狭く、高域のフィルタは広い
4. 帯域エネルギーに対数(log)を取って圧縮する。人間の音量知覚が対数的であることに対応し、値の分布も学習に扱いやすくなる
5. フレームを時間方向に並べると、横軸時間・縦軸メル帯域の行列(メルスペクトログラム)になる

## 特性・トレードオフ

- **知覚に合った圧縮**: 耳が区別できない高域の細部を束ねることで、次元を落としながら音の識別に必要な情報を残せる。帯域数64〜128程度がよく使われる
- **位相情報を捨てる**: 振幅(パワー)だけを使うため、そのままでは波形へ完全には戻せない。音声合成では位相を推定するボコーダが別途必要になる
- **パラメータ依存**: フレーム長・ホップ・帯域数・周波数範囲の選び方で表現が変わる。学習と推論で設定を一致させることが重要
- **使いどころ**: 音声認識・合成の入力特徴量、音響イベント検出、環境音分類、音楽タグ付け

## よくある誤解

メルスペクトログラムは「耳の仕組みを正確に再現したもの」ではない。メル尺度は聴覚実験から得られた近似式であり、フィルタバンクも三角形状という単純化を含む。あくまで知覚に寄せた実用的な圧縮表現である。

## 実装例

1フレーム分のメル帯域エネルギー(対数)を求める。フレームをずらして繰り返せばスペクトログラムになる。実装例のDFTは定義式の直接計算(O(N²))で、計算量欄の値はFFTを使う場合のもの。

```python
import cmath
import math

def mel_spectrum(x: list[float], fs: float, bands: int) -> list[float]:
    n = len(x)
    # パワースペクトル(窓付きDFTの直接計算)
    power = []
    for k in range(n // 2 + 1):
        s = 0j
        for t in range(n):
            w = 0.5 - 0.5 * math.cos(2 * math.pi * t / n)
            s += x[t] * w * cmath.exp(-2j * math.pi * k * t / n)
        power.append(abs(s) ** 2)
    mel_max = 2595 * math.log10(1 + (fs / 2) / 700)
    edges = [700 * (10 ** (mel_max * i / (bands + 1) / 2595) - 1) for i in range(bands + 2)]
    out = []
    for b in range(bands):
        total = 0.0
        for k, p in enumerate(power):
            f = k * fs / n
            if edges[b] < f < edges[b + 1]:
                w = (f - edges[b]) / (edges[b + 1] - edges[b])
            elif edges[b + 1] <= f < edges[b + 2]:
                w = (edges[b + 2] - f) / (edges[b + 2] - edges[b + 1])
            else:
                w = 0.0
            total += w * p
        out.append(math.log10(total + 1e-9))
    return out
```

```typescript
function melSpectrum(x: number[], fs: number, bands: number): number[] {
  const n = x.length;
  const power: number[] = [];
  for (let k = 0; k <= n / 2; k++) {
    let re = 0;
    let im = 0;
    for (let t = 0; t < n; t++) {
      const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / n);
      const a = (-2 * Math.PI * k * t) / n;
      re += x[t] * w * Math.cos(a);
      im += x[t] * w * Math.sin(a);
    }
    power.push(re * re + im * im);
  }
  const melMax = 2595 * Math.log10(1 + fs / 2 / 700);
  const edges = Array.from({ length: bands + 2 }, (_, i) =>
    700 * (10 ** ((melMax * i) / (bands + 1) / 2595) - 1));
  return Array.from({ length: bands }, (_, b) => {
    let total = 0;
    power.forEach((p, k) => {
      const f = (k * fs) / n;
      let w = 0;
      if (f > edges[b] && f < edges[b + 1]) w = (f - edges[b]) / (edges[b + 1] - edges[b]);
      else if (f >= edges[b + 1] && f < edges[b + 2])
        w = (edges[b + 2] - f) / (edges[b + 2] - edges[b + 1]);
      total += w * p;
    });
    return Math.log10(total + 1e-9);
  });
}
```

```cpp
#include <vector>
#include <cmath>
#include <complex>
#include <numbers>

std::vector<double> melSpectrum(const std::vector<double>& x, double fs, int bands) {
    int n = (int)x.size();
    std::vector<double> power;
    for (int k = 0; k <= n / 2; k++) {
        std::complex<double> s = 0;
        for (int t = 0; t < n; t++) {
            double w = 0.5 - 0.5 * std::cos(2 * std::numbers::pi * t / n);
            s += x[t] * w * std::exp(std::complex<double>(0, -2 * std::numbers::pi * k * t / n));
        }
        power.push_back(std::norm(s));
    }
    double melMax = 2595 * std::log10(1 + (fs / 2) / 700);
    std::vector<double> edges(bands + 2);
    for (int i = 0; i < bands + 2; i++)
        edges[i] = 700 * (std::pow(10.0, melMax * i / (bands + 1) / 2595) - 1);
    std::vector<double> out(bands);
    for (int b = 0; b < bands; b++) {
        double total = 0;
        for (int k = 0; k < (int)power.size(); k++) {
            double f = k * fs / n;
            double w = 0;
            if (f > edges[b] && f < edges[b + 1])
                w = (f - edges[b]) / (edges[b + 1] - edges[b]);
            else if (f >= edges[b + 1] && f < edges[b + 2])
                w = (edges[b + 2] - f) / (edges[b + 2] - edges[b + 1]);
            total += w * power[k];
        }
        out[b] = std::log10(total + 1e-9);
    }
    return out;
}
```

```rust
fn mel_spectrum(x: &[f64], fs: f64, bands: usize) -> Vec<f64> {
    let n = x.len();
    let mut power = Vec::new();
    for k in 0..=n / 2 {
        let (mut re, mut im) = (0.0, 0.0);
        for t in 0..n {
            let w = 0.5 - 0.5 * (2.0 * std::f64::consts::PI * t as f64 / n as f64).cos();
            let a = -2.0 * std::f64::consts::PI * k as f64 * t as f64 / n as f64;
            re += x[t] * w * a.cos();
            im += x[t] * w * a.sin();
        }
        power.push(re * re + im * im);
    }
    let mel_max = 2595.0 * (1.0 + (fs / 2.0) / 700.0).log10();
    let edges: Vec<f64> = (0..bands + 2)
        .map(|i| 700.0 * (10f64.powf(mel_max * i as f64 / (bands + 1) as f64 / 2595.0) - 1.0))
        .collect();
    (0..bands)
        .map(|b| {
            let mut total = 0.0;
            for (k, &p) in power.iter().enumerate() {
                let f = k as f64 * fs / n as f64;
                let w = if f > edges[b] && f < edges[b + 1] {
                    (f - edges[b]) / (edges[b + 1] - edges[b])
                } else if f >= edges[b + 1] && f < edges[b + 2] {
                    (edges[b + 2] - f) / (edges[b + 2] - edges[b + 1])
                } else {
                    0.0
                };
                total += w * p;
            }
            (total + 1e-9).log10()
        })
        .collect()
}
```

```csharp
static double[] MelSpectrum(double[] x, double fs, int bands)
{
    int n = x.Length;
    var power = new double[n / 2 + 1];
    for (int k = 0; k <= n / 2; k++)
    {
        double re = 0, im = 0;
        for (int t = 0; t < n; t++)
        {
            double w = 0.5 - 0.5 * Math.Cos(2 * Math.PI * t / n);
            double a = -2 * Math.PI * k * t / n;
            re += x[t] * w * Math.Cos(a);
            im += x[t] * w * Math.Sin(a);
        }
        power[k] = re * re + im * im;
    }
    double melMax = 2595 * Math.Log10(1 + (fs / 2) / 700);
    var edges = new double[bands + 2];
    for (int i = 0; i < bands + 2; i++)
        edges[i] = 700 * (Math.Pow(10, melMax * i / (bands + 1) / 2595) - 1);
    var outArr = new double[bands];
    for (int b = 0; b < bands; b++)
    {
        double total = 0;
        for (int k = 0; k < power.Length; k++)
        {
            double f = k * fs / n;
            double w = 0;
            if (f > edges[b] && f < edges[b + 1])
                w = (f - edges[b]) / (edges[b + 1] - edges[b]);
            else if (f >= edges[b + 1] && f < edges[b + 2])
                w = (edges[b + 2] - f) / (edges[b + 2] - edges[b + 1]);
            total += w * power[k];
        }
        outArr[b] = Math.Log10(total + 1e-9);
    }
    return outArr;
}
```

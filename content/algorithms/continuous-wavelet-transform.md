---
name: 連続ウェーブレット変換(CWT)
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(S・N・W)(Sはスケール数、Wはウェーブレットの実効長)
summary: 小さな波束(ウェーブレット)を拡大縮小・平行移動しながら信号との相関を取る変換。高い周波数は時間分解能高く、低い周波数は周波数分解能高く解析できる。
---

## 概要

「いつ、どの周波数の成分があったか」を知りたいとき、固定長の窓を使うSTFTでは時間分解能と周波数分解能のトレードオフが全帯域で同じになる。しかし実際には、高い周波数の成分は短い時間で変化を捉えたい一方、低い周波数は長い観測で周波数を絞り込みたい。連続ウェーブレット変換(CWT、Continuous Wavelet Transform)は、解析窓そのものを周波数に応じて伸縮させることで、この自然な要求に応える。地震波の解析から生まれ、音声・生体信号・故障診断など、非定常信号の時間-周波数解析の標準道具になった。

## 仕組み

平均ゼロの小さな波束ψ(t)(マザーウェーブレット)を、スケールaで伸縮し、位置bへ平行移動したものと信号の内積を取る。

`W(a,b) = (1/√a) · ∫ x(t) · conj(ψ((t−b)/a)) dt`

1. aが小さいほどウェーブレットは圧縮され、高い周波数に感度を持ち、時間位置を細かく特定できる
2. aが大きいほど伸長され、低い周波数に感度を持ち、周波数の絞り込みが細かくなる。相対帯域幅(中心周波数/帯域幅)が一定になるのが本質
3. 代表的なマザーウェーブレットであるMorletは、ガウス包絡付きの複素正弦波 ψ(t)=exp(jω₀t)·exp(−t²/2)(ω₀=6では平均はほぼ0)。複素数なので振幅と位相の両方が得られる
4. スケールと周波数の対応は、ウェーブレットの中心周波数から換算する。Morlet(ω₀=6)では対応周期はおよそ1.03aサンプルになる
5. |W(a,b)|²をスケール×位置の平面に描いたものがスカログラムで、成分の出現位置とスケールが読み取れる

## 特性・トレードオフ

- **多重解像度**: 高周波では時間分解能、低周波では周波数分解能が優先される配置が自動的に得られ、音声や自然信号の構造と相性が良い
- **冗長な表現**: スケールと位置を連続的に(密に)取るため、係数の数は入力よりはるかに多くなる。圧縮には向かず、解析・可視化・特徴抽出向き。間引いた離散ウェーブレット変換(DWT)は圧縮向きの別物である
- **端の影響**: 大きいスケールではウェーブレットが信号の端からはみ出し、端付近の係数は信頼できない(影響円錐の内側だけを読む)
- **計算コスト**: 素朴な畳み込みではスケール数に比例して重くなる。FFT経由の畳み込みで高速化できる
- **使いどころ**: 非定常信号の時間-周波数解析、過渡現象の検出、故障診断、生体信号解析

## よくある誤解

スケールaは周波数そのものではない。aが大きいほど低い周波数に対応する逆の関係であり、換算係数はウェーブレットの種類と中心周波数で決まる。「スケール=周期」と読み替える際は換算式を確認する必要がある。

## 実装例

Morletウェーブレット(ω₀=6)で、指定したスケール列に対する|W(a,b)|を求める。積分は±4aの範囲で打ち切る。

```python
import cmath
import math

def cwt_magnitudes(x: list[float], scales: list[float], omega0: float = 6.0) -> list[list[float]]:
    out = []
    for a in scales:
        half = math.ceil(4 * a)
        row = []
        for b in range(len(x)):
            s = 0j
            for t in range(max(0, b - half), min(len(x), b + half + 1)):
                u = (t - b) / a
                env = math.exp(-u * u / 2) / math.sqrt(a)
                s += x[t] * env * cmath.exp(-1j * omega0 * u)
            row.append(abs(s))
        out.append(row)
    return out
```

```typescript
function cwtMagnitudes(x: number[], scales: number[], omega0 = 6): number[][] {
  return scales.map((a) => {
    const half = Math.ceil(4 * a);
    return x.map((_, b) => {
      let re = 0;
      let im = 0;
      for (let t = Math.max(0, b - half); t <= Math.min(x.length - 1, b + half); t++) {
        const u = (t - b) / a;
        const env = Math.exp((-u * u) / 2) / Math.sqrt(a);
        re += x[t] * env * Math.cos(omega0 * u);
        im -= x[t] * env * Math.sin(omega0 * u);
      }
      return Math.hypot(re, im);
    });
  });
}
```

```cpp
#include <vector>
#include <cmath>
#include <complex>
#include <algorithm>

std::vector<std::vector<double>> cwtMagnitudes(const std::vector<double>& x,
                                               const std::vector<double>& scales,
                                               double omega0 = 6.0) {
    std::vector<std::vector<double>> out;
    for (double a : scales) {
        int half = (int)std::ceil(4 * a);
        std::vector<double> row(x.size());
        for (int b = 0; b < (int)x.size(); b++) {
            std::complex<double> s = 0;
            for (int t = std::max(0, b - half); t <= std::min((int)x.size() - 1, b + half); t++) {
                double u = (t - b) / a;
                double env = std::exp(-u * u / 2) / std::sqrt(a);
                s += x[t] * env * std::exp(std::complex<double>(0, -omega0 * u));
            }
            row[b] = std::abs(s);
        }
        out.push_back(row);
    }
    return out;
}
```

```rust
fn cwt_magnitudes(x: &[f64], scales: &[f64], omega0: f64) -> Vec<Vec<f64>> {
    scales
        .iter()
        .map(|&a| {
            let half = (4.0 * a).ceil() as i64;
            (0..x.len())
                .map(|b| {
                    let (mut re, mut im) = (0.0, 0.0);
                    let lo = (b as i64 - half).max(0) as usize;
                    let hi = (b as i64 + half).min(x.len() as i64 - 1) as usize;
                    for t in lo..=hi {
                        let u = (t as f64 - b as f64) / a;
                        let env = (-u * u / 2.0).exp() / a.sqrt();
                        re += x[t] * env * (omega0 * u).cos();
                        im -= x[t] * env * (omega0 * u).sin();
                    }
                    (re * re + im * im).sqrt()
                })
                .collect()
        })
        .collect()
}
```

```csharp
static double[][] CwtMagnitudes(double[] x, double[] scales, double omega0 = 6.0)
{
    var outArr = new double[scales.Length][];
    for (int si = 0; si < scales.Length; si++)
    {
        double a = scales[si];
        int half = (int)Math.Ceiling(4 * a);
        outArr[si] = new double[x.Length];
        for (int b = 0; b < x.Length; b++)
        {
            double re = 0, im = 0;
            for (int t = Math.Max(0, b - half); t <= Math.Min(x.Length - 1, b + half); t++)
            {
                double u = (t - b) / a;
                double env = Math.Exp(-u * u / 2) / Math.Sqrt(a);
                re += x[t] * env * Math.Cos(omega0 * u);
                im -= x[t] * env * Math.Sin(omega0 * u);
            }
            outArr[si][b] = Math.Sqrt(re * re + im * im);
        }
    }
    return outArr;
}
```

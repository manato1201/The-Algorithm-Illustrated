---
name: チャープZ変換(Chirp Z-Transform)
category: 音響・信号処理
subcategory: 音響効果・DSP
complexity: O((N+M) log(N+M))(畳み込み経由。定義式はO(NM))
summary: Z平面の螺旋上の点列でZ変換を評価する変換。単位円の弧の一部だけを細かく評価する「ズームDFT」や、任意長のDFT計算に使える。
---

## 概要

DFTは周波数を等間隔のビンでしか評価できない。関心のある帯域が狭いとき、全体を細かく計算するのは無駄だし、逆にビンの間にあるピークの正確な位置を知りたいこともある。チャープZ変換(CZT)は、Z変換をZ平面上の螺旋(らせん)状の点列で評価する一般化で、評価点を単位円の弧の一部に密集させれば、その帯域だけを細かく見る「ズームDFT」になる。評価点の数Mと入力長Nを独立に選べるのも特徴で、素数長などFFTに向かない長さのDFTを畳み込み経由で高速に計算する土台にもなる(Bluestein法)。

名前の「チャープ」は、計算過程で現れる周波数が時間とともに変化する信号(チャープ信号)に由来する。

## 仕組み

入力x[n](n=0..N-1)に対して、評価点を z_k = A・W^(-k)(k=0..M-1)と置く。Aが開始点、Wが点の間隔と半径の変化を決める。

1. X(z_k) = Σ_n x[n]・z_k^(-n) をそのまま計算するとO(NM)かかる
2. 恒等式 2kn = k² + n² − (k−n)² を使うと、指数の積が「nだけの項」「kだけの項」「(k−n)だけの項」に分解でき、全体が畳み込みの形になる
3. 畳み込みはFFTで計算できるため、全体はO((N+M) log(N+M))程度になる。畳み込み長はN+M以上の2のべき乗にゼロ埋めする
4. ズームDFTでは |A|=|W|=1 として評価点を単位円の弧に置く。A = exp(j2πf0)、W = exp(−j2πΔf) とすれば、周波数f0からΔf間隔でM点評価することになる
5. |W|≠1にすれば半径方向にも移動する螺旋になり、極の近くなど単位円の外側の評価もできる

## 特性・トレードオフ

- **帯域を絞って細かく見られる**: 全帯域を細かくする代わりに、関心帯域だけに評価点を集中できる。ピーク周波数の精密測定や、狭帯域のスペクトル解析に向く
- **長さの自由度**: 入力長Nと評価点数Mが独立で、2のべき乗でなくてよい。任意長DFTの高速化(Bluestein法)はこの特殊ケース
- **窓の影響は残る**: 細かく評価しても、有限長で切り取ったことによるスペクトルの広がり(メインローブ幅)は変わらない。評価点を増やすことは補間に近く、真の分解能は観測長で決まる
- **使いどころ**: ズームスペクトル解析、ピーク周波数の精密推定、任意長DFT、レーダーのドップラー解析など

## よくある誤解

「評価点を細かくすれば分解能が上がる」わけではない。近接した2つの周波数成分を分離できるかどうかは観測時間(入力長)で決まり、CZTで細かく評価しても分離はできない。得られるのはピーク位置の読み取り精度である。

## 実装例

単位円の弧を評価するズームDFT版を示す。定義式の直接計算(O(NM))で、高速化は畳み込みへの書き換えで行う。

```python
import cmath
import math

def chirp_z_magnitudes(x: list[float], m: int, f0: float, f1: float) -> list[float]:
    # 周波数 f0..f1(cycles/sample)を m 点で評価した |X(f)| を返す
    out = []
    for k in range(m):
        f = f0 + (f1 - f0) * k / max(1, m - 1)
        s = sum(v * cmath.exp(-2j * math.pi * f * t) for t, v in enumerate(x))
        out.append(abs(s))
    return out
```

```typescript
function chirpZMagnitudes(x: number[], m: number, f0: number, f1: number): number[] {
  // 周波数 f0..f1(cycles/sample)を m 点で評価した |X(f)| を返す
  return Array.from({ length: m }, (_, k) => {
    const f = f0 + ((f1 - f0) * k) / Math.max(1, m - 1);
    let re = 0;
    let im = 0;
    x.forEach((v, t) => {
      const a = -2 * Math.PI * f * t;
      re += v * Math.cos(a);
      im += v * Math.sin(a);
    });
    return Math.hypot(re, im);
  });
}
```

```cpp
#include <vector>
#include <cmath>
#include <complex>
#include <numbers>
#include <algorithm>

std::vector<double> chirpZMagnitudes(const std::vector<double>& x, int m, double f0, double f1) {
    // 周波数 f0..f1(cycles/sample)を m 点で評価した |X(f)| を返す
    std::vector<double> out(m);
    for (int k = 0; k < m; k++) {
        double f = f0 + (f1 - f0) * k / std::max(1, m - 1);
        std::complex<double> s = 0;
        for (int t = 0; t < (int)x.size(); t++)
            s += x[t] * std::exp(std::complex<double>(0, -2 * std::numbers::pi * f * t));
        out[k] = std::abs(s);
    }
    return out;
}
```

```rust
fn chirp_z_magnitudes(x: &[f64], m: usize, f0: f64, f1: f64) -> Vec<f64> {
    // 周波数 f0..f1(cycles/sample)を m 点で評価した |X(f)| を返す
    (0..m)
        .map(|k| {
            let f = f0 + (f1 - f0) * k as f64 / (m.max(2) - 1) as f64;
            let (mut re, mut im) = (0.0, 0.0);
            for (t, &v) in x.iter().enumerate() {
                let a = -2.0 * std::f64::consts::PI * f * t as f64;
                re += v * a.cos();
                im += v * a.sin();
            }
            (re * re + im * im).sqrt()
        })
        .collect()
}
```

```csharp
static double[] ChirpZMagnitudes(double[] x, int m, double f0, double f1)
{
    // 周波数 f0..f1(cycles/sample)を m 点で評価した |X(f)| を返す
    var outArr = new double[m];
    for (int k = 0; k < m; k++)
    {
        double f = f0 + (f1 - f0) * k / Math.Max(1, m - 1);
        double re = 0, im = 0;
        for (int t = 0; t < x.Length; t++)
        {
            double a = -2 * Math.PI * f * t;
            re += x[t] * Math.Cos(a);
            im += x[t] * Math.Sin(a);
        }
        outArr[k] = Math.Sqrt(re * re + im * im);
    }
    return outArr;
}
```

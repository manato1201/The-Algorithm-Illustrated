---
name: ウェルチ法(Welch's Method)
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(N log L)(Lは区間長)
summary: 信号を重なり合う区間に分け、各区間のピリオドグラムを平均してパワースペクトルを推定する方法。単一ピリオドグラムの大きなばらつきを抑える。
---

## 概要

有限長の信号からパワースペクトルを推定する最も素朴な方法は、DFTの二乗絶対値を取るピリオドグラムである。しかしピリオドグラムは、データを長くしても推定値のばらつき(分散)が減らないという厄介な性質を持つ。雑音を含む信号では、スペクトルがギザギザに暴れて真の形が読み取れない。ウェルチ法は、信号を短い区間に分割して各区間のピリオドグラムを平均することで分散を下げる、実務で最も標準的なスペクトル推定法である。区間を重ねることと窓を掛けることが、データを無駄にしない工夫になっている。

## 仕組み

1. 信号を長さLの区間に分割する。区間同士は50%程度重ねるのが標準で、窓で減衰した端のデータも次の区間で活かせる
2. 各区間にハニング窓などの窓関数を掛け、DFTしてパワースペクトル |X_k|² を求める(ピリオドグラム)。窓はスペクトルの漏れを抑える
3. 窓のパワーで正規化し、区間数で平均する。平均により分散はおよそ区間数に反比例して下がる
4. 周波数分解能は区間長Lで決まる。区間を短くすれば平均回数が増えて滑らかになるが、ピークの分離は悪くなる

推定量としては、分散の減少と引き換えに分解能(バイアス)を犠牲にするトレードオフを、区間長で調整する形になる。

## 特性・トレードオフ

- **安定した推定**: 平均化により、雑音の床やピークの高さが再現性のある値になる。計測・診断の現場で信頼される理由である
- **分解能とのトレードオフ**: 近接ピークを分けるには長い区間が要るが、その分平均回数が減ってばらつく。目的に応じた区間長の選択が重要
- **定常性の仮定**: 全区間を通してスペクトルが変わらないことを前提とする。時間変化する信号では、区間ごとのスペクトルを並べるスペクトログラムの方が適する
- **使いどころ**: 振動・騒音のスペクトル計測、通信信号の帯域確認、生理信号のパワー解析

## よくある誤解

「データを長く取ればピリオドグラムは正確になる」は誤りである。長くすると周波数ビンが細かくなるだけで、各ビンの推定値のばらつきは減らない。ばらつきを減らすには、ウェルチ法のように平均化の仕組みが別途必要である。

## 実装例

50%重なりの区間分割と平均化を示す。DFTは定義式の直接計算で書く。

```python
import cmath
import math

def welch(x: list[float], segment: int, hop: int) -> list[float]:
    window = [0.5 - 0.5 * math.cos(2 * math.pi * i / segment) for i in range(segment)]
    win_power = sum(w * w for w in window)
    bins = segment // 2 + 1
    acc = [0.0] * bins
    count = 0
    start = 0
    while start + segment <= len(x):
        seg = [x[start + i] * window[i] for i in range(segment)]
        for k in range(bins):
            s = sum(seg[t] * cmath.exp(-2j * math.pi * k * t / segment)
                    for t in range(segment))
            acc[k] += abs(s) ** 2 / win_power
        count += 1
        start += hop
    return [v / count for v in acc]
```

```typescript
function welch(x: number[], segment: number, hop: number): number[] {
  const window = Array.from({ length: segment }, (_, i) =>
    0.5 - 0.5 * Math.cos((2 * Math.PI * i) / segment));
  const winPower = window.reduce((s, w) => s + w * w, 0);
  const bins = Math.floor(segment / 2) + 1;
  const acc = new Array<number>(bins).fill(0);
  let count = 0;
  for (let start = 0; start + segment <= x.length; start += hop) {
    for (let k = 0; k < bins; k++) {
      let re = 0;
      let im = 0;
      for (let t = 0; t < segment; t++) {
        const a = (-2 * Math.PI * k * t) / segment;
        re += x[start + t] * window[t] * Math.cos(a);
        im += x[start + t] * window[t] * Math.sin(a);
      }
      acc[k] += (re * re + im * im) / winPower;
    }
    count++;
  }
  return acc.map((v) => v / count);
}
```

```cpp
#include <vector>
#include <cmath>
#include <complex>
#include <numbers>

std::vector<double> welch(const std::vector<double>& x, int segment, int hop) {
    std::vector<double> window(segment);
    double winPower = 0;
    for (int i = 0; i < segment; i++) {
        window[i] = 0.5 - 0.5 * std::cos(2 * std::numbers::pi * i / segment);
        winPower += window[i] * window[i];
    }
    int bins = segment / 2 + 1;
    std::vector<double> acc(bins, 0.0);
    int count = 0;
    for (int start = 0; start + segment <= (int)x.size(); start += hop) {
        for (int k = 0; k < bins; k++) {
            std::complex<double> s = 0;
            for (int t = 0; t < segment; t++)
                s += x[start + t] * window[t] *
                     std::exp(std::complex<double>(0, -2 * std::numbers::pi * k * t / segment));
            acc[k] += std::norm(s) / winPower;
        }
        count++;
    }
    for (double& v : acc) v /= count;
    return acc;
}
```

```rust
fn welch(x: &[f64], segment: usize, hop: usize) -> Vec<f64> {
    let window: Vec<f64> = (0..segment)
        .map(|i| 0.5 - 0.5 * (2.0 * std::f64::consts::PI * i as f64 / segment as f64).cos())
        .collect();
    let win_power: f64 = window.iter().map(|w| w * w).sum();
    let bins = segment / 2 + 1;
    let mut acc = vec![0.0; bins];
    let mut count = 0;
    let mut start = 0;
    while start + segment <= x.len() {
        for k in 0..bins {
            let (mut re, mut im) = (0.0, 0.0);
            for t in 0..segment {
                let a = -2.0 * std::f64::consts::PI * k as f64 * t as f64 / segment as f64;
                re += x[start + t] * window[t] * a.cos();
                im += x[start + t] * window[t] * a.sin();
            }
            acc[k] += (re * re + im * im) / win_power;
        }
        count += 1;
        start += hop;
    }
    acc.iter().map(|v| v / count as f64).collect()
}
```

```csharp
static double[] Welch(double[] x, int segment, int hop)
{
    var window = new double[segment];
    double winPower = 0;
    for (int i = 0; i < segment; i++)
    {
        window[i] = 0.5 - 0.5 * Math.Cos(2 * Math.PI * i / segment);
        winPower += window[i] * window[i];
    }
    int bins = segment / 2 + 1;
    var acc = new double[bins];
    int count = 0;
    for (int start = 0; start + segment <= x.Length; start += hop)
    {
        for (int k = 0; k < bins; k++)
        {
            double re = 0, im = 0;
            for (int t = 0; t < segment; t++)
            {
                double a = -2 * Math.PI * k * t / segment;
                re += x[start + t] * window[t] * Math.Cos(a);
                im += x[start + t] * window[t] * Math.Sin(a);
            }
            acc[k] += (re * re + im * im) / winPower;
        }
        count++;
    }
    for (int k = 0; k < bins; k++) acc[k] /= count;
    return acc;
}
```

---
name: 離散コサイン変換(DCT)
category: 音響・信号処理
subcategory: 音響効果・DSP
complexity: O(N log N)(高速算法。定義式はO(N²))
summary: 信号を余弦波の重ね合わせとして表す変換。滑らかな信号ではエネルギーが少数の低周波係数に集中するため、画像・音声圧縮の核になっている。
---

## 概要

写真や音声を圧縮するとき、「細部を少し捨てても見た目・聞こえ方はあまり変わらない」という性質を使いたい。そのためには、信号を「どの周波数の波がどれだけ含まれているか」という表現に移し、重要でない成分を切り捨てられる形にする必要がある。離散コサイン変換(DCT、Discrete Cosine Transform)は、有限長の信号を余弦波の重ね合わせとして表す変換で、滑らかな信号では係数が少数の低周波側に集中する(エネルギー集中)。この性質からJPEGの変換段や、重なり窓へ拡張したMDCTを使うMP3/AACなどの音声符号化の基礎として広く使われてきた。

フーリエ変換との違いは、基底が余弦だけ(実数)であることと、信号を偶対称に拡張してから変換する点にある。偶対称拡張により境界での不連続が小さくなり、同じ長さのDFTよりも係数の集中が良くなることが多い。

## 仕組み

代表的なDCT-IIは、長さNの入力x[n]に対して係数X[k]を次で定義する。

`X[k] = c(k) · Σ_{n=0}^{N-1} x[n] · cos(πk(2n+1)/(2N))`

1. k=0の係数は直流成分(平均値に比例)で、kが大きいほど細かく振動する余弦成分を表す
2. 正規化係数c(k)は、k=0で√(1/N)、それ以外で√(2/N)とすると変換が正規直交になり、エネルギー保存(Σx²=ΣX²)と逆変換の対称性が成り立つ
3. 逆変換(DCT-III)は同じ余弦基底で係数を重ね合わせるだけで、係数を全て使えば元の信号に完全に戻る
4. 圧縮では小さい係数を量子化で0に丸め、低周波の大きな係数だけを残す。捨てた係数の分だけ再構成に誤差が出るが、滑らかな信号では誤差は小さい
5. 定義式のままではO(N²)だが、FFTに帰着させる高速算法によりO(N log N)で計算できる

## 特性・トレードオフ

- **エネルギー集中**: 滑らかに変化する信号では、少数の係数で信号の大半を表せる。これが圧縮に使える理由であり、逆に急峻なエッジや衝撃音のような信号では係数が広く分布して集中しない
- **実数演算で済む**: 入力が実数なら係数も実数で、複素数を扱うDFTより実装と保存が簡単になる
- **ブロック境界の問題**: 画像を8×8ブロックごとに変換するJPEGでは、強く量子化するとブロック境界の段差(ブロックノイズ)が見える。重なり合う窓を使うMDCTはこの問題への対策として音声符号化で使われる
- **使いどころ**: 画像・音声圧縮の変換段、特徴抽出(MFCCの最終段でもDCTが使われる)、信号の平滑化(高周波係数の切り捨て)

## よくある誤解

DCTは「DFTの実部だけを取ったもの」ではない。余弦の位相が半サンプルずれている(2n+1の項)ことと偶対称拡張が本質で、このずれのおかげで境界の不連続が抑えられる。

## 実装例

正規直交化したDCT-IIと、その逆変換を示す。

```python
import math

def dct2(x: list[float]) -> list[float]:
    n = len(x)
    out = []
    for k in range(n):
        scale = math.sqrt((1 if k == 0 else 2) / n)
        s = sum(x[t] * math.cos(math.pi * k * (2 * t + 1) / (2 * n)) for t in range(n))
        out.append(scale * s)
    return out

def idct2(coeff: list[float]) -> list[float]:
    n = len(coeff)
    out = []
    for t in range(n):
        s = 0.0
        for k in range(n):
            scale = math.sqrt((1 if k == 0 else 2) / n)
            s += scale * coeff[k] * math.cos(math.pi * k * (2 * t + 1) / (2 * n))
        out.append(s)
    return out
```

```typescript
function dct2(x: number[]): number[] {
  const n = x.length;
  return x.map((_, k) => {
    const scale = Math.sqrt((k === 0 ? 1 : 2) / n);
    let s = 0;
    for (let t = 0; t < n; t++) s += x[t] * Math.cos((Math.PI * k * (2 * t + 1)) / (2 * n));
    return scale * s;
  });
}

function idct2(coeff: number[]): number[] {
  const n = coeff.length;
  return coeff.map((_, t) => {
    let s = 0;
    for (let k = 0; k < n; k++) {
      const scale = Math.sqrt((k === 0 ? 1 : 2) / n);
      s += scale * coeff[k] * Math.cos((Math.PI * k * (2 * t + 1)) / (2 * n));
    }
    return s;
  });
}
```

```cpp
#include <vector>
#include <cmath>
#include <numbers>

std::vector<double> dct2(const std::vector<double>& x) {
    int n = (int)x.size();
    std::vector<double> out(n);
    for (int k = 0; k < n; k++) {
        double scale = std::sqrt((k == 0 ? 1.0 : 2.0) / n);
        double s = 0;
        for (int t = 0; t < n; t++)
            s += x[t] * std::cos(std::numbers::pi * k * (2 * t + 1) / (2 * n));
        out[k] = scale * s;
    }
    return out;
}

std::vector<double> idct2(const std::vector<double>& coeff) {
    int n = (int)coeff.size();
    std::vector<double> out(n);
    for (int t = 0; t < n; t++) {
        double s = 0;
        for (int k = 0; k < n; k++) {
            double scale = std::sqrt((k == 0 ? 1.0 : 2.0) / n);
            s += scale * coeff[k] * std::cos(std::numbers::pi * k * (2 * t + 1) / (2 * n));
        }
        out[t] = s;
    }
    return out;
}
```

```rust
fn dct2(x: &[f64]) -> Vec<f64> {
    let n = x.len();
    (0..n)
        .map(|k| {
            let scale = ((if k == 0 { 1.0 } else { 2.0 }) / n as f64).sqrt();
            let s: f64 = (0..n)
                .map(|t| x[t] * (std::f64::consts::PI * k as f64 * (2 * t + 1) as f64 / (2 * n) as f64).cos())
                .sum();
            scale * s
        })
        .collect()
}

fn idct2(coeff: &[f64]) -> Vec<f64> {
    let n = coeff.len();
    (0..n)
        .map(|t| {
            (0..n)
                .map(|k| {
                    let scale = ((if k == 0 { 1.0 } else { 2.0 }) / n as f64).sqrt();
                    scale * coeff[k]
                        * (std::f64::consts::PI * k as f64 * (2 * t + 1) as f64 / (2 * n) as f64).cos()
                })
                .sum()
        })
        .collect()
}
```

```csharp
static double[] Dct2(double[] x)
{
    int n = x.Length;
    var outArr = new double[n];
    for (int k = 0; k < n; k++)
    {
        double scale = Math.Sqrt((k == 0 ? 1.0 : 2.0) / n);
        double s = 0;
        for (int t = 0; t < n; t++)
            s += x[t] * Math.Cos(Math.PI * k * (2 * t + 1) / (2 * n));
        outArr[k] = scale * s;
    }
    return outArr;
}

static double[] Idct2(double[] coeff)
{
    int n = coeff.Length;
    var outArr = new double[n];
    for (int t = 0; t < n; t++)
    {
        double s = 0;
        for (int k = 0; k < n; k++)
        {
            double scale = Math.Sqrt((k == 0 ? 1.0 : 2.0) / n);
            s += scale * coeff[k] * Math.Cos(Math.PI * k * (2 * t + 1) / (2 * n));
        }
        outArr[t] = s;
    }
    return outArr;
}
```

---
name: スプリットラディックスFFT(Split-Radix FFT)
category: 音響・信号処理
subcategory: 音響効果・DSP
complexity: O(N log N)(定数係数が基数2より小さい)
summary: 偶数ビンは基数2、奇数ビンは基数4型に分割するFFT。2のべき乗長DFTの乗算回数を基数2FFTより約3割減らせる。
---

## 概要

FFTはDFTを分割統治で高速化する算法の総称で、最も基本的な基数2FFTは「偶数番と奇数番に分ける」分割を繰り返す。だが回転因子との乗算の中には、±1や±jとの乗算のように実質無料のものが混ざっており、基数2の素直な実装はそれらも律儀に数えている。スプリットラディックスFFTは、出力ビンの偶奇で分割の仕方を変えることで、この無駄を系統的に削る算法である。2のべき乗長DFTについては、長らく乗算回数が最少クラスとされてきた方式で、乗算が高価だった時代のFFT実装で広く使われた。

## 仕組み

長さNのDFTを、出力ビンkの剰余で3つの部分問題に分ける(時間間引き型、DIF)。

1. 偶数ビンX[2k]は、x[n]+x[n+N/2](n=0..N/2−1)の長さN/2のDFTで得られる(基数2型の分割)
2. k≡1 (mod 4)のビンは、((x[n]−x[n+N/2]) − j(x[n+N/4]−x[n+3N/4]))・W_N^n の長さN/4のDFTで得られる
3. k≡3 (mod 4)のビンは、符号を変えた ((x[n]−x[n+N/2]) + j(x[n+N/4]−x[n+3N/4]))・W_N^(3n) の長さN/4のDFTで得られる
4. 奇数側の分割は基数4型で、±jとの乗算は実部と虚部の入れ替えと符号反転で済むため、実際の複素乗算は回転因子W_N^nとW_N^(3n)だけになる
5. 部分問題に再帰的に同じ分割を適用し、長さ1または2で止める

漸化式は T(N) = T(N/2) + 2T(N/4) + O(N) で、解はO(N log N)。複素乗算回数は基数2FFTの約(N/2)log₂Nに対して約(N/3)log₂N程度まで減る。

## 特性・トレードオフ

- **乗算回数が少ない**: 同じ2のべき乗長では基数2より乗算が少なく、基数4FFTよりもわずかに少ない。固定小数点や乗算器が限られる環境で有利だった
- **実装は複雑**: 分割が非対称なため、添字計算と再帰構造が基数2より入り組み、バグを生みやすい。現代のCPUではSIMD化しやすい基数2/基数4の方が速いことも多い
- **長さの制約**: 基本形は2のべき乗長専用。それ以外の長さには混合基数やBluestein法など別の算法が要る
- **使いどころ**: 乗算回数を極限まで減らしたい組み込みFFT、FFT算法の理論研究

## 使うときの注意

乗算回数の少なさと実行時間の短さは別物である。メモリアクセスパターンやベクトル化のしやすさが支配的な現代の環境では、まず基数2/基数4の最適化実装を検討し、乗算回数が本当に律速の場合に限って採用を考えるのがよい。

## 実装例

再帰による時間間引き型の実装を示す。入力長は2のべき乗を前提とする。

```python
import cmath

def split_radix_fft(x: list[complex]) -> list[complex]:
    n = len(x)
    if n == 1:
        return x[:]
    if n == 2:
        return [x[0] + x[1], x[0] - x[1]]
    q = n // 4
    even = [0j] * (n // 2)
    odd1, odd3 = [], []
    for i in range(q):
        a, b, c, d = x[i], x[i + q], x[i + 2 * q], x[i + 3 * q]
        even[i] = a + c
        even[i + q] = b + d
        w = cmath.exp(-2j * cmath.pi * i / n)
        odd1.append(((a - c) - 1j * (b - d)) * w)
        odd3.append(((a - c) + 1j * (b - d)) * w ** 3)
    e = split_radix_fft(even)
    o1 = split_radix_fft(odd1)
    o3 = split_radix_fft(odd3)
    out = [0j] * n
    for k in range(n // 2):
        out[2 * k] = e[k]
    for k in range(q):
        out[4 * k + 1] = o1[k]
        out[4 * k + 3] = o3[k]
    return out
```

```typescript
type Cpx = { re: number; im: number };

function splitRadixFft(x: Cpx[]): Cpx[] {
  const n = x.length;
  if (n === 1) return [...x];
  if (n === 2)
    return [
      { re: x[0].re + x[1].re, im: x[0].im + x[1].im },
      { re: x[0].re - x[1].re, im: x[0].im - x[1].im },
    ];
  const q = n / 4;
  const even: Cpx[] = new Array(n / 2);
  const odd1: Cpx[] = [];
  const odd3: Cpx[] = [];
  const mul = (a: Cpx, b: Cpx): Cpx => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
  for (let i = 0; i < q; i++) {
    const a = x[i], b = x[i + q], c = x[i + 2 * q], d = x[i + 3 * q];
    even[i] = { re: a.re + c.re, im: a.im + c.im };
    even[i + q] = { re: b.re + d.re, im: b.im + d.im };
    const u = { re: a.re - c.re, im: a.im - c.im };
    const v = { re: b.re - d.re, im: b.im - d.im };
    const ang = (-2 * Math.PI * i) / n;
    const w = { re: Math.cos(ang), im: Math.sin(ang) };
    const w3 = { re: Math.cos(3 * ang), im: Math.sin(3 * ang) };
    odd1.push(mul({ re: u.re + v.im, im: u.im - v.re }, w));
    odd3.push(mul({ re: u.re - v.im, im: u.im + v.re }, w3));
  }
  const e = splitRadixFft(even);
  const o1 = splitRadixFft(odd1);
  const o3 = splitRadixFft(odd3);
  const out: Cpx[] = new Array(n);
  for (let k = 0; k < n / 2; k++) out[2 * k] = e[k];
  for (let k = 0; k < q; k++) {
    out[4 * k + 1] = o1[k];
    out[4 * k + 3] = o3[k];
  }
  return out;
}
```

```cpp
#include <vector>
#include <cmath>
#include <complex>
#include <numbers>

using Cpx = std::complex<double>;

std::vector<Cpx> splitRadixFft(const std::vector<Cpx>& x) {
    int n = (int)x.size();
    if (n == 1) return x;
    if (n == 2) return {x[0] + x[1], x[0] - x[1]};
    int q = n / 4;
    std::vector<Cpx> even(n / 2), odd1, odd3;
    for (int i = 0; i < q; i++) {
        Cpx a = x[i], b = x[i + q], c = x[i + 2 * q], d = x[i + 3 * q];
        even[i] = a + c;
        even[i + q] = b + d;
        Cpx w = std::exp(Cpx(0, -2 * std::numbers::pi * i / n));
        odd1.push_back(((a - c) - Cpx(0, 1) * (b - d)) * w);
        odd3.push_back(((a - c) + Cpx(0, 1) * (b - d)) * w * w * w);
    }
    auto e = splitRadixFft(even);
    auto o1 = splitRadixFft(odd1);
    auto o3 = splitRadixFft(odd3);
    std::vector<Cpx> out(n);
    for (int k = 0; k < n / 2; k++) out[2 * k] = e[k];
    for (int k = 0; k < q; k++) {
        out[4 * k + 1] = o1[k];
        out[4 * k + 3] = o3[k];
    }
    return out;
}
```

```rust
type Cpx = (f64, f64); // (実部, 虚部)

fn split_radix_fft(x: &[Cpx]) -> Vec<Cpx> {
    let n = x.len();
    if n == 1 {
        return x.to_vec();
    }
    if n == 2 {
        return vec![
            (x[0].0 + x[1].0, x[0].1 + x[1].1),
            (x[0].0 - x[1].0, x[0].1 - x[1].1),
        ];
    }
    let q = n / 4;
    let mut even = vec![(0.0, 0.0); n / 2];
    let mut odd1 = Vec::new();
    let mut odd3 = Vec::new();
    let mul = |a: Cpx, b: Cpx| (a.0 * b.0 - a.1 * b.1, a.0 * b.1 + a.1 * b.0);
    for i in 0..q {
        let (a, b, c, d) = (x[i], x[i + q], x[i + 2 * q], x[i + 3 * q]);
        even[i] = (a.0 + c.0, a.1 + c.1);
        even[i + q] = (b.0 + d.0, b.1 + d.1);
        let u = (a.0 - c.0, a.1 - c.1);
        let v = (b.0 - d.0, b.1 - d.1);
        let ang = -2.0 * std::f64::consts::PI * i as f64 / n as f64;
        let w = (ang.cos(), ang.sin());
        let w3 = ((3.0 * ang).cos(), (3.0 * ang).sin());
        odd1.push(mul((u.0 + v.1, u.1 - v.0), w));
        odd3.push(mul((u.0 - v.1, u.1 + v.0), w3));
    }
    let e = split_radix_fft(&even);
    let o1 = split_radix_fft(&odd1);
    let o3 = split_radix_fft(&odd3);
    let mut out = vec![(0.0, 0.0); n];
    for k in 0..n / 2 {
        out[2 * k] = e[k];
    }
    for k in 0..q {
        out[4 * k + 1] = o1[k];
        out[4 * k + 3] = o3[k];
    }
    out
}
```

```csharp
using System.Numerics;

static Complex[] SplitRadixFft(Complex[] x)
{
    int n = x.Length;
    if (n == 1) return (Complex[])x.Clone();
    if (n == 2) return new[] { x[0] + x[1], x[0] - x[1] };
    int q = n / 4;
    var even = new Complex[n / 2];
    var odd1 = new Complex[q];
    var odd3 = new Complex[q];
    for (int i = 0; i < q; i++)
    {
        Complex a = x[i], b = x[i + q], c = x[i + 2 * q], d = x[i + 3 * q];
        even[i] = a + c;
        even[i + q] = b + d;
        Complex w = Complex.Exp(new Complex(0, -2 * Math.PI * i / n));
        odd1[i] = ((a - c) - Complex.ImaginaryOne * (b - d)) * w;
        odd3[i] = ((a - c) + Complex.ImaginaryOne * (b - d)) * w * w * w;
    }
    var e = SplitRadixFft(even);
    var o1 = SplitRadixFft(odd1);
    var o3 = SplitRadixFft(odd3);
    var outArr = new Complex[n];
    for (int k = 0; k < n / 2; k++) outArr[2 * k] = e[k];
    for (int k = 0; k < q; k++)
    {
        outArr[4 * k + 1] = o1[k];
        outArr[4 * k + 3] = o3[k];
    }
    return outArr;
}
```

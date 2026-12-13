---
name: カイザー窓(Kaiser Window)
category: 音響・信号処理
subcategory: 音響効果・DSP
complexity: O(N)(級数計算を含む)
summary: パラメータβ1つで主ローブ幅とサイドローブ減衰のトレードオフを連続的に調整できる窓関数。仕様からβと長さを決める設計式が用意されている。
---

## 概要

窓関数の選択は通常、ハニング・ハミング・ブラックマンといった固定の特性を持つ候補から選ぶことになる。しかし「阻止域の減衰は60dB欲しいが、遷移帯域はできるだけ狭く」という仕様に対して、候補のどれもが中途半端なことがある。カイザー窓は、パラメータβによって特性を連続的に変えられる窓で、矩形窓(β=0)から強いテーパーまでを1つの族でカバーする。最適な集中性を持つ回転楕円体波動関数の近似として導かれ、仕様(減衰量と遷移帯域幅)からβと必要長を計算する経験式が知られているため、FIR設計で「仕様から逆算する」用途に強い。

## 仕組み

長さNのカイザー窓は、0次変形ベッセル関数I₀を使って定義される。

`w[n] = I₀(β·√(1 − ((2n/(N−1)) − 1)²)) / I₀(β)`

1. β=0では分子がI₀(0)=1となり矩形窓に一致する
2. βを大きくすると窓の端が細くなり、サイドローブが下がる代わりに主ローブが広がる
3. I₀(x)は級数 I₀(x) = Σ_k ((x/2)^k/k!)² で計算でき、数十項で倍精度の精度に達する
4. 設計では、要求する阻止域減衰A[dB]からβを決める経験式がある。例えばA>50では β = 0.1102(A − 8.7)、21<A≤50では β = 0.5842(A−21)^0.4 + 0.07886(A−21) とされる
5. 必要長も、遷移帯域幅Δωに対して N ≈ (A − 8)/(2.285·Δω) という目安式で見積もれる

## 特性・トレードオフ

- **連続的な調整**: 減衰量の仕様にちょうど合わせたβを選べるため、固定窓より短い長さで仕様を満たせることが多い
- **設計式がある**: 減衰量と遷移帯域からβと長さを逆算できるため、仕様駆動のFIR設計に向く
- **計算はやや重い**: ベッセル関数の級数計算が要るが、窓は通常1回だけ計算して使い回すため問題にならない
- **使いどころ**: 仕様の決まったFIRフィルタ設計、スペクトル解析での漏れ制御、リサンプラの核関数

## 使うときの注意

βを大きくしすぎると主ローブが広がり、近接した周波数成分が分離できなくなる。スペクトル解析では「漏れを抑える」ことと「ピークを分ける」ことのバランスでβを選ぶ必要がある。また設計式は経験式であり、最終的には周波数応答を実測して仕様確認をするのが確実である。

## 実装例

ベッセル関数I₀の級数計算とカイザー窓の生成を示す。

```python
def bessel_i0(x: float) -> float:
    total = 1.0
    term = 1.0
    for k in range(1, 60):
        term *= (x / (2 * k)) ** 2
        total += term
        if term < 1e-15 * total:
            break
    return total

def kaiser_window(n: int, beta: float) -> list[float]:
    denom = bessel_i0(beta)
    out = []
    for i in range(n):
        r = 2 * i / (n - 1) - 1
        out.append(bessel_i0(beta * (max(0.0, 1 - r * r) ** 0.5)) / denom)
    return out
```

```typescript
function besselI0(x: number): number {
  let total = 1;
  let term = 1;
  for (let k = 1; k < 60; k++) {
    term *= (x / (2 * k)) ** 2;
    total += term;
    if (term < 1e-15 * total) break;
  }
  return total;
}

function kaiserWindow(n: number, beta: number): number[] {
  const denom = besselI0(beta);
  return Array.from({ length: n }, (_, i) => {
    const r = (2 * i) / (n - 1) - 1;
    return besselI0(beta * Math.sqrt(Math.max(0, 1 - r * r))) / denom;
  });
}
```

```cpp
#include <vector>
#include <cmath>
#include <algorithm>

double besselI0(double x) {
    double total = 1.0, term = 1.0;
    for (int k = 1; k < 60; k++) {
        double ratio = x / (2 * k);
        term *= ratio * ratio;
        total += term;
        if (term < 1e-15 * total) break;
    }
    return total;
}

std::vector<double> kaiserWindow(int n, double beta) {
    double denom = besselI0(beta);
    std::vector<double> out(n);
    for (int i = 0; i < n; i++) {
        double r = 2.0 * i / (n - 1) - 1;
        out[i] = besselI0(beta * std::sqrt(std::max(0.0, 1 - r * r))) / denom;
    }
    return out;
}
```

```rust
fn bessel_i0(x: f64) -> f64 {
    let mut total = 1.0;
    let mut term = 1.0;
    for k in 1..60 {
        term *= (x / (2.0 * k as f64)).powi(2);
        total += term;
        if term < 1e-15 * total {
            break;
        }
    }
    total
}

fn kaiser_window(n: usize, beta: f64) -> Vec<f64> {
    let denom = bessel_i0(beta);
    (0..n)
        .map(|i| {
            let r = 2.0 * i as f64 / (n - 1) as f64 - 1.0;
            bessel_i0(beta * (1.0 - r * r).max(0.0).sqrt()) / denom
        })
        .collect()
}
```

```csharp
static double BesselI0(double x)
{
    double total = 1.0, term = 1.0;
    for (int k = 1; k < 60; k++)
    {
        double ratio = x / (2 * k);
        term *= ratio * ratio;
        total += term;
        if (term < 1e-15 * total) break;
    }
    return total;
}

static double[] KaiserWindow(int n, double beta)
{
    double denom = BesselI0(beta);
    var outArr = new double[n];
    for (int i = 0; i < n; i++)
    {
        double r = 2.0 * i / (n - 1) - 1;
        outArr[i] = BesselI0(beta * Math.Sqrt(Math.Max(0.0, 1 - r * r))) / denom;
    }
    return outArr;
}
```

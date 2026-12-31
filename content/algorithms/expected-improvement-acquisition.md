---
name: 期待改善量(EI)獲得関数
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: 候補1点あたり O(1)(GPの事後平均と標準偏差が得られた後)
summary: ベイズ最適化で、現在の最良値を上回る量の期待値を候補ごとに計算し、平均が高い場所と不確かさが大きい場所の両方を評価することで、活用と探索のバランスを取る獲得関数。
---

## 概要

[ベイズ最適化](/algorithms/bayesian-optimization)では、ガウス過程などのサロゲートモデルが候補 x ごとに予測平均 μ(x) と不確かさ σ(x) を返す。次に評価する点をどう選ぶかが獲得関数の役割で、期待改善量(EI)は「現在の最良値 f_best を上回る量 max(f(x) − f_best, 0) の期待値」を使う。μ が高い場所では上回る確率が高く、σ が大きい場所では大きく上回る可能性があるため、両方の理由でEIが大きくなる。活用と探索が1つの数値に自然に混ざるため、最も広く使われる獲得関数の1つである。

## 仕組み

1. 観測済みデータからサロゲートモデルの事後平均 μ(x) と標準偏差 σ(x) を得る。現在の最良値を f_best とする
2. 改善量 I(x) = max(f(x) − f_best, 0) の期待値を、f(x) が正規分布 N(μ, σ²) に従うとして計算する
3. 閉形式 EI(x) = (μ − f_best)・Φ(z) + σ・φ(z)(z = (μ − f_best) / σ、Φ は標準正規の累積分布、φ は密度)を使う
4. σ がほぼ0の場所(観測済みの点など)では EI は max(μ − f_best, 0) に近づく
5. EI が最大の候補を次に評価し、観測を加えてモデルを更新する

## 特性・トレードオフ

- **バランスの自動化**: μ と σ の両方を1つの基準に統合するため、探索の強さを別途調整しなくてよい場合が多い
- **最良値への感度**: f_best の取り方や、ノイズがある場合の扱いで挙動が変わる。ノイズが大きい場合は最良の観測値ではなく推定値を使う工夫が要る
- **使いどころ**: ハイパーパラメータ調整、実験計画など、評価コストの高い関数の逐次最適化

## 使うときの注意

- EI の最大化自体が非凸な最適化になるため、候補の走査や多点スタートの局所探索で近似するのが通常である
- 最小化問題では改善量の向きが逆になるため、符号を取り違えないこと

## 実装例

```python
import math

def norm_cdf(z):
    return 0.5 * (1.0 + math.erf(z / math.sqrt(2.0)))

def expected_improvement(mu, sigma, best):
    # mu, sigma は候補ごとの事後平均と標準偏差。best は現在の最良値(最大化)
    result = []
    for m, s in zip(mu, sigma):
        if s < 1e-12:
            result.append(max(m - best, 0.0))
        else:
            z = (m - best) / s
            pdf = math.exp(-0.5 * z * z) / math.sqrt(2.0 * math.pi)
            result.append((m - best) * norm_cdf(z) + s * pdf)
    return result
```

```typescript
function normCdf(z: number): number {
  // 誤差関数の近似による標準正規の累積分布関数
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const poly = t * (0.319381530 + t * (-0.356563782 +
    t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const upper = 1 - (Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI)) * poly;
  return z >= 0 ? upper : 1 - upper;
}

function expectedImprovement(mu: number[], sigma: number[], best: number): number[] {
  // mu, sigma は候補ごとの事後平均と標準偏差。best は現在の最良値(最大化)
  return mu.map((m, i) => {
    const s = sigma[i];
    if (s < 1e-12) return Math.max(m - best, 0);
    const z = (m - best) / s;
    const pdf = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
    return (m - best) * normCdf(z) + s * pdf;
  });
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>
#include <numbers>

static double normCdf(double z) {
    return 0.5 * (1.0 + std::erf(z / std::sqrt(2.0)));
}

std::vector<double> expectedImprovement(
    const std::vector<double>& mu, const std::vector<double>& sigma, double best) {
    // mu, sigma は候補ごとの事後平均と標準偏差。best は現在の最良値(最大化)
    std::vector<double> result(mu.size());
    for (size_t i = 0; i < mu.size(); i++) {
        double m = mu[i], s = sigma[i];
        if (s < 1e-12) {
            result[i] = std::max(m - best, 0.0);
        } else {
            double z = (m - best) / s;
            double pdf = std::exp(-0.5 * z * z) / std::sqrt(2.0 * std::numbers::pi);
            result[i] = (m - best) * normCdf(z) + s * pdf;
        }
    }
    return result;
}
```

```rust
fn norm_cdf(z: f64) -> f64 {
    // 誤差関数の近似による標準正規の累積分布関数
    let t = 1.0 / (1.0 + 0.2316419 * z.abs());
    let poly = t * (0.319381530 + t * (-0.356563782
        + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    let upper = 1.0 - (-0.5 * z * z).exp() / (2.0 * std::f64::consts::PI).sqrt() * poly;
    if z >= 0.0 { upper } else { 1.0 - upper }
}

fn expected_improvement(mu: &[f64], sigma: &[f64], best: f64) -> Vec<f64> {
    // mu, sigma は候補ごとの事後平均と標準偏差。best は現在の最良値(最大化)
    mu.iter().zip(sigma).map(|(&m, &s)| {
        if s < 1e-12 {
            (m - best).max(0.0)
        } else {
            let z = (m - best) / s;
            let pdf = (-0.5 * z * z).exp() / (2.0 * std::f64::consts::PI).sqrt();
            (m - best) * norm_cdf(z) + s * pdf
        }
    }).collect()
}
```

```csharp
static double NormCdf(double z)
{
    // 誤差関数の近似による標準正規の累積分布関数
    double t = 1.0 / (1.0 + 0.2316419 * Math.Abs(z));
    double poly = t * (0.319381530 + t * (-0.356563782 +
        t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    double upper = 1.0 - Math.Exp(-0.5 * z * z) / Math.Sqrt(2.0 * Math.PI) * poly;
    return z >= 0 ? upper : 1.0 - upper;
}

static double[] ExpectedImprovement(double[] mu, double[] sigma, double best)
{
    // mu, sigma は候補ごとの事後平均と標準偏差。best は現在の最良値(最大化)
    return mu.Zip(sigma, (m, s) =>
    {
        if (s < 1e-12) return Math.Max(m - best, 0.0);
        double z = (m - best) / s;
        double pdf = Math.Exp(-0.5 * z * z) / Math.Sqrt(2.0 * Math.PI);
        return (m - best) * NormCdf(z) + s * pdf;
    }).ToArray();
}
```

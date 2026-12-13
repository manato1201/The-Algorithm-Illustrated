---
name: EMアルゴリズム
category: 機械学習
subcategory: 教師なし学習
complexity: 1反復 O(N・K)(データ数 N、成分数 K。1次元ガウス混合の場合)
summary: 観測できない潜在変数があるモデルで、潜在変数の事後分布を数えるEステップと、パラメータを数え直すMステップを交互に繰り返して尤度を上げる汎用的な枠組み。
---

## 概要

データが複数の集まりの混合でできているとき、どのデータがどの集まりから来たかは観測できない。かといって、集まりの中心が分からなければ割り当ても決められない、という鶏と卵の問題になる。

EMアルゴリズムは、**割り当てを硬く決めず、確率(責任度)として保持する**ことでこれを解く。現在のパラメータで各データの所属確率を求め(Eステップ)、その確率で重み付けしてパラメータを数え直す(Mステップ)。この交互更新で観測データの尤度が下がらないことが保証されるため、潜在変数を持つモデル全般の学習基盤になっている。

## 仕組み

1次元のガウス混合モデル(成分数 K)では次のようになる。

- **Eステップ**: 各データ `x` について、成分 k の責任度 `r_k ∝ w_k · N(x | μ_k, σ_k²)` を計算し、合計1に正規化する
- **Mステップ**: 責任度で重み付けした平均・分散・混合比で `μ_k, σ_k², w_k` を更新する
- 尤度の増分が小さくなるまで繰り返す

Baum-Welch法(HMM)や内側・外側アルゴリズム(PCFG)は、Eステップの事後分布計算がそれぞれ前向き・後ろ向き計算や区間DPになるEMの特殊形である。

## 特性・トレードオフ

- **汎用性**: 潜在変数の事後分布と、重み付きの最尤推定が計算できるモデルなら同じ枠組みで学習できる
- **局所最適**: 初期値に依存する。k-meansの結果や複数回のランダム初期化で良い出発点を探すのが定石
- **特異点**: ガウス混合では、ある成分が1点に張り付いて分散が0に近づくと尤度が発散する。分散の下限や事前分布で防ぐ
- **収束の遅さ**: 成分が大きく重なると反復が多く必要になることがある
- **使いどころ**: ガウス混合によるクラスタリング、HMM・PCFGの学習、欠測データの扱いなど

## 使うときの注意

- 成分数 K 自体はEMでは決まらない。BICなどの情報量規準や保持データの尤度で選ぶ
- 責任度が0.5付近のデータは、どちらとも言えない曖昧さを正直に表している。最終割り当てで硬く切るとその情報は失われる
- 実装例は尤度の増分を見ずに固定回数だけ回し、分散の下限も入れていない。成分が1点に張り付く場合や責任度が全て0になる成分では破綻するため、実務では下限と収束判定を足す

## 実装例

```python
import math


def em_gmm(data: list[float], means: list[float], variances: list[float],
           weights: list[float], iterations: int):
    # 1次元ガウス混合のEM更新。(平均, 分散, 重み) を返す
    means, variances, weights = means[:], variances[:], weights[:]
    components = len(means)
    for _ in range(iterations):
        resp = []
        for x in data:
            dens = [weights[k] * math.exp(-(x - means[k]) ** 2 / (2 * variances[k]))
                    / math.sqrt(2 * math.pi * variances[k])
                    for k in range(components)]
            total = sum(dens)
            resp.append([d / total for d in dens])
        for k in range(components):
            nk = sum(r[k] for r in resp)
            weights[k] = nk / len(data)
            means[k] = sum(resp[i][k] * data[i] for i in range(len(data))) / nk
            variances[k] = sum(resp[i][k] * (data[i] - means[k]) ** 2
                               for i in range(len(data))) / nk
    return means, variances, weights
```

```typescript
function emGmm(
  data: number[], means: number[], variances: number[], weights: number[],
  iterations: number,
): [number[], number[], number[]] {
  // 1次元ガウス混合のEM更新。(平均, 分散, 重み) を返す
  means = [...means];
  variances = [...variances];
  weights = [...weights];
  const components = means.length;
  const sum = (a: number[]): number => a.reduce((s, v) => s + v, 0);
  for (let iter = 0; iter < iterations; iter++) {
    const resp = data.map((x) => {
      const dens = means.map((mu, k) =>
        (weights[k] * Math.exp(-((x - mu) ** 2) / (2 * variances[k]))) /
        Math.sqrt(2 * Math.PI * variances[k]));
      const total = sum(dens);
      return dens.map((d) => d / total);
    });
    for (let k = 0; k < components; k++) {
      const nk = sum(resp.map((r) => r[k]));
      weights[k] = nk / data.length;
      means[k] = sum(data.map((x, i) => resp[i][k] * x)) / nk;
      variances[k] = sum(data.map((x, i) => resp[i][k] * (x - means[k]) ** 2)) / nk;
    }
  }
  return [means, variances, weights];
}
```

```cpp
#include <cmath>
#include <tuple>
#include <vector>
using namespace std;

tuple<vector<double>, vector<double>, vector<double>> emGmm(
    const vector<double>& data, vector<double> means,
    vector<double> variances, vector<double> weights, int iterations) {
    // 1次元ガウス混合のEM更新。(平均, 分散, 重み) を返す
    int components = (int)means.size();
    const double pi = acos(-1.0);
    for (int iter = 0; iter < iterations; iter++) {
        vector<vector<double>> resp(data.size(), vector<double>(components, 0.0));
        for (size_t i = 0; i < data.size(); i++) {
            double total = 0.0;
            for (int k = 0; k < components; k++) {
                double diff = data[i] - means[k];
                resp[i][k] = weights[k] * exp(-diff * diff / (2 * variances[k]))
                             / sqrt(2 * pi * variances[k]);
                total += resp[i][k];
            }
            for (int k = 0; k < components; k++) resp[i][k] /= total;
        }
        for (int k = 0; k < components; k++) {
            double nk = 0.0, meanAcc = 0.0;
            for (size_t i = 0; i < data.size(); i++) {
                nk += resp[i][k];
                meanAcc += resp[i][k] * data[i];
            }
            weights[k] = nk / (double)data.size();
            means[k] = meanAcc / nk;
            double varAcc = 0.0;
            for (size_t i = 0; i < data.size(); i++) {
                double diff = data[i] - means[k];
                varAcc += resp[i][k] * diff * diff;
            }
            variances[k] = varAcc / nk;
        }
    }
    return {means, variances, weights};
}
```

```rust
fn em_gmm(
    data: &[f64],
    means: &[f64],
    variances: &[f64],
    weights: &[f64],
    iterations: usize,
) -> (Vec<f64>, Vec<f64>, Vec<f64>) {
    // 1次元ガウス混合のEM更新。(平均, 分散, 重み) を返す
    let mut means = means.to_vec();
    let mut variances = variances.to_vec();
    let mut weights = weights.to_vec();
    let components = means.len();
    for _ in 0..iterations {
        let resp: Vec<Vec<f64>> = data
            .iter()
            .map(|&x| {
                let dens: Vec<f64> = (0..components)
                    .map(|k| {
                        weights[k]
                            * (-(x - means[k]).powi(2) / (2.0 * variances[k])).exp()
                            / (2.0 * std::f64::consts::PI * variances[k]).sqrt()
                    })
                    .collect();
                let total: f64 = dens.iter().sum();
                dens.iter().map(|d| d / total).collect()
            })
            .collect();
        for k in 0..components {
            let nk: f64 = resp.iter().map(|r| r[k]).sum();
            weights[k] = nk / data.len() as f64;
            means[k] = data
                .iter()
                .enumerate()
                .map(|(i, &x)| resp[i][k] * x)
                .sum::<f64>()
                / nk;
            variances[k] = data
                .iter()
                .enumerate()
                .map(|(i, &x)| resp[i][k] * (x - means[k]).powi(2))
                .sum::<f64>()
                / nk;
        }
    }
    (means, variances, weights)
}
```

```csharp
using System;

static (double[], double[], double[]) EmGmm(
    double[] data, double[] means, double[] variances, double[] weights,
    int iterations)
{
    // 1次元ガウス混合のEM更新。(平均, 分散, 重み) を返す
    means = (double[])means.Clone();
    variances = (double[])variances.Clone();
    weights = (double[])weights.Clone();
    int components = means.Length;
    for (int iter = 0; iter < iterations; iter++)
    {
        var resp = new double[data.Length, components];
        for (int i = 0; i < data.Length; i++)
        {
            double total = 0.0;
            for (int k = 0; k < components; k++)
            {
                double diff = data[i] - means[k];
                resp[i, k] = weights[k]
                    * Math.Exp(-diff * diff / (2 * variances[k]))
                    / Math.Sqrt(2 * Math.PI * variances[k]);
                total += resp[i, k];
            }
            for (int k = 0; k < components; k++) resp[i, k] /= total;
        }
        for (int k = 0; k < components; k++)
        {
            double nk = 0.0, meanAcc = 0.0;
            for (int i = 0; i < data.Length; i++)
            {
                nk += resp[i, k];
                meanAcc += resp[i, k] * data[i];
            }
            weights[k] = nk / data.Length;
            means[k] = meanAcc / nk;
            double varAcc = 0.0;
            for (int i = 0; i < data.Length; i++)
            {
                double diff = data[i] - means[k];
                varAcc += resp[i, k] * diff * diff;
            }
            variances[k] = varAcc / nk;
        }
    }
    return (means, variances, weights);
}
```

---
name: 乗算重み更新法
category: 機械学習
subcategory: 最適化基礎
complexity: 1ラウンド O(専門家数)、メモリ O(専門家数)
summary: 複数の専門家の予測に重みを付け、損失の大きい専門家の重みを指数的に減らすことで、最良の専門家を事前に知らなくても累積損失の差を小さく抑えるオンライン学習の基本手法。
---

## 概要

天気予報や株価予測のように、複数の専門家の意見をどう混ぜればよいか分からない状況がある。乗算重み更新法は各専門家に重みを持たせ、重みに比例した確率(または加重平均)で予測を混ぜ、毎ラウンド全員の損失を見て、損失の大きい専門家の重みを exp(−η・損失) 倍に減らす。最良の専門家を最初から知っていた場合との累積損失の差が、η を期間 T と専門家数 n に合わせて選べば O(√(T log n)) 程度に収まることが保証されており(損失が0〜1の範囲の場合)、オンライン学習、ゲーム理論の均衡計算、ブースティングなど幅広い分野の土台になっている。

## 仕組み

1. 各専門家の重み w_i を1で初期化する
2. 各ラウンドで、重みに比例する確率 p_i = w_i / Σw で専門家を選ぶ(または予測を加重平均する)
3. 全専門家の損失 l_i(0〜1)が明かされる。自分の損失は Σ p_i・l_i の期待値になる
4. 各重みを w_i ← w_i・exp(−η・l_i) と更新する。損失の大きい専門家ほど重みが速く減る
5. 学習率 η は期間 T と専門家数 n から η ≈ √(log n / T) 程度に選ぶと理論的な保証が得られる

## 特性・トレードオフ

- **保証の強さ**: 損失が敵対的に決まっても、最良専門家との差が期間に対して劣線形に収まる
- **全員の損失が必要**: 選んだ専門家の損失しか分からない場合は、重要度重み付けを使うEXP3のような変種が必要になる
- **使いどころ**: アンサンブルの重み付け、オンライン最適化、ゼロサムゲームの均衡近似、ネットワークの経路選択など

## 使うときの注意

- η が大きすぎると重みが一人の専門家に張り付き、環境が変わったときに追従できない
- 損失の範囲が0〜1でない場合は、η のスケールを合わせて調整する必要がある

## 実装例

```python
import math

def multiplicative_weights(losses_per_round, eta=1.0):
    # losses_per_round[t][i] はラウンドtにおける専門家iの損失(0〜1)
    n = len(losses_per_round[0])
    weights = [1.0] * n
    my_loss = 0.0
    expert_loss = [0.0] * n
    for losses in losses_per_round:
        w_sum = sum(weights)
        probs = [w / w_sum for w in weights]
        my_loss += sum(p * l for p, l in zip(probs, losses))
        for i in range(n):
            expert_loss[i] += losses[i]
            weights[i] *= math.exp(-eta * losses[i])
    w_sum = sum(weights)
    probs = [w / w_sum for w in weights]
    return probs, my_loss, min(expert_loss)
```

```typescript
function multiplicativeWeights(
  lossesPerRound: number[][], eta = 1.0,
): { probs: number[]; myLoss: number; bestLoss: number } {
  // lossesPerRound[t][i] はラウンドtにおける専門家iの損失(0〜1)
  const n = lossesPerRound[0].length;
  const weights = new Array(n).fill(1);
  let myLoss = 0;
  const expertLoss = new Array(n).fill(0);
  for (const losses of lossesPerRound) {
    const wSum = weights.reduce((s, w) => s + w, 0);
    const probs = weights.map((w) => w / wSum);
    myLoss += probs.reduce((s, p, i) => s + p * losses[i], 0);
    for (let i = 0; i < n; i++) {
      expertLoss[i] += losses[i];
      weights[i] *= Math.exp(-eta * losses[i]);
    }
  }
  const wSum = weights.reduce((s, w) => s + w, 0);
  const probs = weights.map((w) => w / wSum);
  return { probs, myLoss, bestLoss: Math.min(...expertLoss) };
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numeric>
#include <tuple>
#include <vector>

std::tuple<std::vector<double>, double, double> multiplicativeWeights(
    const std::vector<std::vector<double>>& lossesPerRound, double eta = 1.0) {
    // lossesPerRound[t][i] はラウンドtにおける専門家iの損失(0〜1)
    int n = (int)lossesPerRound[0].size();
    std::vector<double> weights(n, 1.0), expertLoss(n, 0.0);
    double myLoss = 0;
    for (const auto& losses : lossesPerRound) {
        double wSum = std::accumulate(weights.begin(), weights.end(), 0.0);
        for (int i = 0; i < n; i++) {
            myLoss += weights[i] / wSum * losses[i];
            expertLoss[i] += losses[i];
            weights[i] *= std::exp(-eta * losses[i]);
        }
    }
    double wSum = std::accumulate(weights.begin(), weights.end(), 0.0);
    std::vector<double> probs(n);
    for (int i = 0; i < n; i++) probs[i] = weights[i] / wSum;
    double bestLoss = *std::min_element(expertLoss.begin(), expertLoss.end());
    return {probs, myLoss, bestLoss};
}
```

```rust
fn multiplicative_weights(
    losses_per_round: &[Vec<f64>], eta: f64,
) -> (Vec<f64>, f64, f64) {
    // losses_per_round[t][i] はラウンドtにおける専門家iの損失(0〜1)
    let n = losses_per_round[0].len();
    let mut weights = vec![1.0; n];
    let mut my_loss = 0.0;
    let mut expert_loss = vec![0.0; n];
    for losses in losses_per_round {
        let w_sum: f64 = weights.iter().sum();
        for i in 0..n {
            my_loss += weights[i] / w_sum * losses[i];
            expert_loss[i] += losses[i];
            weights[i] *= (-eta * losses[i]).exp();
        }
    }
    let w_sum: f64 = weights.iter().sum();
    let probs: Vec<f64> = weights.iter().map(|w| w / w_sum).collect();
    let best_loss = expert_loss.iter().cloned().fold(f64::INFINITY, f64::min);
    (probs, my_loss, best_loss)
}
```

```csharp
static (double[] Probs, double MyLoss, double BestLoss) MultiplicativeWeights(
    double[][] lossesPerRound, double eta = 1.0)
{
    // lossesPerRound[t][i] はラウンドtにおける専門家iの損失(0〜1)
    int n = lossesPerRound[0].Length;
    var weights = Enumerable.Repeat(1.0, n).ToArray();
    double myLoss = 0;
    var expertLoss = new double[n];
    foreach (var losses in lossesPerRound)
    {
        double wSum = weights.Sum();
        for (int i = 0; i < n; i++)
        {
            myLoss += weights[i] / wSum * losses[i];
            expertLoss[i] += losses[i];
            weights[i] *= Math.Exp(-eta * losses[i]);
        }
    }
    double total = weights.Sum();
    var probs = weights.Select(w => w / total).ToArray();
    return (probs, myLoss, expertLoss.Min());
}
```

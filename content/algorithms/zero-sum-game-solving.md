---
name: ゼロ和ゲームの線形計画法による解法
category: ゲーム
subcategory: 数理ゲーム理論
complexity: O(n^3.5 log(1/ε))(線形計画法、単体法は実務上高速だが最悪指数時間)
summary: 二人零和ゲームの最適混合戦略を、線形計画問題として定式化しシンプレックス法などで厳密に解く手法。
---

## 概要

[ミニマックス法](/algorithms/minimax)は探索木を辿ることで手番制ゲームの最善手を求めるが、じゃんけんのように「双方が同時に手を選ぶ」利得行列形式の二人零和ゲームでは木探索は使えない。しかし1928年にジョン・フォン・ノイマンが証明した**ミニマックス定理**により、二人零和ゲームには必ず最適な混合戦略(確率的に手を選ぶ戦略)の組が存在し、そのときの期待利得が一意に定まることが保証されている([ミニマックス定理](/algorithms/minimax-theorem)を参照)。この最適混合戦略は、実は線形計画問題(線形の目的関数を線形の制約下で最大化・最小化する問題)として定式化でき、[シンプレックス法](/algorithms/simplex-method)のような汎用の線形計画法ソルバーで厳密に、かつ効率的に解くことができる。ゲーム理論と最適化理論を結びつけるこの事実は、ミニマックス定理の構成的な証明としても、また現実の混合戦略を数値的に求める実用手法としても重要である。

## 仕組み

1. 二人零和ゲームの利得行列`A`(行プレイヤーの利得。列プレイヤーの利得は`-A`)を用意する
2. 行プレイヤー(利得を最大化したい側)の問題を「列プレイヤーがどんな手を選んでも保証できる期待利得`v`を最大化する、手を選ぶ確率分布`x`を求めよ」という線形計画問題として定式化する: `maximize v subject to Σx_i A_ij ≥ v (∀j), Σx_i = 1, x_i ≥ 0`
3. 同様に列プレイヤーの問題も「行プレイヤーがどんな手を選んでも損失を`w`以下に抑える確率分布`y`を求めよ」という双対の線形計画問題として定式化する
4. これら2つの線形計画問題は互いに**双対**の関係にあり、双対定理により最適値が一致する(`v = w`)ことがミニマックス定理の主張そのものになる
5. [シンプレックス法](/algorithms/simplex-method)や内点法などの汎用LPソルバーでどちらか一方(通常は変数の少ない方)を解けば、最適な混合戦略とゲームの値が同時に得られる

## 特性・トレードオフ

- **計算量**: 線形計画法自体はシンプレックス法で実務上高速(多くの入力で多項式時間相当)だが理論上の最悪計算量は指数時間になりうる。内点法を使えば多項式時間`O(n^3.5 log(1/ε))`程度が保証される
- **厳密解が保証される**: ミニマックス探索が近似(深さ制限)を伴うのに対し、線形計画法による解法は問題サイズが手に負える範囲であれば真に最適な混合戦略を厳密に求められる
- **同時手番ゲームへの適用**: 手番が交互ではなく同時に手を選ぶゲーム(じゃんけん、カードゲームの読み合いなど)は木探索では扱えないが、利得行列さえ書ければこの手法で解ける
- **使いどころ**: じゃんけん系の読み合いゲームのAI、カードゲームのブラフ判断、セキュリティゲーム(警備配置のような対人リソース配分)の最適戦略計算など。多人数・非零和ゲームには[ナッシュ均衡](/algorithms/nash-equilibrium)の計算など別の枠組みが必要

## 実装例

小規模な利得行列(じゃんけん等)に対し、線形計画法を直接実装する代わりに、確率単体上を反復的に探索するフィクティシャス・プレイに近い簡易な数値解法(乗算重み更新法)で近似的な最適混合戦略を求める実装を示す。

```python
import numpy as np


def solve_zero_sum_mwu(payoff: np.ndarray, iterations: int = 5000, eta: float = 0.05) -> tuple[np.ndarray, np.ndarray]:
    """乗算重み更新法(Multiplicative Weights Update)で二人零和ゲームの近似混合戦略を求める。
    payoff[i][j]: 行プレイヤーの手iと列プレイヤーの手jに対する行プレイヤーの利得"""
    n_rows, n_cols = payoff.shape
    row_weights = np.ones(n_rows)
    col_weights = np.ones(n_cols)

    for _ in range(iterations):
        row_probs = row_weights / row_weights.sum()
        col_probs = col_weights / col_weights.sum()

        # 相手の現在の混合戦略に対する各手の期待利得で重みを更新する
        row_gain = payoff @ col_probs
        col_loss = row_probs @ payoff  # 列プレイヤーは -payoff を最大化したい

        row_weights *= np.exp(eta * row_gain)
        col_weights *= np.exp(-eta * col_loss)

    return row_weights / row_weights.sum(), col_weights / col_weights.sum()


# じゃんけん: グー・チョキ・パーの利得行列(行プレイヤー視点)
rps_payoff = np.array([[0, 1, -1], [-1, 0, 1], [1, -1, 0]], dtype=float)
row_strategy, col_strategy = solve_zero_sum_mwu(rps_payoff)
print(row_strategy)  # おおよそ [1/3, 1/3, 1/3] に収束する
```

```typescript
function solveZeroSumMWU(
  payoff: number[][],
  iterations = 5000,
  eta = 0.05,
): { rowStrategy: number[]; colStrategy: number[] } {
  // 乗算重み更新法(Multiplicative Weights Update)で二人零和ゲームの近似混合戦略を求める。
  // payoff[i][j]: 行プレイヤーの手iと列プレイヤーの手jに対する行プレイヤーの利得
  const nRows = payoff.length;
  const nCols = payoff[0].length;
  let rowWeights = new Array<number>(nRows).fill(1);
  let colWeights = new Array<number>(nCols).fill(1);

  const sum = (arr: number[]): number => arr.reduce((a, b) => a + b, 0);

  for (let iter = 0; iter < iterations; iter++) {
    const rowTotal = sum(rowWeights);
    const colTotal = sum(colWeights);
    const rowProbs = rowWeights.map((w) => w / rowTotal);
    const colProbs = colWeights.map((w) => w / colTotal);

    // 相手の現在の混合戦略に対する各手の期待利得で重みを更新する
    const rowGain = payoff.map((row) => row.reduce((s, v, j) => s + v * colProbs[j], 0));
    const colLoss = new Array<number>(nCols).fill(0).map((_, j) =>
      rowProbs.reduce((s, p, i) => s + p * payoff[i][j], 0),
    );

    rowWeights = rowWeights.map((w, i) => w * Math.exp(eta * rowGain[i]));
    colWeights = colWeights.map((w, j) => w * Math.exp(-eta * colLoss[j]));
  }

  const rowTotal = sum(rowWeights);
  const colTotal = sum(colWeights);
  return {
    rowStrategy: rowWeights.map((w) => w / rowTotal),
    colStrategy: colWeights.map((w) => w / colTotal),
  };
}

// じゃんけん: グー・チョキ・パーの利得行列(行プレイヤー視点)
const rpsPayoff = [
  [0, 1, -1],
  [-1, 0, 1],
  [1, -1, 0],
];
const { rowStrategy } = solveZeroSumMWU(rpsPayoff);
console.log(rowStrategy); // おおよそ [1/3, 1/3, 1/3] に収束する
```

```cpp
#include <cmath>
#include <numeric>
#include <utility>
#include <vector>

// 乗算重み更新法(Multiplicative Weights Update)で二人零和ゲームの近似混合戦略を求める。
// payoff[i][j]: 行プレイヤーの手iと列プレイヤーの手jに対する行プレイヤーの利得
std::pair<std::vector<double>, std::vector<double>> solve_zero_sum_mwu(
    const std::vector<std::vector<double>>& payoff, int iterations = 5000, double eta = 0.05) {
    std::size_t n_rows = payoff.size();
    std::size_t n_cols = payoff[0].size();
    std::vector<double> row_weights(n_rows, 1.0);
    std::vector<double> col_weights(n_cols, 1.0);
    auto normalize = [](const std::vector<double>& w) {
        double total = std::accumulate(w.begin(), w.end(), 0.0);
        std::vector<double> probs(w.size());
        for (std::size_t i = 0; i < w.size(); ++i) probs[i] = w[i] / total;
        return probs;
    };

    for (int iter = 0; iter < iterations; ++iter) {
        std::vector<double> row_probs = normalize(row_weights);
        std::vector<double> col_probs = normalize(col_weights);

        // 相手の現在の混合戦略に対する各手の期待利得で重みを更新する
        std::vector<double> row_gain(n_rows, 0.0), col_loss(n_cols, 0.0);
        for (std::size_t i = 0; i < n_rows; ++i) {
            for (std::size_t j = 0; j < n_cols; ++j) {
                row_gain[i] += payoff[i][j] * col_probs[j];
                col_loss[j] += row_probs[i] * payoff[i][j];
            }
        }
        for (std::size_t i = 0; i < n_rows; ++i) {
            row_weights[i] *= std::exp(eta * row_gain[i]);
        }
        for (std::size_t j = 0; j < n_cols; ++j) {
            col_weights[j] *= std::exp(-eta * col_loss[j]);  // 列は -payoff を最大化
        }
    }
    return {normalize(row_weights), normalize(col_weights)};
}
```

```rust
// 乗算重み更新法(Multiplicative Weights Update)で二人零和ゲームの近似混合戦略を求める。
// payoff[i][j]: 行プレイヤーの手iと列プレイヤーの手jに対する行プレイヤーの利得
fn solve_zero_sum_mwu(
    payoff: &[Vec<f64>],
    iterations: usize,
    eta: f64,
) -> (Vec<f64>, Vec<f64>) {
    let n_rows = payoff.len();
    let n_cols = payoff[0].len();
    let mut row_weights = vec![1.0; n_rows];
    let mut col_weights = vec![1.0; n_cols];
    let normalize = |w: &[f64]| -> Vec<f64> {
        let total: f64 = w.iter().sum();
        w.iter().map(|v| v / total).collect()
    };

    for _ in 0..iterations {
        let row_probs = normalize(&row_weights);
        let col_probs = normalize(&col_weights);

        // 相手の現在の混合戦略に対する各手の期待利得で重みを更新する
        let mut row_gain = vec![0.0; n_rows];
        let mut col_loss = vec![0.0; n_cols];
        for i in 0..n_rows {
            for j in 0..n_cols {
                row_gain[i] += payoff[i][j] * col_probs[j];
                col_loss[j] += row_probs[i] * payoff[i][j];
            }
        }
        for i in 0..n_rows {
            row_weights[i] *= (eta * row_gain[i]).exp();
        }
        for j in 0..n_cols {
            col_weights[j] *= (-eta * col_loss[j]).exp(); // 列は -payoff を最大化
        }
    }
    (normalize(&row_weights), normalize(&col_weights))
}
```

```csharp
using System;

static class ZeroSumGameSolving
{
    // 乗算重み更新法(Multiplicative Weights Update)で二人零和ゲームの近似混合戦略を求める。
    // payoff[i][j]: 行プレイヤーの手iと列プレイヤーの手jに対する行プレイヤーの利得
    public static (double[] RowStrategy, double[] ColStrategy) SolveZeroSumMwu(
        double[][] payoff, int iterations = 5000, double eta = 0.05)
    {
        int nRows = payoff.Length;
        int nCols = payoff[0].Length;
        var rowWeights = new double[nRows];
        var colWeights = new double[nCols];
        Array.Fill(rowWeights, 1.0);
        Array.Fill(colWeights, 1.0);

        static double[] Normalize(double[] w)
        {
            double total = 0;
            foreach (double v in w) total += v;
            var probs = new double[w.Length];
            for (int i = 0; i < w.Length; i++) probs[i] = w[i] / total;
            return probs;
        }

        for (int iter = 0; iter < iterations; iter++)
        {
            double[] rowProbs = Normalize(rowWeights);
            double[] colProbs = Normalize(colWeights);

            // 相手の現在の混合戦略に対する各手の期待利得で重みを更新する
            var rowGain = new double[nRows];
            var colLoss = new double[nCols];
            for (int i = 0; i < nRows; i++)
            {
                for (int j = 0; j < nCols; j++)
                {
                    rowGain[i] += payoff[i][j] * colProbs[j];
                    colLoss[j] += rowProbs[i] * payoff[i][j];
                }
            }
            for (int i = 0; i < nRows; i++) rowWeights[i] *= Math.Exp(eta * rowGain[i]);
            // 列プレイヤーは -payoff を最大化したい
            for (int j = 0; j < nCols; j++) colWeights[j] *= Math.Exp(-eta * colLoss[j]);
        }
        return (Normalize(rowWeights), Normalize(colWeights));
    }
}
```

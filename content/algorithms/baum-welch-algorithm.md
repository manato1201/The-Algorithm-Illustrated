---
name: バウム＝ウェルチ法
category: 自然言語処理
subcategory: 系列ラベリング・構文解析
complexity: 1反復 O(T・S² + T・S・K)(観測長 T、状態数 S、記号数 K)、反復回数分繰り返す
summary: 隠れマルコフモデルのパラメータを、状態列が観測できないまま観測列の尤度が上がる方向へ繰り返し更新するEMアルゴリズムの特殊形。
---

## 概要

隠れマルコフモデル(HMM)では、品詞や音素のような「状態」は直接観測できず、単語や音響特徴のような観測だけが見える。状態列に正解ラベルが付いたデータがあれば数え上げで学習できるが、現実にはラベルなしの観測列しかないことが多い。

バウム＝ウェルチ法は、この状況で**観測列の尤度を下げないことを保証しながらパラメータを改善する**方法である。状態が分からない分を「事後確率」で重み付けして数える、EMアルゴリズムのHMM版にあたる。

## 仕組み

現在のパラメータ(初期確率 π、遷移 A、出力 B)のもとで、まず前向き・後ろ向きの2つの表を計算する。

- **前向き α**: 時刻 t に状態 s にいて、そこまでの観測が出る確率。全経路の和を動的計画法で求める
- **後ろ向き β**: 時刻 t に状態 s にいるとき、残りの観測が出る確率。末尾から逆向きに求める
- **事後分布 γ = α·β / P(観測)**: 各時刻に各状態にいた確率。遷移については ξ(時刻 t に i→j と遷移した確率)も同様に求める
- **Mステップ**: γ と ξ を「期待カウント」として、π・A・B を数え直す(行ごとに正規化)

この更新を繰り返すと尤度は単調に増え、停留点(局所最適など)に収束する。

## 特性・トレードオフ

- **ラベルなしで学習できる**: 観測列だけから状態の役割分担が立ち上がる。ただし得られた状態が人間の思う品詞などと一致する保証はない
- **局所最適**: 初期値によって到達点が変わる。複数の初期値で試して尤度の高いものを選ぶのが定石
- **数値の安定性**: α・β は長さとともに指数的に小さくなるため、実務ではスケーリングか対数空間での計算が必須
- **計算量**: 1反復 O(T・S² + T・S・K)(Kは記号数。実装例の出力確率の更新は記号ごとに観測列を走査する)。状態数が多いと遷移の表が支配的になる
- **使いどころ**: 音声認識・品詞推定・遺伝子領域予測など、HMMの教師なし学習全般

## 使うときの注意

- 尤度が上がることと、状態の解釈が正しくなることは別である。評価は尤度か、下流タスクの精度で行う
- 出力確率や遷移確率が0の組み合わせは更新後も0のままになる。平滑化や疑似カウントを併用する
- 実装例はスケーリングなしのため、長い観測列ではα・βがアンダーフローして尤度が0になる。短い列向けの素朴な形である

## 実装例

```python
def baum_welch(obs: list[int], pi: list[float], trans: list[list[float]],
               emit: list[list[float]], iterations: int):
    # 観測列 obs に対するEM更新。pi, trans, emit の更新版を返す
    pi, trans, emit = pi[:], [r[:] for r in trans], [r[:] for r in emit]
    states, length, symbols = len(pi), len(obs), len(emit[0])
    for _ in range(iterations):
        alpha = [[0.0] * length for _ in range(states)]
        beta = [[0.0] * length for _ in range(states)]
        for s in range(states):
            alpha[s][0] = pi[s] * emit[s][obs[0]]
            beta[s][length - 1] = 1.0
        for t in range(1, length):
            for s in range(states):
                alpha[s][t] = emit[s][obs[t]] * sum(
                    alpha[p][t - 1] * trans[p][s] for p in range(states))
        for t in range(length - 2, -1, -1):
            for s in range(states):
                beta[s][t] = sum(trans[s][n] * emit[n][obs[t + 1]] * beta[n][t + 1]
                                  for n in range(states))
        prob = sum(alpha[s][length - 1] for s in range(states))
        gamma = [[alpha[s][t] * beta[s][t] / prob for t in range(length)]
                 for s in range(states)]
        xi = [[[alpha[i][t] * trans[i][j] * emit[j][obs[t + 1]] * beta[j][t + 1] / prob
                for t in range(length - 1)] for j in range(states)]
              for i in range(states)]
        pi = [gamma[s][0] for s in range(states)]
        trans = [[sum(xi[i][j]) / max(sum(gamma[i][:-1]), 1e-12)
                  for j in range(states)] for i in range(states)]
        emit = [[sum(gamma[s][t] for t in range(length) if obs[t] == k)
                 / max(sum(gamma[s]), 1e-12) for k in range(symbols)]
                for s in range(states)]
    return pi, trans, emit
```

```typescript
function baumWelch(
  obs: number[], pi: number[], trans: number[][], emit: number[][],
  iterations: number,
): [number[], number[][], number[][]] {
  // 観測列 obs に対するEM更新。pi, trans, emit の更新版を返す
  pi = [...pi];
  trans = trans.map((r) => [...r]);
  emit = emit.map((r) => [...r]);
  const states = pi.length;
  const length = obs.length;
  const symbols = emit[0].length;
  const sum = (a: number[]): number => a.reduce((s, v) => s + v, 0);
  for (let iter = 0; iter < iterations; iter++) {
    const alpha: number[][] = Array.from({ length: states }, () => new Array<number>(length).fill(0));
    const beta: number[][] = Array.from({ length: states }, () => new Array<number>(length).fill(0));
    for (let s = 0; s < states; s++) {
      alpha[s][0] = pi[s] * emit[s][obs[0]];
      beta[s][length - 1] = 1;
    }
    for (let t = 1; t < length; t++) {
      for (let s = 0; s < states; s++) {
        alpha[s][t] = emit[s][obs[t]] *
          sum(alpha.map((row, p) => row[t - 1] * trans[p][s]));
      }
    }
    for (let t = length - 2; t >= 0; t--) {
      for (let s = 0; s < states; s++) {
        beta[s][t] = sum(trans[s].map((a, n) => a * emit[n][obs[t + 1]] * beta[n][t + 1]));
      }
    }
    const prob = sum(alpha.map((row) => row[length - 1]));
    const gamma = alpha.map((row, s) => row.map((v, t) => (v * beta[s][t]) / prob));
    const xi = trans.map((row, i) =>
      row.map((_, j) =>
        Array.from({ length: length - 1 }, (_, t) =>
          (alpha[i][t] * trans[i][j] * emit[j][obs[t + 1]] * beta[j][t + 1]) / prob)));
    pi = gamma.map((row) => row[0]);
    trans = xi.map((row, i) =>
      row.map((cell) => sum(cell) / Math.max(sum(gamma[i].slice(0, length - 1)), 1e-12)));
    emit = gamma.map((row) =>
      Array.from({ length: symbols }, (_, k) =>
        sum(row.filter((_, t) => obs[t] === k)) / Math.max(sum(row), 1e-12)));
  }
  return [pi, trans, emit];
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <tuple>
#include <vector>
using namespace std;

tuple<vector<double>, vector<vector<double>>, vector<vector<double>>>
baumWelch(const vector<int>& obs, vector<double> pi,
          vector<vector<double>> trans, vector<vector<double>> emit,
          int iterations) {
    // 観測列 obs に対するEM更新。pi, trans, emit の更新版を返す
    int states = (int)pi.size(), length = (int)obs.size();
    int symbols = (int)emit[0].size();
    for (int iter = 0; iter < iterations; iter++) {
        vector<vector<double>> alpha(states, vector<double>(length, 0.0));
        vector<vector<double>> beta(states, vector<double>(length, 0.0));
        for (int s = 0; s < states; s++) {
            alpha[s][0] = pi[s] * emit[s][obs[0]];
            beta[s][length - 1] = 1.0;
        }
        for (int t = 1; t < length; t++)
            for (int s = 0; s < states; s++) {
                double acc = 0.0;
                for (int p = 0; p < states; p++) acc += alpha[p][t - 1] * trans[p][s];
                alpha[s][t] = emit[s][obs[t]] * acc;
            }
        for (int t = length - 2; t >= 0; t--)
            for (int s = 0; s < states; s++)
                for (int n = 0; n < states; n++)
                    beta[s][t] += trans[s][n] * emit[n][obs[t + 1]] * beta[n][t + 1];
        double prob = 0.0;
        for (int s = 0; s < states; s++) prob += alpha[s][length - 1];
        vector<vector<double>> gamma(states, vector<double>(length, 0.0));
        for (int s = 0; s < states; s++)
            for (int t = 0; t < length; t++)
                gamma[s][t] = alpha[s][t] * beta[s][t] / prob;
        vector<vector<double>> xiSum(states, vector<double>(states, 0.0));
        for (int i = 0; i < states; i++)
            for (int j = 0; j < states; j++)
                for (int t = 0; t + 1 < length; t++)
                    xiSum[i][j] += alpha[i][t] * trans[i][j] * emit[j][obs[t + 1]]
                                   * beta[j][t + 1] / prob;
        for (int s = 0; s < states; s++) pi[s] = gamma[s][0];
        for (int i = 0; i < states; i++) {
            double denom = 0.0;
            for (int t = 0; t + 1 < length; t++) denom += gamma[i][t];
            for (int j = 0; j < states; j++)
                trans[i][j] = xiSum[i][j] / max(denom, 1e-12);
        }
        for (int s = 0; s < states; s++) {
            double denom = accumulate(gamma[s].begin(), gamma[s].end(), 0.0);
            for (int k = 0; k < symbols; k++) {
                double acc = 0.0;
                for (int t = 0; t < length; t++)
                    if (obs[t] == k) acc += gamma[s][t];
                emit[s][k] = acc / max(denom, 1e-12);
            }
        }
    }
    return {pi, trans, emit};
}
```

```rust
fn baum_welch(
    obs: &[usize],
    pi: &[f64],
    trans: &[Vec<f64>],
    emit: &[Vec<f64>],
    iterations: usize,
) -> (Vec<f64>, Vec<Vec<f64>>, Vec<Vec<f64>>) {
    // 観測列 obs に対するEM更新。pi, trans, emit の更新版を返す
    let mut pi = pi.to_vec();
    let mut trans = trans.to_vec();
    let mut emit = emit.to_vec();
    let (states, length, symbols) = (pi.len(), obs.len(), emit[0].len());
    for _ in 0..iterations {
        let mut alpha = vec![vec![0.0; length]; states];
        let mut beta = vec![vec![0.0; length]; states];
        for s in 0..states {
            alpha[s][0] = pi[s] * emit[s][obs[0]];
            beta[s][length - 1] = 1.0;
        }
        for t in 1..length {
            for s in 0..states {
                let acc: f64 = (0..states).map(|p| alpha[p][t - 1] * trans[p][s]).sum();
                alpha[s][t] = emit[s][obs[t]] * acc;
            }
        }
        for t in (0..length - 1).rev() {
            for s in 0..states {
                beta[s][t] = (0..states)
                    .map(|n| trans[s][n] * emit[n][obs[t + 1]] * beta[n][t + 1])
                    .sum();
            }
        }
        let prob: f64 = (0..states).map(|s| alpha[s][length - 1]).sum();
        let gamma: Vec<Vec<f64>> = (0..states)
            .map(|s| (0..length).map(|t| alpha[s][t] * beta[s][t] / prob).collect())
            .collect();
        let mut xi_sum = vec![vec![0.0; states]; states];
        for i in 0..states {
            for j in 0..states {
                for t in 0..length - 1 {
                    xi_sum[i][j] += alpha[i][t] * trans[i][j] * emit[j][obs[t + 1]]
                        * beta[j][t + 1] / prob;
                }
            }
        }
        pi = gamma.iter().map(|row| row[0]).collect();
        for i in 0..states {
            let denom: f64 = gamma[i][..length - 1].iter().sum();
            for j in 0..states {
                trans[i][j] = xi_sum[i][j] / denom.max(1e-12);
            }
        }
        for s in 0..states {
            let denom: f64 = gamma[s].iter().sum();
            for k in 0..symbols {
                let acc: f64 = (0..length)
                    .filter(|&t| obs[t] == k)
                    .map(|t| gamma[s][t])
                    .sum();
                emit[s][k] = acc / denom.max(1e-12);
            }
        }
    }
    (pi, trans, emit)
}
```

```csharp
using System;
using System.Linq;

static (double[], double[][], double[][]) BaumWelch(
    int[] obs, double[] pi, double[][] trans, double[][] emit, int iterations)
{
    // 観測列 obs に対するEM更新。pi, trans, emit の更新版を返す
    pi = (double[])pi.Clone();
    trans = trans.Select(r => (double[])r.Clone()).ToArray();
    emit = emit.Select(r => (double[])r.Clone()).ToArray();
    int states = pi.Length, length = obs.Length, symbols = emit[0].Length;
    for (int iter = 0; iter < iterations; iter++)
    {
        var alpha = new double[states, length];
        var beta = new double[states, length];
        for (int s = 0; s < states; s++)
        {
            alpha[s, 0] = pi[s] * emit[s][obs[0]];
            beta[s, length - 1] = 1.0;
        }
        for (int t = 1; t < length; t++)
            for (int s = 0; s < states; s++)
            {
                double acc = 0.0;
                for (int p = 0; p < states; p++) acc += alpha[p, t - 1] * trans[p][s];
                alpha[s, t] = emit[s][obs[t]] * acc;
            }
        for (int t = length - 2; t >= 0; t--)
            for (int s = 0; s < states; s++)
                for (int n = 0; n < states; n++)
                    beta[s, t] += trans[s][n] * emit[n][obs[t + 1]] * beta[n, t + 1];
        double prob = 0.0;
        for (int s = 0; s < states; s++) prob += alpha[s, length - 1];
        var gamma = new double[states, length];
        for (int s = 0; s < states; s++)
            for (int t = 0; t < length; t++)
                gamma[s, t] = alpha[s, t] * beta[s, t] / prob;
        var xiSum = new double[states, states];
        for (int i = 0; i < states; i++)
            for (int j = 0; j < states; j++)
                for (int t = 0; t + 1 < length; t++)
                    xiSum[i, j] += alpha[i, t] * trans[i][j] * emit[j][obs[t + 1]]
                                   * beta[j, t + 1] / prob;
        for (int s = 0; s < states; s++) pi[s] = gamma[s, 0];
        for (int i = 0; i < states; i++)
        {
            double denom = 0.0;
            for (int t = 0; t + 1 < length; t++) denom += gamma[i, t];
            for (int j = 0; j < states; j++)
                trans[i][j] = xiSum[i, j] / Math.Max(denom, 1e-12);
        }
        for (int s = 0; s < states; s++)
        {
            double denom = 0.0;
            for (int t = 0; t < length; t++) denom += gamma[s, t];
            for (int k = 0; k < symbols; k++)
            {
                double acc = 0.0;
                for (int t = 0; t < length; t++)
                    if (obs[t] == k) acc += gamma[s, t];
                emit[s][k] = acc / Math.Max(denom, 1e-12);
            }
        }
    }
    return (pi, trans, emit);
}
```

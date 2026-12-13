---
name: Nadamオプティマイザ
category: 機械学習
subcategory: 最適化基礎
complexity: O(1)(1パラメータあたりの更新)、状態メモリはパラメータ数の2倍
summary: Adamの1次モーメントにNesterovモーメンタムの先読みを取り入れ、現在の勾配を先に混ぜてから更新することで、谷の底付近での行き過ぎを抑えようとする最適化アルゴリズム。
---

## 概要

[Adam](/algorithms/adam-optimizer)は勾配の指数移動平均である1次モーメントを使って進むが、平均は過去の勾配の遅れた要約なので、モーメンタムが効いている局面では「もう向きを変えるべき場所」を過ぎてから減速しがちである。Nesterovモーメンタムは、現在の位置ではなくモーメンタムで進んだ先の位置で勾配を評価する先読みによってこの遅れを補う。Nadamはこの考え方をAdamの更新式の中に組み込んだもので、勾配を評価する位置そのものは変えずに、1次モーメントの代わりに「現在の勾配を先に混ぜた量」を使うことで、先読みに近い効果を安く得ようとする。

## 仕組み

1. パラメータ θ、1次モーメント m、2次モーメント v を用意し、m と v は0で初期化する
2. 各ステップで勾配 g を計算し、Adamと同じく m ← β1・m + (1−β1)・g、v ← β2・v + (1−β2)・g² と更新する
3. バイアス補正した m̂ = m / (1−β1^t)、v̂ = v / (1−β2^t) を作る
4. 先読みした1次モーメント m̄ = β1・m̂ + (1−β1)・g / (1−β1^t) を作る。過去の平均 m̂ に、現在の勾配 g の重みを先に上乗せした形である
5. θ ← θ − α・m̄ / (√v̂ + ε) と更新する。分母の適応的スケーリングはAdamと同じである

## 特性・トレードオフ

- **Adamとの違いは分子だけ**: 状態変数も計算量もAdamと同じで、追加コストはほぼ無い。効果は課題によってまちまちで、常にはっきり勝つわけではない
- **先読みの近似**: 本来のNesterov法のように進んだ先で勾配を再評価するのではなく、現在の勾配の混ぜ方を変える近似である。勾配評価の回数は増えない
- **使いどころ**: Adamでモーメンタムの行き過ぎや振動が気になる場合の置き換え候補。学習率や β1 の調整の手間はAdamと同程度に残る

## 使うときの注意

- 実装によっては β1 をステップごとに変えるモーメンタムスケジュール版もあり、ライブラリ間で更新式の細部が異なることがある
- 重み減衰を併用する場合は、AdamWと同様に減衰を勾配から切り離すかどうかを確認すること

## 実装例

```python
import math

def optimize(initial, grad_fn, lr=0.001, steps=100, beta1=0.9, beta2=0.999, eps=1e-8):
    params = list(initial)
    m = [0.0] * len(params)
    v = [0.0] * len(params)
    for t in range(1, steps + 1):
        grads = grad_fn(params)
        for i in range(len(params)):
            m[i] = beta1 * m[i] + (1 - beta1) * grads[i]
            v[i] = beta2 * v[i] + (1 - beta2) * grads[i] ** 2
            m_hat = m[i] / (1 - beta1 ** t)
            v_hat = v[i] / (1 - beta2 ** t)
            # 現在の勾配を先に混ぜた先読みモーメント
            m_bar = beta1 * m_hat + (1 - beta1) * grads[i] / (1 - beta1 ** t)
            params[i] -= lr * m_bar / (math.sqrt(v_hat) + eps)
    return params
```

```typescript
function optimize(
  initial: number[], gradFn: (p: number[]) => number[],
  lr = 0.001, steps = 100, beta1 = 0.9, beta2 = 0.999, eps = 1e-8,
): number[] {
  const params = [...initial];
  const m = new Array(params.length).fill(0);
  const v = new Array(params.length).fill(0);
  for (let t = 1; t <= steps; t++) {
    const grads = gradFn(params);
    for (let i = 0; i < params.length; i++) {
      m[i] = beta1 * m[i] + (1 - beta1) * grads[i];
      v[i] = beta2 * v[i] + (1 - beta2) * grads[i] ** 2;
      const mHat = m[i] / (1 - beta1 ** t);
      const vHat = v[i] / (1 - beta2 ** t);
      // 現在の勾配を先に混ぜた先読みモーメント
      const mBar = beta1 * mHat + ((1 - beta1) * grads[i]) / (1 - beta1 ** t);
      params[i] -= (lr * mBar) / (Math.sqrt(vHat) + eps);
    }
  }
  return params;
}
```

```cpp
#include <cmath>
#include <functional>
#include <vector>

std::vector<double> optimize(
    std::vector<double> params,
    std::function<std::vector<double>(const std::vector<double>&)> gradFn,
    double lr = 0.001, int steps = 100, double beta1 = 0.9,
    double beta2 = 0.999, double eps = 1e-8) {
    std::vector<double> m(params.size(), 0.0), v(params.size(), 0.0);
    for (int t = 1; t <= steps; t++) {
        auto grads = gradFn(params);
        for (size_t i = 0; i < params.size(); i++) {
            m[i] = beta1 * m[i] + (1 - beta1) * grads[i];
            v[i] = beta2 * v[i] + (1 - beta2) * grads[i] * grads[i];
            double mHat = m[i] / (1 - std::pow(beta1, t));
            double vHat = v[i] / (1 - std::pow(beta2, t));
            // 現在の勾配を先に混ぜた先読みモーメント
            double mBar = beta1 * mHat + (1 - beta1) * grads[i] / (1 - std::pow(beta1, t));
            params[i] -= lr * mBar / (std::sqrt(vHat) + eps);
        }
    }
    return params;
}
```

```rust
fn optimize(
    initial: Vec<f64>, grad_fn: impl Fn(&[f64]) -> Vec<f64>,
    lr: f64, steps: i32, beta1: f64, beta2: f64, eps: f64,
) -> Vec<f64> {
    let mut params = initial;
    let mut m = vec![0.0; params.len()];
    let mut v = vec![0.0; params.len()];
    for t in 1..=steps {
        let grads = grad_fn(&params);
        for i in 0..params.len() {
            m[i] = beta1 * m[i] + (1.0 - beta1) * grads[i];
            v[i] = beta2 * v[i] + (1.0 - beta2) * grads[i] * grads[i];
            let m_hat = m[i] / (1.0 - beta1.powi(t));
            let v_hat = v[i] / (1.0 - beta2.powi(t));
            // 現在の勾配を先に混ぜた先読みモーメント
            let m_bar = beta1 * m_hat + (1.0 - beta1) * grads[i] / (1.0 - beta1.powi(t));
            params[i] -= lr * m_bar / (v_hat.sqrt() + eps);
        }
    }
    params
}
```

```csharp
static double[] Optimize(
    double[] initial, Func<double[], double[]> gradFn,
    double lr = 0.001, int steps = 100, double beta1 = 0.9,
    double beta2 = 0.999, double eps = 1e-8)
{
    var paramsArr = (double[])initial.Clone();
    var m = new double[paramsArr.Length];
    var v = new double[paramsArr.Length];
    for (int t = 1; t <= steps; t++)
    {
        var grads = gradFn(paramsArr);
        for (int i = 0; i < paramsArr.Length; i++)
        {
            m[i] = beta1 * m[i] + (1 - beta1) * grads[i];
            v[i] = beta2 * v[i] + (1 - beta2) * grads[i] * grads[i];
            double mHat = m[i] / (1 - Math.Pow(beta1, t));
            double vHat = v[i] / (1 - Math.Pow(beta2, t));
            // 現在の勾配を先に混ぜた先読みモーメント
            double mBar = beta1 * mHat + (1 - beta1) * grads[i] / (1 - Math.Pow(beta1, t));
            paramsArr[i] -= lr * mBar / (Math.Sqrt(vHat) + eps);
        }
    }
    return paramsArr;
}
```

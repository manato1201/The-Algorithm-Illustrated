---
name: AMSGradオプティマイザ
category: 機械学習
subcategory: 最適化基礎
complexity: O(1)(1パラメータあたりの更新)、状態メモリはパラメータ数の3倍
summary: Adamの2次モーメントの過去最大値を保持し、勾配が小さくなったときに分母がAdamほど縮まないようにして、実効学習率の跳ね上がりを抑えようとする最適化アルゴリズム。
---

## 概要

[Adam](/algorithms/adam-optimizer)や[RMSProp](/algorithms/rmsprop)は、勾配の二乗の指数移動平均 v で歩幅を割ることで学習率を適応させる。しかし指数移動平均は古い情報を忘れるため、大きな勾配が続いた後に小さい勾配が来ると v が縮み、実効学習率 α/√v̂ が急に大きくなって、収束しかけたパラメータを跳ね飛ばすことがある。実際、単純な凸問題でもAdamが最適解に収束しない反例が知られている。AMSGradは v の過去最大値 v_max を保持し、分母には常にそちらを使う。同じ時点のAdamと比べれば分母は小さくならないため、実効学習率の跳ね上がりが抑えられる。

## 仕組み

1. m、v に加えて、v の過去最大値 v_max をパラメータごとに保持する
2. 各ステップで m、v をAdamと同じ指数移動平均で更新する
3. v_max ← max(v_max, v) とし、過去最大を更新する
4. バイアス補正した m̂ と、分母 √(v_max / (1−β2^t)) を使って θ ← θ − α・m̂ / (分母 + ε) と更新する
5. v_max 自体は減らないため、勾配が小さくなっても分母はAdamほど縮まない。ただしバイアス補正の分母 (1−β2^t) が1へ近づく分、補正後の分母が時間とともに小さくなることはある

## 特性・トレードオフ

- **収束の安定性**: Adamと比べた実効学習率の上昇を抑えることで、Adamが発散・振動する一部の状況を避けられる。ただし通常の深層学習では差が出ないことも多い
- **適応の鈍さ**: 一度大きな勾配を経験すると分母が大きいまま残るため、その後の適応が鈍くなり、収束が遅くなる場合がある
- **メモリ**: v_max の分だけ状態が増え、パラメータ数の3倍の状態メモリが要る

## 使うときの注意

- v_max をバイアス補正後の値で取るか補正前の値で取るかは実装で異なる。ここでは補正前の v の最大を取り、分母で補正する形を示す
- β2 を小さくすると v の応答は速くなるが、過去最大を保持する意味は相対的に薄れる

## 実装例

```python
import math

def optimize(initial, grad_fn, lr=0.001, steps=100, beta1=0.9, beta2=0.999, eps=1e-8):
    params = list(initial)
    m = [0.0] * len(params)
    v = [0.0] * len(params)
    v_max = [0.0] * len(params)
    for t in range(1, steps + 1):
        grads = grad_fn(params)
        for i in range(len(params)):
            m[i] = beta1 * m[i] + (1 - beta1) * grads[i]
            v[i] = beta2 * v[i] + (1 - beta2) * grads[i] ** 2
            v_max[i] = max(v_max[i], v[i])  # 過去最大を保持する
            m_hat = m[i] / (1 - beta1 ** t)
            denom = math.sqrt(v_max[i] / (1 - beta2 ** t)) + eps
            params[i] -= lr * m_hat / denom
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
  const vMax = new Array(params.length).fill(0);
  for (let t = 1; t <= steps; t++) {
    const grads = gradFn(params);
    for (let i = 0; i < params.length; i++) {
      m[i] = beta1 * m[i] + (1 - beta1) * grads[i];
      v[i] = beta2 * v[i] + (1 - beta2) * grads[i] ** 2;
      vMax[i] = Math.max(vMax[i], v[i]); // 過去最大を保持する
      const mHat = m[i] / (1 - beta1 ** t);
      const denom = Math.sqrt(vMax[i] / (1 - beta2 ** t)) + eps;
      params[i] -= (lr * mHat) / denom;
    }
  }
  return params;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <functional>
#include <vector>

std::vector<double> optimize(
    std::vector<double> params,
    std::function<std::vector<double>(const std::vector<double>&)> gradFn,
    double lr = 0.001, int steps = 100, double beta1 = 0.9,
    double beta2 = 0.999, double eps = 1e-8) {
    std::vector<double> m(params.size(), 0.0), v(params.size(), 0.0),
        vMax(params.size(), 0.0);
    for (int t = 1; t <= steps; t++) {
        auto grads = gradFn(params);
        for (size_t i = 0; i < params.size(); i++) {
            m[i] = beta1 * m[i] + (1 - beta1) * grads[i];
            v[i] = beta2 * v[i] + (1 - beta2) * grads[i] * grads[i];
            vMax[i] = std::max(vMax[i], v[i]);  // 過去最大を保持する
            double mHat = m[i] / (1 - std::pow(beta1, t));
            double denom = std::sqrt(vMax[i] / (1 - std::pow(beta2, t))) + eps;
            params[i] -= lr * mHat / denom;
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
    let mut v_max = vec![0.0f64; params.len()];
    for t in 1..=steps {
        let grads = grad_fn(&params);
        for i in 0..params.len() {
            m[i] = beta1 * m[i] + (1.0 - beta1) * grads[i];
            v[i] = beta2 * v[i] + (1.0 - beta2) * grads[i] * grads[i];
            v_max[i] = v_max[i].max(v[i]); // 過去最大を保持する
            let m_hat = m[i] / (1.0 - beta1.powi(t));
            let denom = (v_max[i] / (1.0 - beta2.powi(t))).sqrt() + eps;
            params[i] -= lr * m_hat / denom;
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
    var vMax = new double[paramsArr.Length];
    for (int t = 1; t <= steps; t++)
    {
        var grads = gradFn(paramsArr);
        for (int i = 0; i < paramsArr.Length; i++)
        {
            m[i] = beta1 * m[i] + (1 - beta1) * grads[i];
            v[i] = beta2 * v[i] + (1 - beta2) * grads[i] * grads[i];
            vMax[i] = Math.Max(vMax[i], v[i]); // 過去最大を保持する
            double mHat = m[i] / (1 - Math.Pow(beta1, t));
            double denom = Math.Sqrt(vMax[i] / (1 - Math.Pow(beta2, t))) + eps;
            paramsArr[i] -= lr * mHat / denom;
        }
    }
    return paramsArr;
}
```

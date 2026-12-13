---
name: AdamWオプティマイザ
category: 機械学習
subcategory: 最適化基礎
complexity: O(1)(1パラメータあたりの更新)、状態メモリはパラメータ数の2倍
summary: 重み減衰を勾配へのL2正則化として混ぜるのではなく、Adamの適応的スケーリングとは切り離して直接引くことで、減衰が勾配スケールに引きずられないようにした最適化アルゴリズム。
---

## 概要

通常のSGDでは、損失にL2正則化 (λ/2)|θ|² を足すことと、更新のたびに θ を (1−αλ) 倍に縮める重み減衰は同じことになる。ところが[Adam](/algorithms/adam-optimizer)では勾配がパラメータごとの適応的スケーリングで割られるため、正則化項から来た勾配 λθ も一緒に割られてしまい、勾配の大きいパラメータほど減衰が弱まるという意図しない相互作用が起きる。AdamWはこの問題を避けるため、重み減衰を勾配から切り離し、Adamの更新とは別に θ ← θ − αλθ と直接引く。減衰が適応的スケーリングで割られなくなり(ただし減衰量 αλθ 自体は学習率 α に比例する)、Transformerをはじめ多くの深層学習で標準的な選択肢になっている。

## 仕組み

1. m、v を0で初期化し、各ステップで勾配 g(正則化項は含めない)を計算する
2. Adamと同じく m、v を指数移動平均で更新し、バイアス補正した m̂、v̂ を作る
3. 適応的更新 −α・m̂ / (√v̂ + ε) を計算する
4. 重み減衰 −αλθ を別に計算し、両方を θ から引く。減衰は √v̂ で割られない
5. λ=0 にすれば通常のAdamに戻る。λ は適応的スケーリングとは独立に調整できるが、実際の減衰量は αλθ なので学習率スケジュールには連動する

## 特性・トレードオフ

- **減衰の分離**: パラメータごとの勾配スケールに減衰が引きずられなくなり、λ の意味がSGDの重み減衰に近くなる
- **汎化への効果**: 適切な λ を選べば、AdamにL2正則化を混ぜた場合より汎化性能が改善することが報告されている。ただし最適な λ は課題ごとに探す必要がある
- **使いどころ**: Transformerや大規模モデルの学習全般。減衰をかけたくないパラメータ(バイアスや正規化層のスケールなど)は対象から外すのが一般的である

## 使うときの注意

- ライブラリによっては weight_decay の掛け方(αλθ か λθ か)が異なるため、移行時は定義を確認すること
- 全パラメータ一律に減衰をかけると、バイアス項など縮めたくない成分まで縮んでしまう

## 実装例

```python
import math

def optimize(initial, grad_fn, lr=0.001, steps=100, weight_decay=0.01,
             beta1=0.9, beta2=0.999, eps=1e-8):
    params = list(initial)
    m = [0.0] * len(params)
    v = [0.0] * len(params)
    for t in range(1, steps + 1):
        grads = grad_fn(params)  # 正則化項は勾配に含めない
        for i in range(len(params)):
            m[i] = beta1 * m[i] + (1 - beta1) * grads[i]
            v[i] = beta2 * v[i] + (1 - beta2) * grads[i] ** 2
            m_hat = m[i] / (1 - beta1 ** t)
            v_hat = v[i] / (1 - beta2 ** t)
            # 減衰は適応的スケーリングで割らずに直接引く
            params[i] -= lr * weight_decay * params[i]
            params[i] -= lr * m_hat / (math.sqrt(v_hat) + eps)
    return params
```

```typescript
function optimize(
  initial: number[], gradFn: (p: number[]) => number[],
  lr = 0.001, steps = 100, weightDecay = 0.01,
  beta1 = 0.9, beta2 = 0.999, eps = 1e-8,
): number[] {
  const params = [...initial];
  const m = new Array(params.length).fill(0);
  const v = new Array(params.length).fill(0);
  for (let t = 1; t <= steps; t++) {
    const grads = gradFn(params); // 正則化項は勾配に含めない
    for (let i = 0; i < params.length; i++) {
      m[i] = beta1 * m[i] + (1 - beta1) * grads[i];
      v[i] = beta2 * v[i] + (1 - beta2) * grads[i] ** 2;
      const mHat = m[i] / (1 - beta1 ** t);
      const vHat = v[i] / (1 - beta2 ** t);
      // 減衰は適応的スケーリングで割らずに直接引く
      params[i] -= lr * weightDecay * params[i];
      params[i] -= (lr * mHat) / (Math.sqrt(vHat) + eps);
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
    double lr = 0.001, int steps = 100, double weightDecay = 0.01,
    double beta1 = 0.9, double beta2 = 0.999, double eps = 1e-8) {
    std::vector<double> m(params.size(), 0.0), v(params.size(), 0.0);
    for (int t = 1; t <= steps; t++) {
        auto grads = gradFn(params);  // 正則化項は勾配に含めない
        for (size_t i = 0; i < params.size(); i++) {
            m[i] = beta1 * m[i] + (1 - beta1) * grads[i];
            v[i] = beta2 * v[i] + (1 - beta2) * grads[i] * grads[i];
            double mHat = m[i] / (1 - std::pow(beta1, t));
            double vHat = v[i] / (1 - std::pow(beta2, t));
            // 減衰は適応的スケーリングで割らずに直接引く
            params[i] -= lr * weightDecay * params[i];
            params[i] -= lr * mHat / (std::sqrt(vHat) + eps);
        }
    }
    return params;
}
```

```rust
fn optimize(
    initial: Vec<f64>, grad_fn: impl Fn(&[f64]) -> Vec<f64>,
    lr: f64, steps: i32, weight_decay: f64, beta1: f64, beta2: f64, eps: f64,
) -> Vec<f64> {
    let mut params = initial;
    let mut m = vec![0.0; params.len()];
    let mut v = vec![0.0; params.len()];
    for t in 1..=steps {
        let grads = grad_fn(&params); // 正則化項は勾配に含めない
        for i in 0..params.len() {
            m[i] = beta1 * m[i] + (1.0 - beta1) * grads[i];
            v[i] = beta2 * v[i] + (1.0 - beta2) * grads[i] * grads[i];
            let m_hat = m[i] / (1.0 - beta1.powi(t));
            let v_hat = v[i] / (1.0 - beta2.powi(t));
            // 減衰は適応的スケーリングで割らずに直接引く
            params[i] -= lr * weight_decay * params[i];
            params[i] -= lr * m_hat / (v_hat.sqrt() + eps);
        }
    }
    params
}
```

```csharp
static double[] Optimize(
    double[] initial, Func<double[], double[]> gradFn,
    double lr = 0.001, int steps = 100, double weightDecay = 0.01,
    double beta1 = 0.9, double beta2 = 0.999, double eps = 1e-8)
{
    var paramsArr = (double[])initial.Clone();
    var m = new double[paramsArr.Length];
    var v = new double[paramsArr.Length];
    for (int t = 1; t <= steps; t++)
    {
        var grads = gradFn(paramsArr); // 正則化項は勾配に含めない
        for (int i = 0; i < paramsArr.Length; i++)
        {
            m[i] = beta1 * m[i] + (1 - beta1) * grads[i];
            v[i] = beta2 * v[i] + (1 - beta2) * grads[i] * grads[i];
            double mHat = m[i] / (1 - Math.Pow(beta1, t));
            double vHat = v[i] / (1 - Math.Pow(beta2, t));
            // 減衰は適応的スケーリングで割らずに直接引く
            paramsArr[i] -= lr * weightDecay * paramsArr[i];
            paramsArr[i] -= lr * mHat / (Math.Sqrt(vHat) + eps);
        }
    }
    return paramsArr;
}
```

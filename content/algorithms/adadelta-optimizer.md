---
name: AdaDeltaオプティマイザ
category: 機械学習
subcategory: 最適化基礎
complexity: O(1)(1パラメータあたりの更新)、状態メモリはパラメータ数の2倍
summary: 勾配の二乗と更新量の二乗の指数移動平均の比から歩幅を決めることで、学習率を指定しなくてもパラメータの単位に合った更新量が自動的に決まる最適化アルゴリズム。
---

## 概要

[AdaGrad](/algorithms/adagrad-optimizer)は勾配の二乗を累積し続けるため、学習が進むほど歩幅が単調に小さくなり、途中で止まってしまう問題があった。AdaDeltaは累積を指数移動平均に置き換えて古い勾配を忘れるようにし、さらに「更新量 Δθ はパラメータ θ と同じ単位を持つべきだ」という観点から、過去の更新量のRMSと勾配のRMSの比を歩幅のスケールに使う。これにより大域的な学習率を指定する必要がなくなり、初期値のスケールにも比較的鈍感になる。

## 仕組み

1. 勾配の二乗の指数移動平均 E[g²] と、更新量の二乗の指数移動平均 E[Δθ²] を0で初期化する
2. 各ステップで勾配 g を計算し、E[g²] ← ρ・E[g²] + (1−ρ)・g² と更新する(ρ は典型的に0.95)
3. 更新量 Δθ = −(√(E[Δθ²] + ε) / √(E[g²] + ε))・g を計算する。分子は「これまでの更新の大きさ」、分母は「勾配の大きさ」である
4. E[Δθ²] ← ρ・E[Δθ²] + (1−ρ)・Δθ² と更新し、θ ← θ + Δθ とする
5. 学習率に相当する定数は無く、ε が初期の歩幅の下限を決める

## 特性・トレードオフ

- **学習率が要らない**: 歩幅のスケールが過去の更新から自動的に決まるため、初期の調整の手間が少ない
- **立ち上がりの遅さ**: E[Δθ²] が0から育つまでは歩幅が小さく、ε が小さいと初期の進みが非常に遅くなることがある
- **使いどころ**: 学習率の当たりが付けにくい問題の初期実験など。現在はAdam系が主流で、AdaDeltaが第一候補になる場面は限られる

## 使うときの注意

- ε の既定値は実装により 1e-6 程度だが、勾配のスケールによっては初期の歩幅が小さすぎて進まないことがある
- ρ を大きくすると平均の窓が長くなり、勾配スケールの変化への追従が遅くなる

## 実装例

```python
import math

def optimize(initial, grad_fn, steps=100, rho=0.95, eps=1e-6):
    params = list(initial)
    eg = [0.0] * len(params)    # 勾配の二乗の指数移動平均
    edx = [0.0] * len(params)   # 更新量の二乗の指数移動平均
    for _ in range(steps):
        grads = grad_fn(params)
        for i in range(len(params)):
            eg[i] = rho * eg[i] + (1 - rho) * grads[i] ** 2
            # 学習率は無く、RMSの比が歩幅のスケールを決める
            dx = -math.sqrt(edx[i] + eps) / math.sqrt(eg[i] + eps) * grads[i]
            edx[i] = rho * edx[i] + (1 - rho) * dx ** 2
            params[i] += dx
    return params
```

```typescript
function optimize(
  initial: number[], gradFn: (p: number[]) => number[],
  steps = 100, rho = 0.95, eps = 1e-6,
): number[] {
  const params = [...initial];
  const eg = new Array(params.length).fill(0); // 勾配の二乗の指数移動平均
  const edx = new Array(params.length).fill(0); // 更新量の二乗の指数移動平均
  for (let t = 0; t < steps; t++) {
    const grads = gradFn(params);
    for (let i = 0; i < params.length; i++) {
      eg[i] = rho * eg[i] + (1 - rho) * grads[i] ** 2;
      // 学習率は無く、RMSの比が歩幅のスケールを決める
      const dx = (-Math.sqrt(edx[i] + eps) / Math.sqrt(eg[i] + eps)) * grads[i];
      edx[i] = rho * edx[i] + (1 - rho) * dx ** 2;
      params[i] += dx;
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
    int steps = 100, double rho = 0.95, double eps = 1e-6) {
    std::vector<double> eg(params.size(), 0.0), edx(params.size(), 0.0);
    for (int t = 0; t < steps; t++) {
        auto grads = gradFn(params);
        for (size_t i = 0; i < params.size(); i++) {
            eg[i] = rho * eg[i] + (1 - rho) * grads[i] * grads[i];
            // 学習率は無く、RMSの比が歩幅のスケールを決める
            double dx = -std::sqrt(edx[i] + eps) / std::sqrt(eg[i] + eps) * grads[i];
            edx[i] = rho * edx[i] + (1 - rho) * dx * dx;
            params[i] += dx;
        }
    }
    return params;
}
```

```rust
fn optimize(
    initial: Vec<f64>, grad_fn: impl Fn(&[f64]) -> Vec<f64>,
    steps: i32, rho: f64, eps: f64,
) -> Vec<f64> {
    let mut params = initial;
    let mut eg = vec![0.0; params.len()]; // 勾配の二乗の指数移動平均
    let mut edx = vec![0.0; params.len()]; // 更新量の二乗の指数移動平均
    for _ in 0..steps {
        let grads = grad_fn(&params);
        for i in 0..params.len() {
            eg[i] = rho * eg[i] + (1.0 - rho) * grads[i] * grads[i];
            // 学習率は無く、RMSの比が歩幅のスケールを決める
            let dx = -(edx[i] + eps).sqrt() / (eg[i] + eps).sqrt() * grads[i];
            edx[i] = rho * edx[i] + (1.0 - rho) * dx * dx;
            params[i] += dx;
        }
    }
    params
}
```

```csharp
static double[] Optimize(
    double[] initial, Func<double[], double[]> gradFn,
    int steps = 100, double rho = 0.95, double eps = 1e-6)
{
    var paramsArr = (double[])initial.Clone();
    var eg = new double[paramsArr.Length]; // 勾配の二乗の指数移動平均
    var edx = new double[paramsArr.Length]; // 更新量の二乗の指数移動平均
    for (int t = 0; t < steps; t++)
    {
        var grads = gradFn(paramsArr);
        for (int i = 0; i < paramsArr.Length; i++)
        {
            eg[i] = rho * eg[i] + (1 - rho) * grads[i] * grads[i];
            // 学習率は無く、RMSの比が歩幅のスケールを決める
            double dx = -Math.Sqrt(edx[i] + eps) / Math.Sqrt(eg[i] + eps) * grads[i];
            edx[i] = rho * edx[i] + (1 - rho) * dx * dx;
            paramsArr[i] += dx;
        }
    }
    return paramsArr;
}
```

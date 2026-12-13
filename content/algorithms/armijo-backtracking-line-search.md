---
name: Armijo条件のバックトラッキング直線探索
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: 試行ごとに目的関数評価1回(通常は数回で受理)
summary: 降下方向に沿って歩幅を大きい方から半分ずつ縮め、目的関数が勾配から予測される減少の一定割合以上下がるという十分減少条件を満たした最初の歩幅を採用する、安価な直線探索。
---

## 概要

勾配降下や準ニュートン法では、方向が決まっても歩幅をどう選ぶかが収束を左右する。直線上の最小点を正確に探すのは高くつく一方、歩幅が大きすぎると目的関数が増えて発散し、小さすぎると進みが遅い。Armijo条件は「予測される減少 −α・gᵀd の割合 c(典型的に 1e-4)以上は実際に下がってほしい」という十分減少の基準で、バックトラッキングは歩幅を α=1 から半分ずつ縮めて、この条件を満たす最初の歩幅を採用する。最小化まで解かずに済むため、目的関数評価の回数が少なくて済むのが利点である。

## 仕組み

1. 現在の点 x、降下方向 d(gᵀd < 0)、初期歩幅 α(準ニュートン法では1が自然)を用意する
2. φ(α) = f(x + αd) と上限 φ(0) + cα・gᵀd を比べる。φ(α) が上限以下なら十分減少条件を満たす
3. 満たさなければ α ← ρα(ρ は典型的に0.5)と縮めて再試行する
4. 条件を満たした α を採用し、x ← x + αd と更新する
5. c は小さく取るため、条件は「少しでも予測に比例して下がればよい」という緩い基準になる

## 特性・トレードオフ

- **安さ**: 目的関数評価だけで済み、勾配の再評価が要らない。試行は通常数回で終わる
- **歩幅の質**: 最小点まで解かないため、曲率条件(Wolfe条件など)を課す直線探索より歩幅の質は落ちる場合がある。特に準ニュートン法では曲率条件が履歴の質に効く
- **使いどころ**: 勾配降下、L-BFGSなどの歩幅決定の標準的な部品。初期歩幅の選び方が試行回数を左右する

## 使うときの注意

- 方向 d が降下方向でない(gᵀd ≥ 0)場合、条件は原理的に満たされず、歩幅が際限なく縮む。方向の検査と組み合わせること
- c を大きくしすぎると条件が厳しくなり、歩幅が不必要に小さくなる
- 実装例は α が下限を割ったら条件を満たさないまま打ち切ってその α を返すため、呼び出し側で受理可否を確認すること

## 実装例

```python
def backtracking(x, direction, objective, grad, alpha0=1.0, c=1e-4, rho=0.5):
    # 十分減少条件 f(x + alpha d) <= f(x) + c alpha g^T d を満たす歩幅を探す
    f0 = objective(x)
    slope = sum(g * d for g, d in zip(grad, direction))
    if slope >= 0:
        raise ValueError("降下方向ではありません")
    alpha = alpha0
    while objective([xi + alpha * d for xi, d in zip(x, direction)]) > f0 + c * alpha * slope:
        alpha *= rho
        if alpha < 1e-14:
            break
    return alpha
```

```typescript
function backtracking(
  x: number[], direction: number[],
  objective: (x: number[]) => number, grad: number[],
  alpha0 = 1.0, c = 1e-4, rho = 0.5,
): number {
  // 十分減少条件 f(x + alpha d) <= f(x) + c alpha g^T d を満たす歩幅を探す
  const f0 = objective(x);
  const slope = grad.reduce((s, g, i) => s + g * direction[i], 0);
  if (slope >= 0) throw new Error("降下方向ではありません");
  let alpha = alpha0;
  while (
    objective(x.map((xi, i) => xi + alpha * direction[i])) > f0 + c * alpha * slope
  ) {
    alpha *= rho;
    if (alpha < 1e-14) break;
  }
  return alpha;
}
```

```cpp
#include <functional>
#include <numeric>
#include <stdexcept>
#include <vector>

double backtracking(
    const std::vector<double>& x, const std::vector<double>& direction,
    std::function<double(const std::vector<double>&)> objective,
    const std::vector<double>& grad,
    double alpha0 = 1.0, double c = 1e-4, double rho = 0.5) {
    // 十分減少条件 f(x + alpha d) <= f(x) + c alpha g^T d を満たす歩幅を探す
    double f0 = objective(x);
    double slope = std::inner_product(grad.begin(), grad.end(), direction.begin(), 0.0);
    if (slope >= 0) throw std::invalid_argument("降下方向ではありません");
    double alpha = alpha0;
    auto trialValue = [&]() {
        std::vector<double> t = x;
        for (size_t i = 0; i < t.size(); i++) t[i] += alpha * direction[i];
        return objective(t);
    };
    while (trialValue() > f0 + c * alpha * slope) {
        alpha *= rho;
        if (alpha < 1e-14) break;
    }
    return alpha;
}
```

```rust
fn backtracking(
    x: &[f64], direction: &[f64],
    objective: impl Fn(&[f64]) -> f64, grad: &[f64],
    alpha0: f64, c: f64, rho: f64,
) -> f64 {
    // 十分減少条件 f(x + alpha d) <= f(x) + c alpha g^T d を満たす歩幅を探す
    let f0 = objective(x);
    let slope: f64 = grad.iter().zip(direction).map(|(g, d)| g * d).sum();
    assert!(slope < 0.0, "降下方向ではありません");
    let mut alpha = alpha0;
    while objective(&x.iter().zip(direction)
        .map(|(xi, d)| xi + alpha * d).collect::<Vec<_>>())
        > f0 + c * alpha * slope
    {
        alpha *= rho;
        if alpha < 1e-14 { break; }
    }
    alpha
}
```

```csharp
static double Backtracking(
    double[] x, double[] direction,
    Func<double[], double> objective, double[] grad,
    double alpha0 = 1.0, double c = 1e-4, double rho = 0.5)
{
    // 十分減少条件 f(x + alpha d) <= f(x) + c alpha g^T d を満たす歩幅を探す
    double f0 = objective(x);
    double slope = grad.Zip(direction, (g, d) => g * d).Sum();
    if (slope >= 0) throw new ArgumentException("降下方向ではありません");
    double alpha = alpha0;
    while (objective(x.Zip(direction, (xi, d) => xi + alpha * d).ToArray())
           > f0 + c * alpha * slope)
    {
        alpha *= rho;
        if (alpha < 1e-14) break;
    }
    return alpha;
}
```

---
name: Barzilai-Borwein法(BB法)
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: 1反復 O(n)(勾配評価が支配的)、メモリ O(n)
summary: 直前の移動sと勾配の変化yから、ヘッセ行列をスカラー倍の単位行列(1/α)Iとみなす割線条件で歩幅α=sᵀs/sᵀyを決め、行列を持たずに勾配降下の歩幅を自動調整する最適化手法。
---

## 概要

勾配降下は歩幅の選び方で性能が大きく変わり、細長い谷では小さい歩幅では遅く、大きい歩幅では振動する。準ニュートン法は曲率を使って方向を直すが、行列の保持が重い。Barzilai-Borwein法はその中間で、ヘッセ行列の近似を (1/α)I(スカラー倍の単位行列)に制限し、直前の移動 s と勾配の変化 y に対する割線条件 (1/α)s ≈ y を最小二乗の意味で満たす α = sᵀs / sᵀy を歩幅に使う(もう一つの形 sᵀy/yᵀy は αy ≈ s の最小二乗解である)。方向は最急降下のまま歩幅だけが曲率を反映するため、1反復は勾配降下とほぼ同じ安さで、しばしばはるかに速く収束する。

## 仕組み

1. 初期歩幅 α₀(例えば小さい固定値や直線探索で決める)と初期点 x を用意する
2. x ← x − α・g と進み、新しい勾配を求める
3. 移動 s = x_new − x_old、勾配の変化 y = g_new − g_old を作る
4. 次の歩幅を α ← sᵀs / sᵀy と更新する(もう一つの形 α ← sᵀy / yᵀy も使われる)
5. sᵀy が正でない場合は歩幅を据え置くか、上下限で切り取るなどの安全策を入れる

## 特性・トレードオフ

- **安さと速さ**: 行列も直線探索も無しで歩幅が適応する。二次関数では固有値の逆数を交互に取るような動きで速く進む
- **非単調性**: 目的関数が一時的に増えることがある。単調性を要求する用途では、非単調直線探索と組み合わせるのが一般的である
- **使いどころ**: 画像処理の逆問題や大規模な滑らかな最適化など、勾配は安いが行列は持てない問題

## 使うときの注意

- 歩幅が極端な値にならないよう、α に下限・上限を設けるのが実務的である
- 確率的勾配では s と y のノイズで歩幅が不安定になるため、決定的な勾配と組み合わせるのが基本である

## 実装例

```python
def optimize(initial, grad_fn, alpha0=0.01, steps=100):
    x = list(initial)
    g = grad_fn(x)
    alpha = alpha0
    for _ in range(steps):
        new_x = [xi - alpha * gi for xi, gi in zip(x, g)]
        new_g = grad_fn(new_x)
        s = [nx - xi for nx, xi in zip(new_x, x)]       # 移動
        y = [ng - gi for ng, gi in zip(new_g, g)]       # 勾配の変化
        sy = sum(si * yi for si, yi in zip(s, y))
        if sy > 1e-14:
            # 割線条件 s / alpha ~= y から歩幅を決める
            alpha = sum(si * si for si in s) / sy
            alpha = min(max(alpha, 1e-8), 1e8)
        x, g = new_x, new_g
    return x
```

```typescript
function optimize(
  initial: number[], gradFn: (x: number[]) => number[],
  alpha0 = 0.01, steps = 100,
): number[] {
  let x = [...initial];
  let g = gradFn(x);
  let alpha = alpha0;
  for (let it = 0; it < steps; it++) {
    const newX = x.map((xi, i) => xi - alpha * g[i]);
    const newG = gradFn(newX);
    const s = newX.map((nx, i) => nx - x[i]); // 移動
    const y = newG.map((ng, i) => ng - g[i]); // 勾配の変化
    const sy = s.reduce((sum, si, i) => sum + si * y[i], 0);
    if (sy > 1e-14) {
      // 割線条件 alpha * y ~= s から歩幅を決める
      alpha = s.reduce((sum, si) => sum + si * si, 0) / sy;
      alpha = Math.min(Math.max(alpha, 1e-8), 1e8);
    }
    x = newX; g = newG;
  }
  return x;
}
```

```cpp
#include <algorithm>
#include <functional>
#include <numeric>
#include <vector>

std::vector<double> optimize(
    std::vector<double> x,
    std::function<std::vector<double>(const std::vector<double>&)> gradFn,
    double alpha0 = 0.01, int steps = 100) {
    std::vector<double> g = gradFn(x);
    double alpha = alpha0;
    for (int it = 0; it < steps; it++) {
        std::vector<double> newX = x;
        for (size_t i = 0; i < x.size(); i++) newX[i] -= alpha * g[i];
        std::vector<double> newG = gradFn(newX);
        std::vector<double> s = newX, y = newG;
        for (size_t i = 0; i < x.size(); i++) { s[i] -= x[i]; y[i] -= g[i]; }
        double sy = std::inner_product(s.begin(), s.end(), y.begin(), 0.0);
        if (sy > 1e-14) {
            // 割線条件 alpha * y ~= s から歩幅を決める
            double ss = std::inner_product(s.begin(), s.end(), s.begin(), 0.0);
            alpha = std::min(std::max(ss / sy, 1e-8), 1e8);
        }
        x = newX; g = newG;
    }
    return x;
}
```

```rust
fn optimize(
    initial: Vec<f64>, grad_fn: impl Fn(&[f64]) -> Vec<f64>,
    alpha0: f64, steps: i32,
) -> Vec<f64> {
    let mut x = initial;
    let mut g = grad_fn(&x);
    let mut alpha = alpha0;
    for _ in 0..steps {
        let new_x: Vec<f64> = x.iter().zip(&g).map(|(xi, gi)| xi - alpha * gi).collect();
        let new_g = grad_fn(&new_x);
        let s: Vec<f64> = new_x.iter().zip(&x).map(|(nx, xi)| nx - xi).collect(); // 移動
        let y: Vec<f64> = new_g.iter().zip(&g).map(|(ng, gi)| ng - gi).collect(); // 勾配の変化
        let sy: f64 = s.iter().zip(&y).map(|(si, yi)| si * yi).sum();
        if sy > 1e-14 {
            // 割線条件 alpha * y ~= s から歩幅を決める
            let ss: f64 = s.iter().map(|si| si * si).sum();
            alpha = (ss / sy).clamp(1e-8, 1e8);
        }
        x = new_x; g = new_g;
    }
    x
}
```

```csharp
static double[] Optimize(
    double[] initial, Func<double[], double[]> gradFn,
    double alpha0 = 0.01, int steps = 100)
{
    var x = (double[])initial.Clone();
    var g = gradFn(x);
    double alpha = alpha0;
    for (int it = 0; it < steps; it++)
    {
        var newX = x.Select((xi, i) => xi - alpha * g[i]).ToArray();
        var newG = gradFn(newX);
        var s = newX.Zip(x, (nx, xi) => nx - xi).ToArray(); // 移動
        var y = newG.Zip(g, (ng, gi) => ng - gi).ToArray(); // 勾配の変化
        double sy = s.Zip(y, (si, yi) => si * yi).Sum();
        if (sy > 1e-14)
        {
            // 割線条件 alpha * y ~= s から歩幅を決める
            alpha = s.Sum(si => si * si) / sy;
            alpha = Math.Min(Math.Max(alpha, 1e-8), 1e8);
        }
        x = newX; g = newG;
    }
    return x;
}
```

---
name: 鏡像降下法
category: 機械学習
subcategory: 最適化基礎
complexity: 1反復 O(n)(勾配評価が支配的)、メモリ O(n)
summary: 制約集合の形に合ったポテンシャル関数(鏡像)を使って勾配ステップを双対空間で行い、ユークリッド射影の代わりに鏡像の写像で制約内へ戻すことで、単体などの制約上で自然に動ける最適化手法。
---

## 概要

[勾配降下法](/algorithms/gradient-descent)はユークリッド距離を前提にしており、確率単体(成分が非負で和が1)のような制約では、ステップのたびに射影で戻す必要があり、距離の測り方が制約の形と合っていない。鏡像降下法は凸なポテンシャル関数 φ を選び、勾配ステップを φ の勾配で写した双対空間で行ってから逆写像で戻す。φ に負エントロピーを選ぶと単体上の更新は x_i ∝ x_i・exp(−η・g_i) という乗算型になり、成分が負になったり和がずれたりしない。乗算重み更新法はこの特別な場合とみなせる。

## 仕組み

1. 制約集合に合った強凸ポテンシャル φ を選ぶ(単体なら負エントロピー φ(x) = Σ x_i log x_i、ユークリッド空間なら φ(x) = ½‖x‖² で通常の勾配降下に戻る)
2. 双対変数へ写す: y = ∇φ(x)
3. 双対空間で勾配ステップ: y ← y − η・g(g は目的関数の勾配)
4. 逆写像で戻す: x ← ∇φ*(y)。単体+エントロピーでは x_i ∝ x_i・exp(−η・g_i) と正規化になる
5. φ の形により、成分のスケールや制約の幾何に合った歩き方になる

## 特性・トレードオフ

- **制約との相性**: 単体、行列のスペクトル制約など、ユークリッド射影が高くつく・合わない制約で効く
- **理論的な見通し**: オンライン学習の後悔解析や、乗算重み・指数勾配といった手法の統一的な理解を与える
- **使いどころ**: 確率分布の最適化、ポートフォリオ選択、ゲーム理論、強化学習の方策更新の幾何の理解など

## 使うときの注意

- φ の選択を誤ると通常の勾配降下より悪くなる。制約と勾配のスケールに合ったものを選ぶ必要がある
- エントロピー型では成分が0ちょうどになると乗算更新では二度と戻らないため、初期点を内部に取るなどの配慮が要る

## 実装例

```python
import math

def mirror_descent_simplex(c, eta=0.7, steps=100):
    # 単体 {x >= 0, sum x = 1} 上で c・x を最小化する
    # 負エントロピーを鏡像に使うと指数勾配 x_i ∝ x_i exp(-eta c_i) になる
    n = len(c)
    x = [1.0 / n] * n
    for _ in range(steps):
        scaled = [xi * math.exp(-eta * ci) for xi, ci in zip(x, c)]
        total = sum(scaled)
        x = [v / total for v in scaled]  # 和は常に1、成分は常に正
    return x
```

```typescript
function mirrorDescentSimplex(c: number[], eta = 0.7, steps = 100): number[] {
  // 単体 {x >= 0, sum x = 1} 上で c・x を最小化する
  // 負エントロピーを鏡像に使うと指数勾配 x_i ∝ x_i exp(-eta c_i) になる
  const n = c.length;
  let x = new Array(n).fill(1 / n);
  for (let t = 0; t < steps; t++) {
    const scaled = x.map((xi, i) => xi * Math.exp(-eta * c[i]));
    const total = scaled.reduce((s, v) => s + v, 0);
    x = scaled.map((v) => v / total); // 和は常に1、成分は常に正
  }
  return x;
}
```

```cpp
#include <cmath>
#include <numeric>
#include <vector>

std::vector<double> mirrorDescentSimplex(
    const std::vector<double>& c, double eta = 0.7, int steps = 100) {
    // 単体 {x >= 0, sum x = 1} 上で c・x を最小化する
    // 負エントロピーを鏡像に使うと指数勾配 x_i ∝ x_i exp(-eta c_i) になる
    int n = (int)c.size();
    std::vector<double> x(n, 1.0 / n);
    for (int t = 0; t < steps; t++) {
        std::vector<double> scaled(n);
        for (int i = 0; i < n; i++) scaled[i] = x[i] * std::exp(-eta * c[i]);
        double total = std::accumulate(scaled.begin(), scaled.end(), 0.0);
        for (int i = 0; i < n; i++) x[i] = scaled[i] / total;
    }
    return x;
}
```

```rust
fn mirror_descent_simplex(c: &[f64], eta: f64, steps: i32) -> Vec<f64> {
    // 単体 {x >= 0, sum x = 1} 上で c・x を最小化する
    // 負エントロピーを鏡像に使うと指数勾配 x_i ∝ x_i exp(-eta c_i) になる
    let n = c.len();
    let mut x = vec![1.0 / n as f64; n];
    for _ in 0..steps {
        let scaled: Vec<f64> = x.iter().zip(c)
            .map(|(xi, ci)| xi * (-eta * ci).exp()).collect();
        let total: f64 = scaled.iter().sum();
        x = scaled.iter().map(|v| v / total).collect(); // 和は常に1、成分は常に正
    }
    x
}
```

```csharp
static double[] MirrorDescentSimplex(double[] c, double eta = 0.7, int steps = 100)
{
    // 単体 {x >= 0, sum x = 1} 上で c・x を最小化する
    // 負エントロピーを鏡像に使うと指数勾配 x_i ∝ x_i exp(-eta c_i) になる
    int n = c.Length;
    var x = Enumerable.Repeat(1.0 / n, n).ToArray();
    for (int t = 0; t < steps; t++)
    {
        var scaled = x.Zip(c, (xi, ci) => xi * Math.Exp(-eta * ci)).ToArray();
        double total = scaled.Sum();
        x = scaled.Select(v => v / total).ToArray(); // 和は常に1、成分は常に正
    }
    return x;
}
```

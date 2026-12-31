---
name: 拡張ラグランジュ法
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: O(回数 × 1 回の計算)
summary: 守るべき条件の「破り具合」に罰と値段の両方を付け、値段を少しずつ直して、条件をぴったり守る最小の点を見つける。
---

## 概要

罰だけで条件を守らせるには、罰をとても大きくしなければならず、計算が不安定になる。1969 年、ヘステネスとパウエルは、罰に加えて「値段」を覚え、破った分だけ値段を上げればよいことを別々に見つけた。罰は中くらいのままで、正確な答えに近づく。

## 仕組み

1. いまの値段と罰を付けた関数を、小さくする
2. 条件をどれだけ破ったかを見る
3. 値段 = 値段 + 罰の強さ × 破った分
4. 破りがなくなるまでくり返す

## 特性・トレードオフ

- **長所**: 罰を無限に大きくしなくてよい
- **仲間**: 変数を 2 組に分けて交互に解くと ADMM になる

## 実装例

`augmented(1,4)` の結果は `[0.8,1.2]`(図と同じ入力)。

```python
def augmented(c: float, rho: float) -> list[float]:
    # 3(x − 1)² + (y − 1.8)² を、x + y = 2 の上で小さくする
    x = 0.0
    y = 0.0
    price = 0.0
    for t in range(1, 9):
        for k in range(60):
            miss = x + y - 2
            gx = 6 * (x - 1) + price + rho * miss
            gy = 2 * (y - 1.8) + price + rho * miss
            x -= 0.05 * c * gx
            y -= 0.05 * c * gy
        miss = x + y - 2
        price += rho * miss
    return [x, y]
```

```typescript
function augmented(c: number, rho: number): number[] {
  // 3(x − 1)² + (y − 1.8)² を、x + y = 2 の上で小さくする
  let x = 0.0;
  let y = 0.0;
  let price = 0.0;
  for (let t = 1; t <= 8; t++) {
    for (let k = 0; k < 60; k++) {
      const miss = x + y - 2;
      const gx = 6 * (x - 1) + price + rho * miss;
      const gy = 2 * (y - 1.8) + price + rho * miss;
      x -= 0.05 * c * gx;
      y -= 0.05 * c * gy;
    }
    const miss = x + y - 2;
    price += rho * miss;
  }
  return [x, y];
}
```

```cpp
#include <vector>

std::vector<double> augmented(double c, double rho) {
    // 3(x − 1)² + (y − 1.8)² を、x + y = 2 の上で小さくする
    double x = 0.0;
    double y = 0.0;
    double price = 0.0;
    for (int t = 1; t <= 8; t++) {
        for (int k = 0; k < 60; k++) {
            double miss = x + y - 2;
            double gx = 6 * (x - 1) + price + rho * miss;
            double gy = 2 * (y - 1.8) + price + rho * miss;
            x -= 0.05 * c * gx;
            y -= 0.05 * c * gy;
        }
        double miss = x + y - 2;
        price += rho * miss;
    }
    return std::vector<double>{x, y};
}
```

```rust
fn augmented(c: f64, rho: f64) -> Vec<f64> {
    // 3(x − 1)² + (y − 1.8)² を、x + y = 2 の上で小さくする
    let mut x: f64 = 0.0;
    let mut y: f64 = 0.0;
    let mut price: f64 = 0.0;
    for t in 1..=8 {
        for k in 0..60 {
            let miss = x + y - 2.0;
            let gx = 6.0 * (x - 1.0) + price + rho * miss;
            let gy = 2.0 * (y - 1.8) + price + rho * miss;
            x -= 0.05 * c * gx;
            y -= 0.05 * c * gy;
        }
        let miss = x + y - 2.0;
        price += rho * miss;
    }
    vec![x, y]
}
```

```csharp
static List<double> Augmented(double c, double rho)
{
    // 3(x − 1)² + (y − 1.8)² を、x + y = 2 の上で小さくする
    double x = 0.0;
    double y = 0.0;
    double price = 0.0;
    for (int t = 1; t <= 8; t++)
    {
        for (int k = 0; k < 60; k++)
        {
            double miss2 = x + y - 2;
            double gx = 6 * (x - 1) + price + rho * miss2;
            double gy = 2 * (y - 1.8) + price + rho * miss2;
            x -= 0.05 * c * gx;
            y -= 0.05 * c * gy;
        }
        double miss = x + y - 2;
        price += rho * miss;
    }
    return new List<double> { x, y };
}
```

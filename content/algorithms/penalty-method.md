---
name: ペナルティ法
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: 外側の回数 × 内側の最小化
summary: 守ってほしい条件を「破ると高くつく罰」に変え、罰をだんだん重くする。
---

## 概要

条件つきの最小化は扱いにくいが、条件なしなら方法がたくさんある。条件を破った量の 2 乗に大きな数を掛けて足せば、条件なしの問題になる。初めから罰を大きくすると谷が急になって解きにくいので、少しずつ重くする。

## 仕組み

1. 条件を破った量の 2 乗 × 重さ μ を、目的に足す
2. 条件なしの問題として最小を求める
3. μ を大きくして、前の答えから続ける

## 特性・トレードオフ

- **結果**: 答えは条件の外側から近づく
- **弱点**: μ が大きいほど解きにくい。拡張ラグランジュ法で改善できる

## 実装例

`penalty(3,6)` の結果は `2.9961`(図と同じ入力)。

```python
def penalty(limit: float, rounds: int) -> float:
    # (x − 1)² を、x ≥ limit の条件で最小にする
    mu = 0.5
    x = 0.0
    for k in range(rounds):
        # 罰を足した関数の微分 2(x − 1) − 2μ(limit − x) = 0 を解く
        x = (1 + mu * limit) / (1 + mu)
        mu *= 4
    return x
```

```typescript
function penalty(limit: number, rounds: number): number {
  // (x − 1)² を、x ≥ limit の条件で最小にする
  let mu = 0.5;
  let x = 0.0;
  for (let k = 0; k < rounds; k++) {
    // 罰を足した関数の微分 2(x − 1) − 2μ(limit − x) = 0 を解く
    x = (1 + mu * limit) / (1 + mu);
    mu *= 4;
  }
  return x;
}
```

```cpp
double penalty(double limit, int rounds) {
    // (x − 1)² を、x ≥ limit の条件で最小にする
    double mu = 0.5;
    double x = 0.0;
    for (int k = 0; k < rounds; k++) {
        // 罰を足した関数の微分 2(x − 1) − 2μ(limit − x) = 0 を解く
        x = (1 + mu * limit) / (1 + mu);
        mu *= 4.0;
    }
    return x;
}
```

```rust
fn penalty(limit: f64, rounds: i32) -> f64 {
    // (x − 1)² を、x ≥ limit の条件で最小にする
    let mut mu: f64 = 0.5;
    let mut x: f64 = 0.0;
    for k in 0..rounds {
        // 罰を足した関数の微分 2(x − 1) − 2μ(limit − x) = 0 を解く
        x = (1.0 + mu * limit) / (1.0 + mu);
        mu *= 4.0;
    }
    x
}
```

```csharp
static double Penalty(double limit, int rounds)
{
    // (x − 1)² を、x ≥ limit の条件で最小にする
    double mu = 0.5;
    double x = 0.0;
    for (int k = 0; k < rounds; k++)
    {
        // 罰を足した関数の微分 2(x − 1) − 2μ(limit − x) = 0 を解く
        x = (1 + mu * limit) / (1 + mu);
        mu *= 4.0;
    }
    return x;
}
```

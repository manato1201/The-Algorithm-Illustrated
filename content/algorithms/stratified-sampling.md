---
name: 層化サンプリング(区切って引く)
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: O(引く数)
summary: 範囲を等しく区切り、区切りごとに同じ数だけくじを引くと、かたよりが減って、平均の見積もりが早く正しくなる。
---

## 概要

くじをそのまま引くと、たまたま片側に集まることがある。1934 年、ネイマンは、町の調査などで、人々を年齢や地域の層に分けてから引けば、同じ人数でも見積もりのぶれが小さくなることを示した。絵を描く計算でも、画素を区切って光を引く形で、ざらつきを減らしている。

## 仕組み

1. 範囲を n 個に等しく区切る
2. 区切りごとに 1 つずつ、くじで場所を決める
3. 関数の値を平均する

## 特性・トレードオフ

- **ぶれの減り方**: なめらかな関数なら 1/n → 1/n^1.5 と、ぐっと速い
- **次元が増えると**: 区切りの数が爆発するので、ラテン超方格などを使う

## 実装例

`stratified(16,9)` の結果は `[1.7192,1.8922]`(図と同じ入力)。

```python
import math

def stratified(n: int, seed: int) -> list[float]:
    s = seed
    a = 0.0
    b = 0.0
    for k in range(n):
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        x = (k + s / 2147483647) / n
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        y = s / 2147483647
        a += math.exp(x)
        b += math.exp(y)
    return [a / n, b / n]
```

```typescript
function stratified(n: number, seed: number): number[] {
  let s = seed;
  let a = 0.0;
  let b = 0.0;
  for (let k = 0; k < n; k++) {
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    const x = (k + s / 2147483647) / n;
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    const y = s / 2147483647;
    a += Math.exp(x);
    b += Math.exp(y);
  }
  return [a / n, b / n];
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> stratified(long long n, long long seed) {
    long long s = seed;
    double a = 0.0;
    double b = 0.0;
    for (long long k = 0; k < n; k++) {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double x = (k + s / 2147483647.0) / n;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double y = s / 2147483647.0;
        a += std::exp(x);
        b += std::exp(y);
    }
    return std::vector<double>{a / n, b / n};
}
```

```rust
fn stratified(n: i64, seed: i64) -> Vec<f64> {
    let mut s = seed;
    let mut a: f64 = 0.0;
    let mut b: f64 = 0.0;
    for k in 0..n {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let x = (k as f64 + s as f64 / 2147483647.0) / n as f64;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let y = s as f64 / 2147483647.0;
        a += x.exp();
        b += y.exp();
    }
    vec![a / n as f64, b / n as f64]
}
```

```csharp
static List<double> Stratified(long n, long seed)
{
    long s = seed;
    double a = 0.0;
    double b = 0.0;
    for (long k = 0; k < n; k++)
    {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double x = (k + s / 2147483647.0) / n;
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        double y = s / 2147483647.0;
        a += Math.Exp(x);
        b += Math.Exp(y);
    }
    return new List<double> { a / n, b / n };
}
```

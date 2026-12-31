---
name: 重みの平均化(SWA)
category: 機械学習
subcategory: 最適化基礎
complexity: O(変数の数)
summary: 学習の終わりに通った場所の平均を取り、谷のまん中にある重みを得る。
---

## 概要

くじ引きで選んだデータで学習すると、重みは谷底の周りをぐるぐる動き続け、止まる所は谷の縁になりがちだ。通った場所を平均すれば、まん中に来る。広い谷のまん中は、新しいデータにも強い。2018 年の、追加の計算がほとんどいらない方法。

## 仕組み

1. ふつうに学習し、谷の近くまで来る
2. 学習率を下げきらずに動き続け、通った場所を覚える
3. 覚えた場所の平均を、最後の重みにする

## 特性・トレードオフ

- **計算量**: 平均を 1 つ持つだけ
- **仲間**: 指数移動平均(EMA)で重みをならす方法

## 実装例

`swa(16,4,9)` の結果は `[-0.1492,-0.0009]`(図と同じ入力)。

```python
def swa(steps: int, begin: int, seed: int) -> list[float]:
    x = 5.0
    y = 4.0
    ax = 0.0
    ay = 0.0
    k = 0
    s = seed
    for t in range(steps):
        s = s * 16807 % 2147483647
        nx = s % 1000 / 250 - 2
        s = s * 16807 % 2147483647
        ny = s % 1000 / 250 - 2
        x -= 0.6 * (x + nx)
        y -= 0.6 * (y + ny)
        if t >= begin:
            k += 1
            ax += (x - ax) / k
            ay += (y - ay) / k
    return [ax, ay]
```

```typescript
function swa(steps: number, begin: number, seed: number): number[] {
  let x = 5.0;
  let y = 4.0;
  let ax = 0.0;
  let ay = 0.0;
  let k = 0;
  let s = seed;
  for (let t = 0; t < steps; t++) {
    s = (s * 16807) % 2147483647;
    const nx = s % 1000 / 250 - 2;
    s = (s * 16807) % 2147483647;
    const ny = s % 1000 / 250 - 2;
    x -= 0.6 * (x + nx);
    y -= 0.6 * (y + ny);
    if (t >= begin) {
      k++;
      ax += (x - ax) / k;
      ay += (y - ay) / k;
    }
  }
  return [ax, ay];
}
```

```cpp
#include <vector>

std::vector<double> swa(long long steps, long long begin, long long seed) {
    double x = 5.0;
    double y = 4.0;
    double ax = 0.0;
    double ay = 0.0;
    long long k = 0;
    long long s = seed;
    for (long long t = 0; t < steps; t++) {
        s = s * 16807 % 2147483647;
        double nx = s % 1000 / 250.0 - 2;
        s = s * 16807 % 2147483647;
        double ny = s % 1000 / 250.0 - 2;
        x -= 0.6 * (x + nx);
        y -= 0.6 * (y + ny);
        if (t >= begin) {
            k++;
            ax += (x - ax) / k;
            ay += (y - ay) / k;
        }
    }
    return std::vector<double>{ax, ay};
}
```

```rust
fn swa(steps: i64, begin: i64, seed: i64) -> Vec<f64> {
    let mut x: f64 = 5.0;
    let mut y: f64 = 4.0;
    let mut ax: f64 = 0.0;
    let mut ay: f64 = 0.0;
    let mut k: i64 = 0;
    let mut s = seed;
    for t in 0..steps {
        s = s * 16807 % 2147483647;
        let nx = (s % 1000) as f64 / 250.0 - 2.0;
        s = s * 16807 % 2147483647;
        let ny = (s % 1000) as f64 / 250.0 - 2.0;
        x -= 0.6 * (x + nx);
        y -= 0.6 * (y + ny);
        if t >= begin {
            k += 1;
            ax += (x - ax) / k as f64;
            ay += (y - ay) / k as f64;
        }
    }
    vec![ax, ay]
}
```

```csharp
static List<double> Swa(long steps, long begin, long seed)
{
    double x = 5.0;
    double y = 4.0;
    double ax = 0.0;
    double ay = 0.0;
    long k = 0;
    long s = seed;
    for (long t = 0; t < steps; t++)
    {
        s = s * 16807 % 2147483647;
        double nx = s % 1000 / 250.0 - 2;
        s = s * 16807 % 2147483647;
        double ny = s % 1000 / 250.0 - 2;
        x -= 0.6 * (x + nx);
        y -= 0.6 * (y + ny);
        if (t >= begin)
        {
            k++;
            ax += (x - ax) / k;
            ay += (y - ay) / k;
        }
    }
    return new List<double> { ax, ay };
}
```

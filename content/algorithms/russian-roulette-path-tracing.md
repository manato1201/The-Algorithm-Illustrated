---
name: ロシアンルーレット(光線の打ち切り)
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: 平均 O(1 ÷ 吸われる割合)
summary: 暗くなった光線をくじで打ち切り、残ったものを明るく直すことで、答えをずらさずに計算を減らす。
---

## 概要

光は壁で何度も跳ね返るので、どこかで止めないと計算が終わらない。決まった回数で切ると、その先の光の分だけ必ず暗くなる。1990 年、アーヴォとカークは、原子の計算の技を借りて、くじで止め、残った光線を 1 ÷ 確率 倍にすれば、平均が正しいままだと示した。

## 仕組み

1. 跳ね返るたびに、続ける確率 p を決める
2. くじに外れたら終わり
3. 続くなら、光線の重みを p で割る

## 特性・トレードオフ

- **保証**: 平均は、無限に続けた値と同じ
- **代わりに**: 結果の揺れは少し大きくなる

## 実装例

`roulette(0.6,0.6,60,5)` の結果は `[2.5333,2.5333]`(図と同じ入力)。

```python
def roulette(keep: float, p: float, rays: int, seed: int) -> list[float]:
    s = seed
    total = 0.0
    bounces = 0
    for r in range(rays):
        weight = 1.0
        got = 0.0
        k = 0
        while True:
            got += weight
            k += 1
            s = s * 16807 % 2147483647
            if s / 2147483647 > p:
                break
            weight = weight * keep / p
        total += got
        bounces += k
    return [total / rays, bounces / rays]
```

```typescript
function roulette(keep: number, p: number, rays: number, seed: number): number[] {
  let s = seed;
  let total = 0.0;
  let bounces = 0;
  for (let r = 0; r < rays; r++) {
    let weight = 1.0;
    let got = 0.0;
    let k = 0;
    while (true) {
      got += weight;
      k++;
      s = (s * 16807) % 2147483647;
      if (s / 2147483647 > p) {
        break;
      }
      weight = weight * keep / p;
    }
    total += got;
    bounces += k;
  }
  return [total / rays, bounces / rays];
}
```

```cpp
#include <vector>

std::vector<double> roulette(double keep, double p, long long rays, long long seed) {
    long long s = seed;
    double total = 0.0;
    long long bounces = 0;
    for (long long r = 0; r < rays; r++) {
        double weight = 1.0;
        double got = 0.0;
        long long k = 0;
        while (true) {
            got += weight;
            k++;
            s = s * 16807 % 2147483647;
            if (s / 2147483647.0 > p) {
                break;
            }
            weight = weight * keep / p;
        }
        total += got;
        bounces += k;
    }
    return std::vector<double>{total / rays, (double)bounces / rays};
}
```

```rust
fn roulette(keep: f64, p: f64, rays: i64, seed: i64) -> Vec<f64> {
    let mut s = seed;
    let mut total: f64 = 0.0;
    let mut bounces: i64 = 0;
    for r in 0..rays {
        let mut weight: f64 = 1.0;
        let mut got: f64 = 0.0;
        let mut k: i64 = 0;
        loop {
            got += weight;
            k += 1;
            s = s * 16807 % 2147483647;
            if s as f64 / 2147483647.0 > p {
                break;
            }
            weight = weight * keep / p;
        }
        total += got;
        bounces += k;
    }
    vec![total / rays as f64, bounces as f64 / rays as f64]
}
```

```csharp
static List<double> Roulette(double keep, double p, long rays, long seed)
{
    long s = seed;
    double total = 0.0;
    long bounces = 0;
    for (long r = 0; r < rays; r++)
    {
        double weight = 1.0;
        double got = 0.0;
        long k = 0;
        while (true)
        {
            got += weight;
            k++;
            s = s * 16807 % 2147483647;
            if (s / 2147483647.0 > p)
            {
                break;
            }
            weight = weight * keep / p;
        }
        total += got;
        bounces += k;
    }
    return new List<double> { total / rays, (double)bounces / rays };
}
```

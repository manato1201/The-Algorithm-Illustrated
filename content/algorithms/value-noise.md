---
name: バリューノイズ
category: ゲーム
subcategory: 手続き型コンテンツ生成
complexity: "1 点が O(1)"
summary: 格子の点にでたらめな値を置き、間をなめらかにつなぐ。最も単純な、自然に見える模様の作り方。
---

## 概要

点ごとに別々の乱数を使うと、テレビの砂嵐のようになり、山にも雲にも見えない。離れた点にだけ乱数を置き、間を曲線で埋めれば、なだらかな起伏になる。細かさを 2 倍、高さを半分にしたものを重ねていくと、本物の地形のような細かい凹凸が現れる。

## 仕組み

1. 整数の場所だけに、決まった乱数を置く
2. 間は、始まりと終わりで傾きが 0 になる曲線で混ぜる
3. 細かさ 2 倍・高さ半分のものを、何枚か重ねる

## 特性・トレードオフ

- **パーリンノイズとの違い**: 値ではなく傾きを置くと、格子の跡が見えにくい
- **大切な点**: 同じ場所は、いつでも同じ値になる

## 実装例

`valueNoise(64,4,5)` の結果は `[1.2847,1.2897,1.2814,1.2773,1.2652,1.1882,1.1048,1.0758,1.0572,1.0352,1.0322,1.0134,0.9959,0.9823,0.9549,0.9855,1.0267,1.0145,0.9868,0.908,0.8242,0.8…`(図と同じ入力)。

```python
def value_noise(n: int, layers: int, seed: int) -> list[float]:
    out = [0.0] * n
    size = 16
    high = 1.0
    for k in range(layers):
        dots: list[float] = []
        s = seed + k * 77
        for i in range(n // size + 1 + 1):
            s = s * 16807 % 2147483647
            s = s * 16807 % 2147483647
            dots.append(s / 2147483647 * high)
        for i in range(n):
            c = i // size
            t = i % size / size
            u = t * t * (3 - 2 * t)
            v = dots[c] * (1 - u) + dots[c + 1] * u
            out[i] += v
        size = size // 2
        high /= 2
    return out
```

```typescript
function valueNoise(n: number, layers: number, seed: number): number[] {
  const out = Array<number>(n).fill(0.0);
  let size = 16;
  let high = 1.0;
  for (let k = 0; k < layers; k++) {
    const dots: number[] = [];
    let s = seed + k * 77;
    for (let i = 0; i <= Math.floor(n / size) + 1; i++) {
      s = (s * 16807) % 2147483647;
      s = (s * 16807) % 2147483647;
      dots.push(s / 2147483647 * high);
    }
    for (let i = 0; i < n; i++) {
      const c = Math.floor(i / size);
      const t = i % size / size;
      const u = t * t * (3 - 2 * t);
      const v = dots[c] * (1 - u) + dots[c + 1] * u;
      out[i] += v;
    }
    size = Math.floor(size / 2);
    high /= 2;
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> valueNoise(long long n, long long layers, long long seed) {
    std::vector<double> out(n, 0.0);
    long long size = 16;
    double high = 1.0;
    for (long long k = 0; k < layers; k++) {
        std::vector<double> dots;
        long long s = seed + k * 77;
        for (long long i = 0; i <= n / size + 1; i++) {
            s = s * 16807 % 2147483647;
            s = s * 16807 % 2147483647;
            dots.push_back(s / 2147483647.0 * high);
        }
        for (long long i = 0; i < n; i++) {
            long long c = i / size;
            double t = (double)(i % size) / size;
            double u = t * t * (3 - 2 * t);
            double v = dots[c] * (1 - u) + dots[c + 1] * u;
            out[i] += v;
        }
        size = size / 2;
        high /= 2.0;
    }
    return out;
}
```

```rust
fn value_noise(n: i64, layers: i64, seed: i64) -> Vec<f64> {
    let mut out = vec![0.0_f64; n as usize];
    let mut size: i64 = 16;
    let mut high: f64 = 1.0;
    for k in 0..layers {
        let mut dots: Vec<f64> = vec![];
        let mut s = seed + k * 77;
        for i in 0..=n / size + 1 {
            s = s * 16807 % 2147483647;
            s = s * 16807 % 2147483647;
            dots.push(s as f64 / 2147483647.0 * high);
        }
        for i in 0..n {
            let c = i / size;
            let t = (i % size) as f64 / size as f64;
            let u = t * t * (3.0 - 2.0 * t);
            let v = dots[c as usize] * (1.0 - u) + dots[(c + 1) as usize] * u;
            out[i as usize] += v;
        }
        size = size / 2;
        high /= 2.0;
    }
    out
}
```

```csharp
static List<double> ValueNoise(long n, long layers, long seed)
{
    List<double> @out = Enumerable.Repeat(0.0, (int)n).ToList();
    long size = 16;
    double high = 1.0;
    for (long k = 0; k < layers; k++)
    {
        var dots = new List<double>();
        long s = seed + k * 77;
        for (long i = 0; i <= n / size + 1; i++)
        {
            s = s * 16807 % 2147483647;
            s = s * 16807 % 2147483647;
            dots.Add(s / 2147483647.0 * high);
        }
        for (long i = 0; i < n; i++)
        {
            long c = i / size;
            double t = (double)(i % size) / size;
            double u = t * t * (3 - 2 * t);
            double v = dots[(int)c] * (1 - u) + dots[(int)(c + 1)] * u;
            @out[(int)i] += v;
        }
        size = size / 2;
        high /= 2.0;
    }
    return @out;
}
```

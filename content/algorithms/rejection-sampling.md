---
name: 棄却サンプリング
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: 平均 O(囲みの面積 ÷ 形の面積)
summary: 囲みの中にでたらめに点を打ち、形の外に出たものを捨てるだけで、どんな形の分布の乱数も作る。
---

## 概要

1951 年、フォン・ノイマンが、累積した確率の逆の式が書けないときの方法として示した。的に向かってでたらめに投げ、曲線の下に当たったものだけを残せばよい。式が 1 つも要らず、円の中の点を選ぶような形の問題にもそのまま使える。

## 仕組み

1. 囲みの中に、一様にでたらめな点を打つ
2. 曲線の下なら、その x を答えにする
3. 上なら捨てて、もう一度打つ

## 特性・トレードオフ

- **むだ**: 囲みと形の面積の差だけ、捨てる点が増える
- **例**: 円の中の点は、正方形に打って外を捨てる(約 79% が残る)

## 実装例

`rejection(30,9)` の結果は `8`(図と同じ入力)。

```python
import math

def rejection(n: int, seed: int) -> int:
    s = seed
    ok = 0
    bin_ = [0] * 10
    for i in range(n):
        s = s * 16807 % 2147483647
        x = s / 2147483647 * 10
        s = s * 16807 % 2147483647
        y = s / 2147483647
        top = 0.9 * math.exp(-(x - 3) * (x - 3) / 2) + 0.5 * math.exp(-(x - 7) * (x - 7) / 1.5)
        keep = y < top
        if keep:
            ok += 1
            bin_[math.floor(x)] += 1
    return ok
```

```typescript
function rejection(n: number, seed: number): number {
  let s = seed;
  let ok = 0;
  const bin = Array<number>(10).fill(0);
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const x = s / 2147483647 * 10;
    s = (s * 16807) % 2147483647;
    const y = s / 2147483647;
    const top = 0.9 * Math.exp(-(x - 3) * (x - 3) / 2) + 0.5 * Math.exp(-(x - 7) * (x - 7) / 1.5);
    const keep = y < top;
    if (keep) {
      ok++;
      bin[Math.floor(x)]++;
    }
  }
  return ok;
}
```

```cpp
#include <cmath>
#include <vector>

long long rejection(long long n, long long seed) {
    long long s = seed;
    long long ok = 0;
    std::vector<long long> bin(10, 0);
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 10;
        s = s * 16807 % 2147483647;
        double y = s / 2147483647.0;
        double top = 0.9 * std::exp(-(x - 3) * (x - 3) / 2) + 0.5 * std::exp(-(x - 7) * (x - 7) / 1.5);
        bool keep = y < top;
        if (keep) {
            ok++;
            bin[(long long)std::floor(x)]++;
        }
    }
    return ok;
}
```

```rust
fn rejection(n: i64, seed: i64) -> i64 {
    let mut s = seed;
    let mut ok: i64 = 0;
    let mut bin = vec![0; 10];
    for i in 0..n {
        s = s * 16807 % 2147483647;
        let x = s as f64 / 2147483647.0 * 10.0;
        s = s * 16807 % 2147483647;
        let y = s as f64 / 2147483647.0;
        let top = 0.9 * (-(x - 3.0) * (x - 3.0) / 2.0).exp() + 0.5 * (-(x - 7.0) * (x - 7.0) / 1.5).exp();
        let keep = y < top;
        if keep {
            ok += 1;
            bin[(x.floor() as i64) as usize] += 1;
        }
    }
    ok
}
```

```csharp
static long Rejection(long n, long seed)
{
    long s = seed;
    long ok = 0;
    List<long> bin = Enumerable.Repeat((long)0, 10).ToList();
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 10;
        s = s * 16807 % 2147483647;
        double y = s / 2147483647.0;
        double top = 0.9 * Math.Exp(-(x - 3) * (x - 3) / 2) + 0.5 * Math.Exp(-(x - 7) * (x - 7) / 1.5);
        bool keep = y < top;
        if (keep)
        {
            ok++;
            bin[(int)((long)Math.Floor(x))]++;
        }
    }
    return ok;
}
```

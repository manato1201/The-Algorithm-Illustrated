---
name: 逆関数法
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: "1 回が O(1)"
summary: 一様な乱数を「累積した確率」の高さとみなし、横に進んでぶつかった所を答えにして、好きな分布の乱数を作る。
---

## 概要

計算機がくれるのは、0〜1 の平らな乱数だけ。電話が鳴る間隔のような「短いほど多い」乱数がほしいとき、累積した確率のグラフを逆に読めばよい。グラフの急な所(よく起こる値)ほど、多くの高さがそこへ集まる。どの分布でも使える、最も基本の方法。

## 仕組み

1. 0〜1 の乱数 u を作る
2. 累積した確率が u になる値 x を求める
3. 指数分布なら x = −log(1 − u) ÷ 割合

## 特性・トレードオフ

- **条件**: 累積した確率の逆の式が書けること
- **使いどころ**: 敵が現れる間隔、壊れるまでの時間

## 実装例

`exponential(16,5)` の結果は `[0,1.072,1.5052,0.3471,1.0902,0.0996,0.2682,0.5014,0.505,1.1192,2.4951,0.909,0.1682,0.1898,0.311,1.0455]`(図と同じ入力)。

```python
import math

def exponential(n: int, seed: int) -> list[float]:
    out: list[float] = []
    bin_ = [0] * 8
    s = seed
    for i in range(n):
        s = s * 16807 % 2147483647
        u = s / 2147483647
        x = -math.log(1 - u)
        out.append(x)
        bin_[min(7, math.floor(x * 2))] += 1
    return out
```

```typescript
function exponential(n: number, seed: number): number[] {
  const out: number[] = [];
  const bin = Array<number>(8).fill(0);
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const u = s / 2147483647;
    const x = -Math.log(1 - u);
    out.push(x);
    bin[Math.min(7, Math.floor(x * 2))]++;
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<double> exponential(long long n, long long seed) {
    std::vector<double> out;
    std::vector<long long> bin(8, 0);
    long long s = seed;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        double u = s / 2147483647.0;
        double x = -std::log(1 - u);
        out.push_back(x);
        bin[std::min<long long>(7, (long long)std::floor(x * 2))]++;
    }
    return out;
}
```

```rust
fn exponential(n: i64, seed: i64) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    let mut bin = vec![0; 8];
    let mut s = seed;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        let u = s as f64 / 2147483647.0;
        let x = -(1.0 - u).ln();
        out.push(x);
        bin[7_i64.min((x * 2.0).floor() as i64) as usize] += 1;
    }
    out
}
```

```csharp
static List<double> Exponential(long n, long seed)
{
    var @out = new List<double>();
    List<long> bin = Enumerable.Repeat((long)0, 8).ToList();
    long s = seed;
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        double u = s / 2147483647.0;
        double x = -Math.Log(1 - u);
        @out.Add(x);
        bin[(int)Math.Min(7, (long)Math.Floor(x * 2))]++;
    }
    return @out;
}
```

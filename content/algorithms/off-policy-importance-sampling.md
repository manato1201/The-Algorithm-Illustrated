---
name: 重点サンプリングによる方策の評価
category: 強化学習
subcategory: 価値ベース手法
complexity: "1 回が O(歩数)"
summary: 別の動き方で集めた記録に「どちらがどれだけ選びやすいか」の比を掛け、試していない動き方のよさを見積もる。
---

## 概要

新しい薬の配り方を、いきなり患者で試すわけにはいかない。すでにある記録は、古い配り方で集めたものだ。新しい方が選びやすい行動の記録は重く、選びにくい行動は軽く数えれば、一度も試さずに平均を見積もれる。1 度の比が大きいと、答えが大きく揺れるのが弱点。

## 仕組み

1. 記録の行動が、新しい方で選ばれる確率 ÷ 古い方の確率を求める
2. その比を掛けて、得を足す
3. 比の合計で割る(割らない方法より揺れが小さい)

## 特性・トレードオフ

- **条件**: 新しい方が選ぶ行動は、古い方でも選ばれること
- **弱点**: 長い記録では、比の掛け算が極端になる

## 実装例

`importance([0.7,0.2,0.1],[0.1,0.3,0.6],[2,5,8],60,9)` の結果は `6.2739`(図と同じ入力)。

```python
def importance(old: list[float], now: list[float], gain: list[int], n: int, seed: int) -> float:
    s = seed
    top = 0.0
    low = 0.0
    for t in range(n):
        s = s * 16807 % 2147483647
        r = s / 2147483647
        a = 0
        while a < 2 and r >= old[a]:
            r -= old[a]
            a += 1
        w = now[a] / old[a]
        top += w * gain[a]
        low += w
    return top / low
```

```typescript
function importance(old: number[], now: number[], gain: number[], n: number, seed: number): number {
  let s = seed;
  let top = 0.0;
  let low = 0.0;
  for (let t = 0; t < n; t++) {
    s = (s * 16807) % 2147483647;
    let r = s / 2147483647;
    let a = 0;
    while (a < 2 && r >= old[a]) {
      r -= old[a];
      a++;
    }
    const w = now[a] / old[a];
    top += w * gain[a];
    low += w;
  }
  return top / low;
}
```

```cpp
#include <vector>

double importance(const std::vector<double>& old, const std::vector<double>& now, const std::vector<long long>& gain, long long n, long long seed) {
    long long s = seed;
    double top = 0.0;
    double low = 0.0;
    for (long long t = 0; t < n; t++) {
        s = s * 16807 % 2147483647;
        double r = s / 2147483647.0;
        long long a = 0;
        while (a < 2 && r >= old[a]) {
            r -= old[a];
            a++;
        }
        double w = now[a] / old[a];
        top += w * gain[a];
        low += w;
    }
    return top / low;
}
```

```rust
fn importance(old: &[f64], now: &[f64], gain: &[i64], n: i64, seed: i64) -> f64 {
    let mut s = seed;
    let mut top: f64 = 0.0;
    let mut low: f64 = 0.0;
    for t in 0..n {
        s = s * 16807 % 2147483647;
        let mut r = s as f64 / 2147483647.0;
        let mut a: i64 = 0;
        while a < 2 && r >= old[a as usize] {
            r -= old[a as usize];
            a += 1;
        }
        let w = now[a as usize] / old[a as usize];
        top += w * gain[a as usize] as f64;
        low += w;
    }
    top / low
}
```

```csharp
static double Importance(List<double> old, List<double> now, List<long> gain, long n, long seed)
{
    long s = seed;
    double top = 0.0;
    double low = 0.0;
    for (long t = 0; t < n; t++)
    {
        s = s * 16807 % 2147483647;
        double r = s / 2147483647.0;
        long a = 0;
        while (a < 2 && r >= old[(int)a])
        {
            r -= old[(int)a];
            a++;
        }
        double w = now[(int)a] / old[(int)a];
        top += w * gain[(int)a];
        low += w;
    }
    return top / low;
}
```

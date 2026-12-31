---
name: ルーレット選択
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: O(n)
summary: 点数に比例した広さの円盤を回して、よい解ほど多く、でも偶然も残して選ぶ。
---

## 概要

いちばんよいものだけを選び続けると、みな同じになって進歩が止まる。点数の割合を広さにしたルーレットを回せば、よいものは選ばれやすく、悪いものにも少しだけ機会が残る。遺伝的アルゴリズムの選び方の基本。

## 仕組み

1. 点数の合計を求める
2. 0 から合計までの数をくじで引く
3. 点数を前から足していき、くじを超えた所の解を選ぶ

## 特性・トレードオフ

- **計算量**: 1 回 O(n)。累積和と二分探索なら O(log n)
- **弱点**: 飛び抜けた 1 つがいると、それだけになる(順位で決める方法もある)

## 実装例

`roulette([2,8,5,1,4],8,3)` の結果は `[2,4,1,0,1]`(図と同じ入力)。

```python
def roulette(score: list[int], times: int, seed: int) -> list[int]:
    n = len(score)
    picked = [0] * n
    total = 0
    s = seed
    for v in score:
        total += v
    for t in range(times):
        s = s * 16807 % 2147483647
        ball = s % total
        i = 0
        seen = score[0]
        while seen <= ball:
            i += 1
            seen += score[i]
        picked[i] += 1
    return picked
```

```typescript
function roulette(score: number[], times: number, seed: number): number[] {
  const n = score.length;
  const picked = Array<number>(n).fill(0);
  let total = 0;
  let s = seed;
  for (const v of score) {
    total += v;
  }
  for (let t = 0; t < times; t++) {
    s = (s * 16807) % 2147483647;
    const ball = s % total;
    let i = 0;
    let seen = score[0];
    while (seen <= ball) {
      i++;
      seen += score[i];
    }
    picked[i]++;
  }
  return picked;
}
```

```cpp
#include <vector>

std::vector<long long> roulette(const std::vector<long long>& score, long long times, long long seed) {
    long long n = (long long)score.size();
    std::vector<long long> picked(n, 0);
    long long total = 0;
    long long s = seed;
    for (long long v : score) {
        total += v;
    }
    for (long long t = 0; t < times; t++) {
        s = s * 16807 % 2147483647;
        long long ball = s % total;
        long long i = 0;
        long long seen = score[0];
        while (seen <= ball) {
            i++;
            seen += score[i];
        }
        picked[i]++;
    }
    return picked;
}
```

```rust
fn roulette(score: &[i64], times: i64, seed: i64) -> Vec<i64> {
    let n = score.len() as i64;
    let mut picked = vec![0; n as usize];
    let mut total: i64 = 0;
    let mut s = seed;
    for &v in score {
        total += v;
    }
    for t in 0..times {
        s = s * 16807 % 2147483647;
        let ball = s % total;
        let mut i: i64 = 0;
        let mut seen = score[0];
        while seen <= ball {
            i += 1;
            seen += score[i as usize];
        }
        picked[i as usize] += 1;
    }
    picked
}
```

```csharp
static List<long> Roulette(List<long> score, long times, long seed)
{
    long n = score.Count;
    List<long> picked = Enumerable.Repeat((long)0, (int)n).ToList();
    long total = 0;
    long s = seed;
    foreach (long v in score)
    {
        total += v;
    }
    for (long t = 0; t < times; t++)
    {
        s = s * 16807 % 2147483647;
        long ball = s % total;
        long i = 0;
        long seen = score[0];
        while (seen <= ball)
        {
            i++;
            seen += score[(int)i];
        }
        picked[(int)i]++;
    }
    return picked;
}
```

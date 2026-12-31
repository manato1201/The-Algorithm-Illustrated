---
name: 逐次半減法
category: 強化学習
subcategory: モデルベース・探索
complexity: 全体の予算を log₂ n 回に分ける
summary: 全部を少しずつ試し、悪い半分を捨てて残りにもっと時間をかけることをくり返して、いちばんよいものを選ぶ。
---

## 概要

学習の設定を 16 通り試したいとき、全部を最後まで動かすと時間が足りない。2013 年に示されたこの方法は、勝ち抜き戦のように、見こみのないものを早くやめる。それぞれの回で使う時間の合計は同じなので、残ったものほどたっぷり調べられる。機械学習の設定探しの定番。

## 仕組み

1. 残っている全部を、同じ回数ずつ試す
2. 成績の悪い半分を捨てる
3. 試す回数を 2 倍にして、1 つになるまでくり返す

## 特性・トレードオフ

- **時間**: それぞれの回で「数 × 回数」が同じ
- **弱点**: 遅れて伸びるものを、早く捨ててしまうことがある

## 実装例

`halving([52,61,48,70,66,55,74,40],4,6)` の結果は `6`(図と同じ入力)。

```python
def halving(real: list[int], pulls: int, seed: int) -> int:
    left = list(range(len(real)))
    times = pulls
    s = seed
    sum1 = [0] * len(real)
    cnt = [0] * len(real)
    while len(left) > 1:
        for i in left:
            for t in range(times):
                s = s * 16807 % 2147483647
                sum1[i] += real[i] + s // 256 % 41 - 20
                cnt[i] += 1
        order = left[:]
        order.sort(key=lambda i: -sum1[i] / cnt[i])
        left = order[0:len(left) // 2]
        times *= 2
    return left[0]
```

```typescript
function halving(real: number[], pulls: number, seed: number): number {
  let left = Array.from({ length: real.length }, (_, i) => i);
  let times = pulls;
  let s = seed;
  const sum1 = Array<number>(real.length).fill(0);
  const cnt = Array<number>(real.length).fill(0);
  while (left.length > 1) {
    for (const i of left) {
      for (let t = 0; t < times; t++) {
        s = (s * 16807) % 2147483647;
        sum1[i] += real[i] + Math.floor(s / 256) % 41 - 20;
        cnt[i]++;
      }
    }
    const order = [...left];
    order.sort((x, y) => -sum1[x] / cnt[x] - -sum1[y] / cnt[y]);
    left = order.slice(0, Math.floor(left.length / 2));
    times *= 2;
  }
  return left[0];
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<long long> range(long long n) {
    std::vector<long long> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

long long halving(const std::vector<long long>& real, long long pulls, long long seed) {
    std::vector<long long> left = range((long long)real.size());
    long long times = pulls;
    long long s = seed;
    std::vector<long long> sum1((long long)real.size(), 0);
    std::vector<long long> cnt((long long)real.size(), 0);
    while ((long long)left.size() > 1) {
        for (long long i : left) {
            for (long long t = 0; t < times; t++) {
                s = s * 16807 % 2147483647;
                sum1[i] += real[i] + s / 256 % 41 - 20;
                cnt[i]++;
            }
        }
        std::vector<long long> order = left;
        std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return (double)(-sum1[x]) / cnt[x] < (double)(-sum1[y]) / cnt[y]; });
        left = std::vector<long long>(order.begin() + 0, order.begin() + (long long)left.size() / 2);
        times *= 2;
    }
    return left[0];
}
```

```rust
fn halving(real: &[i64], pulls: i64, seed: i64) -> i64 {
    let mut left = (0..real.len() as i64).collect::<Vec<i64>>();
    let mut times = pulls;
    let mut s = seed;
    let mut sum1 = vec![0; (real.len() as i64) as usize];
    let mut cnt = vec![0; (real.len() as i64) as usize];
    while left.len() as i64 > 1 {
        for &i in &left {
            for t in 0..times {
                s = s * 16807 % 2147483647;
                sum1[i as usize] += real[i as usize] + s / 256 % 41 - 20;
                cnt[i as usize] += 1;
            }
        }
        let mut order = left.clone();
        order.sort_by(|&x, &y| (-sum1[x as usize] as f64 / cnt[x as usize] as f64).partial_cmp(&(-sum1[y as usize] as f64 / cnt[y as usize] as f64)).unwrap());
        left = order[0..(left.len() as i64 / 2) as usize].to_vec();
        times *= 2;
    }
    left[0]
}
```

```csharp
static long Halving(List<long> real, long pulls, long seed)
{
    List<long> left = Enumerable.Range(0, (int)real.Count).Select(i => (long)i).ToList();
    long times = pulls;
    long s = seed;
    List<long> sum1 = Enumerable.Repeat((long)0, (int)real.Count).ToList();
    List<long> cnt = Enumerable.Repeat((long)0, (int)real.Count).ToList();
    while (left.Count > 1)
    {
        foreach (long i in left)
        {
            for (long t = 0; t < times; t++)
            {
                s = s * 16807 % 2147483647;
                sum1[(int)i] += real[(int)i] + s / 256 % 41 - 20;
                cnt[(int)i]++;
            }
        }
        var order = new List<long>(left);
        order = order.OrderBy(i => (double)(-sum1[(int)i]) / cnt[(int)i]).ToList();
        left = order.GetRange(0, (int)(left.Count / 2 - 0));
        times *= 2;
    }
    return left[0];
}
```

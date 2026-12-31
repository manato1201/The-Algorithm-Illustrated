---
name: YIN 法
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(窓 × ずらし)
summary: ずらした自分との差を平均で割って見やすくし、最初に十分小さくなるずらしを周期とみなす。
---

## 概要

自分とのかけ算で周期を探す方法は、2 倍の周期を間違えて選びやすい。2002 年、ド・シュヴェニエと河原は、かけ算でなく差の 2 乗を使い、それまでの平均で割るという直し方を示した。間違いが 3 分の 1 ほどに減り、歌の音程を直すソフトなどで使われる。

## 仕組み

1. ずらし量ごとに、もとの波との差の 2 乗を合計する
2. それまでの合計の平均で割る
3. しきい値を初めて下回った谷を、周期とする

## 特性・トレードオフ

- **計算量**: FFT を使えば O(n log n)
- **こつ**: 谷のまわりを放物線で補うと、標本の間の周期まで分かる

## 実装例

`yin([0,81,95,59,31,31,24,-24,-31,-31,-59,-95,-81],40,15)` の結果は `13`(図と同じ入力)。

```python
def yin(shape: list[int], n: int, most: int) -> int:
    x: list[int] = []
    for i in range(n + most):
        x.append(shape[i % len(shape)])
    total = 0.0
    d = [1.0]
    for lag in range(1, most + 1):
        s = 0.0
        for i in range(n):
            s += (x[i] - x[i + lag]) * (x[i] - x[i + lag])
        total += s
        d.append(s * lag / total)
        if d[lag] < 0.15:
            return lag
    return 0
```

```typescript
function yin(shape: number[], n: number, most: number): number {
  const x: number[] = [];
  for (let i = 0; i < n + most; i++) {
    x.push(shape[i % shape.length]);
  }
  let total = 0.0;
  const d: number[] = [1.0];
  for (let lag = 1; lag <= most; lag++) {
    let s = 0.0;
    for (let i = 0; i < n; i++) {
      s += (x[i] - x[i + lag]) * (x[i] - x[i + lag]);
    }
    total += s;
    d.push(s * lag / total);
    if (d[lag] < 0.15) {
      return lag;
    }
  }
  return 0;
}
```

```cpp
#include <vector>

int yin(const std::vector<int>& shape, int n, int most) {
    std::vector<int> x;
    for (int i = 0; i < n + most; i++) {
        x.push_back(shape[i % (int)shape.size()]);
    }
    double total = 0.0;
    std::vector<double> d = {1.0};
    for (int lag = 1; lag <= most; lag++) {
        double s = 0.0;
        for (int i = 0; i < n; i++) {
            s += (x[i] - x[i + lag]) * (x[i] - x[i + lag]);
        }
        total += s;
        d.push_back(s * lag / total);
        if (d[lag] < 0.15) {
            return lag;
        }
    }
    return 0;
}
```

```rust
fn yin(shape: &[i32], n: i32, most: i32) -> i32 {
    let mut x: Vec<i32> = vec![];
    for i in 0..n + most {
        x.push(shape[(i % shape.len() as i32) as usize]);
    }
    let mut total: f64 = 0.0;
    let mut d = vec![1.0];
    for lag in 1..=most {
        let mut s: f64 = 0.0;
        for i in 0..n {
            s += ((x[i as usize] - x[(i + lag) as usize]) * (x[i as usize] - x[(i + lag) as usize])) as f64;
        }
        total += s;
        d.push(s * lag as f64 / total);
        if d[lag as usize] < 0.15 {
            return lag;
        }
    }
    0
}
```

```csharp
static int Yin(List<int> shape, int n, int most)
{
    var x = new List<int>();
    for (int i = 0; i < n + most; i++)
    {
        x.Add(shape[i % shape.Count]);
    }
    double total = 0.0;
    var d = new List<double> { 1.0 };
    for (int lag = 1; lag <= most; lag++)
    {
        double s = 0.0;
        for (int i = 0; i < n; i++)
        {
            s += (x[i] - x[i + lag]) * (x[i] - x[i + lag]);
        }
        total += s;
        d.Add(s * lag / total);
        if (d[lag] < 0.15)
        {
            return lag;
        }
    }
    return 0;
}
```

---
name: t-digest
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: O(n log k)
summary: 流れてくる値を、両端ほど細かい塊にまとめ、99% の値などを小さい場所で見積もる。
---

## 概要

「応答時間の 99% は何ミリ秒以下か」を知りたいが、全部の値は残せない。平均だけ持つ塊にまとめるとき、真ん中は大きく、両端は小さくすれば、知りたい端の方がよく当たる。2013 年ごろに作られ、監視の道具に広く使われている。

## 仕組み

1. 値を並べ、左から塊にまとめる
2. 塊の大きさの上限を、端では小さく、真ん中では大きくする
3. 聞かれた割合の場所を、塊の重さを足しながら探す

## 特性・トレードオフ

- **精度**: 端に近いほど正確
- **合わせる**: 別々の計算機で作った塊を、あとで 1 つにできる

## 実装例

`tdigest(60,5,90)` の結果は `71.7433`(図と同じ入力)。

```python
import math

def tdigest(n: int, limit: int, ask: int) -> float:
    v: list[float] = []
    s = 2026
    for i in range(n):
        s = s * 16807 % 2147483647
        v.append(s % 100 * (s % 100) / 100)
    v.sort()
    mean: list[float] = []
    weight: list[int] = []
    done = 0
    while done < n:
        # q(1-q) は端で 0、真ん中で最大になる。塊の大きさの上限に使う
        q = (done + 0.5) / n
        size = min(n - done, 1 + math.floor(4 * n * q * (1 - q) / limit))
        total = 0.0
        for i in range(done, done + size):
            total += v[i]
        mean.append(total / size)
        weight.append(size)
        done += size
    left = n * ask / 100
    k = 0
    while left > weight[k]:
        left -= weight[k]
        k += 1
    return mean[k]
```

```typescript
function tdigest(n: number, limit: number, ask: number): number {
  const v: number[] = [];
  let s = 2026;
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    v.push(s % 100 * (s % 100) / 100);
  }
  v.sort((x, y) => x - y);
  const mean: number[] = [];
  const weight: number[] = [];
  let done = 0;
  while (done < n) {
    // q(1-q) は端で 0、真ん中で最大になる。塊の大きさの上限に使う
    const q = (done + 0.5) / n;
    const size = Math.min(n - done, 1 + Math.floor(4 * n * q * (1 - q) / limit));
    let total = 0.0;
    for (let i = done; i < done + size; i++) {
      total += v[i];
    }
    mean.push(total / size);
    weight.push(size);
    done += size;
  }
  let left = n * ask / 100;
  let k = 0;
  while (left > weight[k]) {
    left -= weight[k];
    k++;
  }
  return mean[k];
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

double tdigest(long long n, long long limit, long long ask) {
    std::vector<double> v;
    long long s = 2026;
    for (long long i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        v.push_back(s % 100 * (s % 100) / 100.0);
    }
    std::sort(v.begin(), v.end());
    std::vector<double> mean;
    std::vector<long long> weight;
    long long done = 0;
    while (done < n) {
        // q(1-q) は端で 0、真ん中で最大になる。塊の大きさの上限に使う
        double q = (done + 0.5) / n;
        long long size = std::min<long long>(n - done, 1 + (long long)std::floor(4 * n * q * (1 - q) / limit));
        double total = 0.0;
        for (long long i = done; i < done + size; i++) {
            total += v[i];
        }
        mean.push_back(total / size);
        weight.push_back(size);
        done += size;
    }
    double left = n * ask / 100.0;
    long long k = 0;
    while (left > weight[k]) {
        left -= weight[k];
        k++;
    }
    return mean[k];
}
```

```rust
fn tdigest(n: i64, limit: i64, ask: i64) -> f64 {
    let mut v: Vec<f64> = vec![];
    let mut s: i64 = 2026;
    for i in 0..n {
        s = s * 16807 % 2147483647;
        v.push((s % 100 * (s % 100)) as f64 / 100.0);
    }
    v.sort_by(|x, y| x.partial_cmp(y).unwrap());
    let mut mean: Vec<f64> = vec![];
    let mut weight: Vec<i64> = vec![];
    let mut done: i64 = 0;
    while done < n {
        // q(1-q) は端で 0、真ん中で最大になる。塊の大きさの上限に使う
        let q = (done as f64 + 0.5) / n as f64;
        let size = (n - done).min(1 + ((4 * n) as f64 * q * (1.0 - q) / limit as f64).floor() as i64);
        let mut total: f64 = 0.0;
        for i in done..done + size {
            total += v[i as usize];
        }
        mean.push(total / size as f64);
        weight.push(size);
        done += size;
    }
    let mut left = (n * ask) as f64 / 100.0;
    let mut k: i64 = 0;
    while left > weight[k as usize] as f64 {
        left -= weight[k as usize] as f64;
        k += 1;
    }
    mean[k as usize]
}
```

```csharp
static double Tdigest(long n, long limit, long ask)
{
    var v = new List<double>();
    long s = 2026;
    for (long i = 0; i < n; i++)
    {
        s = s * 16807 % 2147483647;
        v.Add(s % 100 * (s % 100) / 100.0);
    }
    v.Sort();
    var mean = new List<double>();
    var weight = new List<long>();
    long done = 0;
    while (done < n)
    {
        // q(1-q) は端で 0、真ん中で最大になる。塊の大きさの上限に使う
        double q = (done + 0.5) / n;
        long size = Math.Min(n - done, 1 + (long)Math.Floor(4 * n * q * (1 - q) / limit));
        double total = 0.0;
        for (long i = done; i < done + size; i++)
        {
            total += v[(int)i];
        }
        mean.Add(total / size);
        weight.Add(size);
        done += size;
    }
    double left = n * ask / 100.0;
    long k = 0;
    while (left > weight[(int)k])
    {
        left -= weight[(int)k];
        k++;
    }
    return mean[(int)k];
}
```

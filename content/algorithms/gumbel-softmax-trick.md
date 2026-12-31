---
name: ガンベルの工夫(くじを足し算にする)
category: 機械学習
subcategory: 最適化基礎
complexity: O(種類の数)
summary: 点数に決まった形のでたらめを足して最大を選ぶと、ソフトマックスの確率でくじを引いたのと、ちょうど同じになる。
---

## 概要

くじで選ぶ所があると、「どうすれば良くなるか」の傾きが伝わらず、学習ができない。ガンベルは 1950 年代に最大の値の散らばり方を調べた統計学者。2016 年、この分布の雑音を足して最大を取る形に直せば、でたらめな部分が外に出て、傾きを通せることが示された。

## 仕組み

1. 種類ごとに、雑音 −log(−log(u)) を引く
2. 点数に足す
3. 最大の物を選ぶ
4. 「最大」を温度つきのソフトマックスに替えると、傾きが通る

## 特性・トレードオフ

- **確かめ**: 何回も選んだ割合が、ソフトマックスの確率に近づく

## 実装例

`gumbel([1.5,0.7,0,-0.5],3000,21)` の結果は `[0.559,0.2433,0.121,0.0767]`(図と同じ入力)。

```python
import math

def gumbel(score: list[float], times: int, seed: int) -> list[float]:
    n = len(score)
    many = [0] * n
    s = seed
    for t in range(1, times + 1):
        best = -1
        top = -1.0e18
        for i in range(n):
            s = s * 16807 % 2147483647
            g = -math.log(-math.log(s / 2147483647))
            if score[i] + g > top:
                top = score[i] + g
                best = i
        many[best] += 1
    out: list[float] = []
    for v in many:
        out.append(v / times)
    return out
```

```typescript
function gumbel(score: number[], times: number, seed: number): number[] {
  const n = score.length;
  const many = Array<number>(n).fill(0);
  let s = seed;
  for (let t = 1; t <= times; t++) {
    let best = -1;
    let top = -1.0e18;
    for (let i = 0; i < n; i++) {
      s = (s * 16807) % 2147483647;
      const g = -Math.log(-Math.log(s / 2147483647));
      if (score[i] + g > top) {
        top = score[i] + g;
        best = i;
      }
    }
    many[best]++;
  }
  const out: number[] = [];
  for (const v of many) {
    out.push(v / times);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> gumbel(const std::vector<double>& score, long long times, long long seed) {
    long long n = (long long)score.size();
    std::vector<long long> many(n, 0);
    long long s = seed;
    for (long long t = 1; t <= times; t++) {
        long long best = -1;
        double top = -1.0e18;
        for (long long i = 0; i < n; i++) {
            s = s * 16807 % 2147483647;
            double g = -std::log(-std::log(s / 2147483647.0));
            if (score[i] + g > top) {
                top = score[i] + g;
                best = i;
            }
        }
        many[best]++;
    }
    std::vector<double> out;
    for (long long v : many) {
        out.push_back((double)v / times);
    }
    return out;
}
```

```rust
fn gumbel(score: &[f64], times: i64, seed: i64) -> Vec<f64> {
    let n = score.len() as i64;
    let mut many = vec![0; n as usize];
    let mut s = seed;
    for t in 1..=times {
        let mut best: i64 = -1;
        let mut top: f64 = -1.0e18;
        for i in 0..n {
            s = s * 16807 % 2147483647;
            let g = -(-(s as f64 / 2147483647.0).ln()).ln();
            if score[i as usize] + g > top {
                top = score[i as usize] + g;
                best = i;
            }
        }
        many[best as usize] += 1;
    }
    let mut out: Vec<f64> = vec![];
    for &v in &many {
        out.push(v as f64 / times as f64);
    }
    out
}
```

```csharp
static List<double> Gumbel(List<double> score, long times, long seed)
{
    long n = score.Count;
    List<long> many = Enumerable.Repeat((long)0, (int)n).ToList();
    long s = seed;
    for (long t = 1; t <= times; t++)
    {
        long best = -1;
        double top = -1.0e18;
        for (long i = 0; i < n; i++)
        {
            s = s * 16807 % 2147483647;
            double g = -Math.Log(-Math.Log(s / 2147483647.0));
            if (score[(int)i] + g > top)
            {
                top = score[(int)i] + g;
                best = i;
            }
        }
        many[(int)best]++;
    }
    var @out = new List<double>();
    foreach (long v in many)
    {
        @out.Add((double)v / times);
    }
    return @out;
}
```

---
name: ドロップアウト
category: 機械学習
subcategory: 最適化基礎
complexity: O(値の数)
summary: 学習中だけ、値をくじで 0 にして通さず、特定の部品に頼りすぎない、ばらばらに役立つ特徴を学ばせる。
---

## 概要

大きなネットワークは、部品どうしが「この相手がいるから間違いを直してもらえる」とかみ合いすぎて、初めて見るデータに弱くなる。2012 年、ヒントンたちは、毎回くじで半分を休ませると、これを防げることを示した。たくさんの小さなネットワークの平均を取るのと似た効き目がある。

## 仕組み

1. 部品ごとに、残す確率 p でくじを引く
2. 外れた部品の値を 0 にする
3. 残った値を 1 ÷ p 倍して、合計の大きさを保つ
4. 使うときは、全部の部品をそのまま使う

## 特性・トレードオフ

- **目安**: 残す確率は、中の層で 0.5、入り口で 0.8 ほど
- **注意**: バッチ正規化と一緒に使うと、効き目がぶつかることがある

## 実装例

`dropout([4,2,6,3,5,1,7,2],0.5,40,6)` の結果は `[3.8,1.9,6.6,3,5.25,1,5.6,2.2]`(図と同じ入力)。

```python
def dropout(x: list[float], keep: float, rounds: int, seed: int) -> list[float]:
    n = len(x)
    total = [0.0] * n
    s = seed
    for t in range(1, rounds + 1):
        now: list[float] = []
        for i in range(n):
            s = s * 16807 % 2147483647
            v = x[i] / keep if s / 2147483647 < keep else 0.0
            now.append(v)
            total[i] += v
    out: list[float] = []
    for v in total:
        out.append(v / rounds)
    return out
```

```typescript
function dropout(x: number[], keep: number, rounds: number, seed: number): number[] {
  const n = x.length;
  const total = Array<number>(n).fill(0.0);
  let s = seed;
  for (let t = 1; t <= rounds; t++) {
    const now: number[] = [];
    for (let i = 0; i < n; i++) {
      s = (s * 16807) % 2147483647;
      const v = s / 2147483647 < keep ? x[i] / keep : 0.0;
      now.push(v);
      total[i] += v;
    }
  }
  const out: number[] = [];
  for (const v of total) {
    out.push(v / rounds);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> dropout(const std::vector<double>& x, double keep, long long rounds, long long seed) {
    long long n = (long long)x.size();
    std::vector<double> total(n, 0.0);
    long long s = seed;
    for (long long t = 1; t <= rounds; t++) {
        std::vector<double> now;
        for (long long i = 0; i < n; i++) {
            s = s * 16807 % 2147483647;
            double v = s / 2147483647.0 < keep ? x[i] / keep : 0.0;
            now.push_back(v);
            total[i] += v;
        }
    }
    std::vector<double> out;
    for (double v : total) {
        out.push_back(v / rounds);
    }
    return out;
}
```

```rust
fn dropout(x: &[f64], keep: f64, rounds: i64, seed: i64) -> Vec<f64> {
    let n = x.len() as i64;
    let mut total = vec![0.0_f64; n as usize];
    let mut s = seed;
    for t in 1..=rounds {
        let mut now: Vec<f64> = vec![];
        for i in 0..n {
            s = s * 16807 % 2147483647;
            let v = if s as f64 / 2147483647.0 < keep { x[i as usize] / keep } else { 0.0 };
            now.push(v);
            total[i as usize] += v;
        }
    }
    let mut out: Vec<f64> = vec![];
    for &v in &total {
        out.push(v / rounds as f64);
    }
    out
}
```

```csharp
static List<double> Dropout(List<double> x, double keep, long rounds, long seed)
{
    long n = x.Count;
    List<double> total = Enumerable.Repeat(0.0, (int)n).ToList();
    long s = seed;
    for (long t = 1; t <= rounds; t++)
    {
        var now = new List<double>();
        for (long i = 0; i < n; i++)
        {
            s = s * 16807 % 2147483647;
            double v = s / 2147483647.0 < keep ? x[(int)i] / keep : 0.0;
            now.Add(v);
            total[(int)i] += v;
        }
    }
    var @out = new List<double>();
    foreach (double v in total)
    {
        @out.Add(v / rounds);
    }
    return @out;
}
```

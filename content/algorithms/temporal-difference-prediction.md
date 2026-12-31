---
name: TD(0) 予測
category: 強化学習
subcategory: 価値ベース手法
complexity: "1 歩が O(1)"
summary: "1 歩進むたびに「もらった得 + 次の場所の見積もり」へ少し近づけ、最後まで待たずに価値を学ぶ。"
---

## 概要

終わってから平均を取る方法は、長い試行では学ぶのが遅い。1988 年、サットンは、天気予報を毎日直していくように「1 日後の予想」を使って今日の予想を直せばよいと示した。猿の脳のドーパミンの出方が、この「予想とのずれ」とよく似ていることが、のちに見つかっている。

## 仕組み

1. いまの場所の価値を V とする
2. 1 歩進み、得 r と次の場所の価値 V' を見る
3. V を (r + γV') に少し近づける

## 特性・トレードオフ

- **長所**: 終わりを待たずに学べる
- **弱点**: 見積もりで見積もりを直すので、初めはずれる

## 実装例

`tdPrediction(5,60,10,3)` の結果は `[0.1586,0.2852,0.4925,0.6373,0.8717]`(図と同じ入力)。

```python
def td_prediction(n: int, games: int, rate: int, seed: int) -> list[float]:
    v = [0.5] * (n + 2)
    v[0] = 0
    v[n + 1] = 0
    s = seed
    for g in range(games):
        x = (n + 1) // 2
        while x > 0 and x <= n:
            s = s * 16807 % 2147483647
            to = x - 1 if s // 1024 % 2 == 0 else x + 1
            r = 1.0 if to == n + 1 else 0.0
            d = r + v[to] - v[x]
            v[x] += d / rate
            x = to
    out: list[float] = []
    for i in range(1, n + 1):
        out.append(v[i])
    return out
```

```typescript
function tdPrediction(n: number, games: number, rate: number, seed: number): number[] {
  const v = Array<number>(n + 2).fill(0.5);
  v[0] = 0;
  v[n + 1] = 0;
  let s = seed;
  for (let g = 0; g < games; g++) {
    let x = Math.floor((n + 1) / 2);
    while (x > 0 && x <= n) {
      s = (s * 16807) % 2147483647;
      const to = Math.floor(s / 1024) % 2 === 0 ? x - 1 : x + 1;
      const r = to === n + 1 ? 1.0 : 0.0;
      const d = r + v[to] - v[x];
      v[x] += d / rate;
      x = to;
    }
  }
  const out: number[] = [];
  for (let i = 1; i <= n; i++) {
    out.push(v[i]);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> tdPrediction(long long n, long long games, long long rate, long long seed) {
    std::vector<double> v(n + 2, 0.5);
    v[0] = 0.0;
    v[n + 1] = 0.0;
    long long s = seed;
    for (long long g = 0; g < games; g++) {
        long long x = (n + 1) / 2;
        while (x > 0 && x <= n) {
            s = s * 16807 % 2147483647;
            long long to = s / 1024 % 2 == 0 ? x - 1 : x + 1;
            double r = to == n + 1 ? 1.0 : 0.0;
            double d = r + v[to] - v[x];
            v[x] += d / rate;
            x = to;
        }
    }
    std::vector<double> out;
    for (long long i = 1; i <= n; i++) {
        out.push_back(v[i]);
    }
    return out;
}
```

```rust
fn td_prediction(n: i64, games: i64, rate: i64, seed: i64) -> Vec<f64> {
    let mut v = vec![0.5_f64; (n + 2) as usize];
    v[0] = 0.0;
    v[(n + 1) as usize] = 0.0;
    let mut s = seed;
    for g in 0..games {
        let mut x = (n + 1) / 2;
        while x > 0 && x <= n {
            s = s * 16807 % 2147483647;
            let to = if s / 1024 % 2 == 0 { x - 1 } else { x + 1 };
            let r = if to == n + 1 { 1.0 } else { 0.0 };
            let d = r + v[to as usize] - v[x as usize];
            v[x as usize] += d / rate as f64;
            x = to;
        }
    }
    let mut out: Vec<f64> = vec![];
    for i in 1..=n {
        out.push(v[i as usize]);
    }
    out
}
```

```csharp
static List<double> TdPrediction(long n, long games, long rate, long seed)
{
    List<double> v = Enumerable.Repeat(0.5, (int)(n + 2)).ToList();
    v[0] = 0.0;
    v[(int)(n + 1)] = 0.0;
    long s = seed;
    for (long g = 0; g < games; g++)
    {
        long x = (n + 1) / 2;
        while (x > 0 && x <= n)
        {
            s = s * 16807 % 2147483647;
            long to = s / 1024 % 2 == 0 ? x - 1 : x + 1;
            double r = to == n + 1 ? 1.0 : 0.0;
            double d = r + v[(int)to] - v[(int)x];
            v[(int)x] += d / rate;
            x = to;
        }
    }
    var @out = new List<double>();
    for (long i = 1; i <= n; i++)
    {
        @out.Add(v[(int)i]);
    }
    return @out;
}
```

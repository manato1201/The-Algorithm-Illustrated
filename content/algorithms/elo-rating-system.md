---
name: イロレーティング
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: "1 試合が O(1)"
summary: "2 人の点の差から勝つ確率を予想し、予想と結果の差の分だけ点を動かして、強さを数字にする。"
---

## 概要

物理学者のイロは、チェスの強さを公平に表す方法を考え、1960 年にアメリカの連盟が取り入れた。強い人に勝てば大きく増え、弱い人に勝っても少ししか増えない。今では将棋、サッカー、対戦ゲームの組み合わせ、AI の比較にまで使われている。

## 仕組み

1. 点の差から、勝つ見こみ E = 1 ÷ (1 + 10^(差 ÷ 400)) を求める
2. 勝てば 1、負ければ 0 として、結果 − E を計算する
3. K 倍して点に足す。相手は同じだけ減る

## 特性・トレードオフ

- **性質**: 差が 400 あると、強い方が約 91% 勝つ
- **発展**: 点の確かさも持つグリコ、組で戦えるトゥルースキル

## 実装例

`elo([1500,1500,1500,1500],[[0,1],[0,2],[3,1],[0,3],[2,3],[1,2],[0,1],[3,2]],40)` の結果は `[1573.4927,1467.7113,1459.8245,1498.9715]`(図と同じ入力)。

```python
import math

def elo(start: list[int], games: list[list[int]], k: int) -> list[float]:
    r: list[float] = []
    for s in start:
        r.append(s + 0.0)
    for win, lose in games:
        e = 1 / (1 + math.pow(10.0, (r[lose] - r[win]) / 400))
        d = k * (1 - e)
        r[win] += d
        r[lose] -= d
    return r
```

```typescript
function elo(start: number[], games: number[][], k: number): number[] {
  const r: number[] = [];
  for (const s of start) {
    r.push(s + 0.0);
  }
  for (const [win, lose] of games) {
    const e = 1 / (1 + Math.pow(10.0, (r[lose] - r[win]) / 400));
    const d = k * (1 - e);
    r[win] += d;
    r[lose] -= d;
  }
  return r;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> elo(const std::vector<int>& start, const std::vector<std::vector<int>>& games, int k) {
    std::vector<double> r;
    for (int s : start) {
        r.push_back(s + 0.0);
    }
    for (const auto& item : games) {
        int win = item[0], lose = item[1];
        double e = 1 / (1 + std::pow(10.0, (r[lose] - r[win]) / 400));
        double d = k * (1 - e);
        r[win] += d;
        r[lose] -= d;
    }
    return r;
}
```

```rust
fn elo(start: &[i32], games: &[Vec<i32>], k: i32) -> Vec<f64> {
    let mut r: Vec<f64> = vec![];
    for &s in start {
        r.push(s as f64 + 0.0);
    }
    for item in games {
        let (win, lose) = (item[0], item[1]);
        let e = 1.0 / (1.0 + 10.0_f64.powf((r[lose as usize] - r[win as usize]) / 400.0));
        let d = k as f64 * (1.0 - e);
        r[win as usize] += d;
        r[lose as usize] -= d;
    }
    r
}
```

```csharp
static List<double> Elo(List<int> start, List<List<int>> games, int k)
{
    var r = new List<double>();
    foreach (int s in start)
    {
        r.Add(s + 0.0);
    }
    foreach (var item in games)
    {
        int win = item[0], lose = item[1];
        double e = 1 / (1 + Math.Pow(10.0, (r[lose] - r[win]) / 400));
        double d = k * (1 - e);
        r[win] += d;
        r[lose] -= d;
    }
    return r;
}
```

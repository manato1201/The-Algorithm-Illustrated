---
name: SIR モデル
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(歩数)
summary: 人を「まだ・感染中・治った」の 3 つに分け、流行の山がどうできるかを計算する。
---

## 概要

1927 年、ケルマックとマッケンドリックは、流行がなぜ全員にかかる前に終わるのかを、簡単な式で説明した。治った人が増えて、感染中の人が次にうつす相手に出会えなくなるからだ。1 人が何人にうつすかで、流行の山の高さが決まる。

## 仕組み

1. まだの人と感染中の人が出会う数に比例して、感染が広がる
2. 感染中の人は、決まった割合で治る
3. 3 つの人数を、少しずつ進めて計算する

## 特性・トレードオフ

- **基本再生産数**: うつす速さ ÷ 治る速さ。1 より大きいと流行する
- **対策の意味**: うつす速さを下げると、山が低く、遅くなる

## 実装例

`sir(0.5,0.15,60)` の結果は `[[99,1,0],[98.505,1.345,0.15],[97.8426,1.8057,0.3518],[96.9592,2.4182,0.6226],[95.7868,3.2278,0.9853],[94.2409,4.2896,1.4695],[92.2197,5.6674,2.1129],…`(図と同じ入力)。

```python
def sir(spread: float, heal: float, days: int) -> list[list[float]]:
    s = 99.0
    i = 1.0
    r = 0.0
    out = [[s, i, r]]
    for t in range(1, days + 1):
        sick = spread * s * i / 100
        well = heal * i
        s -= sick
        i += sick - well
        r += well
        out.append([s, i, r])
    return out
```

```typescript
function sir(spread: number, heal: number, days: number): number[][] {
  let s = 99.0;
  let i = 1.0;
  let r = 0.0;
  const out: number[][] = [[s, i, r]];
  for (let t = 1; t <= days; t++) {
    const sick = spread * s * i / 100;
    const well = heal * i;
    s -= sick;
    i += sick - well;
    r += well;
    out.push([s, i, r]);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<double>> sir(double spread, double heal, int days) {
    double s = 99.0;
    double i = 1.0;
    double r = 0.0;
    std::vector<std::vector<double>> out = {std::vector<double>{s, i, r}};
    for (int t = 1; t <= days; t++) {
        double sick = spread * s * i / 100;
        double well = heal * i;
        s -= sick;
        i += sick - well;
        r += well;
        out.push_back(std::vector<double>{s, i, r});
    }
    return out;
}
```

```rust
fn sir(spread: f64, heal: f64, days: i32) -> Vec<Vec<f64>> {
    let mut s: f64 = 99.0;
    let mut i: f64 = 1.0;
    let mut r: f64 = 0.0;
    let mut out: Vec<Vec<f64>> = vec![vec![s, i, r]];
    for t in 1..=days {
        let sick = spread * s * i / 100.0;
        let well = heal * i;
        s -= sick;
        i += sick - well;
        r += well;
        out.push(vec![s, i, r]);
    }
    out
}
```

```csharp
static List<List<double>> Sir(double spread, double heal, int days)
{
    double s = 99.0;
    double i = 1.0;
    double r = 0.0;
    var @out = new List<List<double>> { new List<double> { s, i, r } };
    for (int t = 1; t <= days; t++)
    {
        double sick = spread * s * i / 100;
        double well = heal * i;
        s -= sick;
        i += sick - well;
        r += well;
        @out.Add(new List<double> { s, i, r });
    }
    return @out;
}
```

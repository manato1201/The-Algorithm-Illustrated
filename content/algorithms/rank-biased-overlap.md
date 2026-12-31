---
name: 順位のかたより付き重なり(RBO)
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O(見る深さ)
summary: "2 つの順位表を上から見て、上の方の一致ほど重く数え、長さや中身が違っても似ている度合いを 1 つの数にする。"
---

## 概要

2 つの検索の結果がどれだけ似ているかを知りたい。よく使われる順位の相関は、同じ品が全部そろっていないと計算できず、1 位の違いも 100 位の違いも同じに扱う。2010 年、ウェバーたちは「人は上から見て、確率 p で次へ進む」と考え、上ほど重い比べ方を作った。

## 仕組み

1. 深さ d までの、両方に入っている品の割合を出す
2. p の (d − 1) 乗を掛けて足す
3. (1 − p) を掛けて、0〜1 に収める

## 特性・トレードオフ

- **p の意味**: 0.9 なら、上位 10 件でおよそ 86% の重みになる
- **長所**: 途中までの表でも、片方にしかない品があっても使える

## 実装例

`rbo([1,2,3,4,5,6,7],[1,3,2,8,4,9,6],0.8)` の結果は `0.6315`(図と同じ入力)。

```python
def rbo(a: list[int], b: list[int], p: float) -> float:
    total = 0.0
    w = 1.0
    for d in range(1, len(a) + 1):
        same = 0
        for i in range(d):
            for j in range(d):
                if a[i] == b[j]:
                    same += 1
        total += w * same / d
        w *= p
    return (1 - p) * total
```

```typescript
function rbo(a: number[], b: number[], p: number): number {
  let total = 0.0;
  let w = 1.0;
  for (let d = 1; d <= a.length; d++) {
    let same = 0;
    for (let i = 0; i < d; i++) {
      for (let j = 0; j < d; j++) {
        if (a[i] === b[j]) {
          same++;
        }
      }
    }
    total += w * same / d;
    w *= p;
  }
  return (1 - p) * total;
}
```

```cpp
#include <vector>

double rbo(const std::vector<int>& a, const std::vector<int>& b, double p) {
    double total = 0.0;
    double w = 1.0;
    for (int d = 1; d <= (int)a.size(); d++) {
        int same = 0;
        for (int i = 0; i < d; i++) {
            for (int j = 0; j < d; j++) {
                if (a[i] == b[j]) {
                    same++;
                }
            }
        }
        total += w * same / d;
        w *= p;
    }
    return (1 - p) * total;
}
```

```rust
fn rbo(a: &[i32], b: &[i32], p: f64) -> f64 {
    let mut total: f64 = 0.0;
    let mut w: f64 = 1.0;
    for d in 1..=a.len() as i32 {
        let mut same: i32 = 0;
        for i in 0..d {
            for j in 0..d {
                if a[i as usize] == b[j as usize] {
                    same += 1;
                }
            }
        }
        total += w * same as f64 / d as f64;
        w *= p;
    }
    (1.0 - p) * total
}
```

```csharp
static double Rbo(List<int> a, List<int> b, double p)
{
    double total = 0.0;
    double w = 1.0;
    for (int d = 1; d <= a.Count; d++)
    {
        int same = 0;
        for (int i = 0; i < d; i++)
        {
            for (int j = 0; j < d; j++)
            {
                if (a[i] == b[j])
                {
                    same++;
                }
            }
        }
        total += w * same / d;
        w *= p;
    }
    return (1 - p) * total;
}
```

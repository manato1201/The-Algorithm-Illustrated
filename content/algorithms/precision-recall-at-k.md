---
name: 上位 k 件の適合率と再現率
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O(k)
summary: 検索結果の上から k 件で、「当たりの割合」と「見つけた割合」を測る。
---

## 概要

検索の良し悪しを言葉で言い合っても決まらない。1950 年代の実験で、出したものがどれだけ正しいか(適合率)と、正しいものをどれだけ出せたか(再現率)の 2 つに分けて測るようになった。片方を上げると、もう片方が下がりやすい。

## 仕組み

1. 検索結果を上から 1 件ずつ見る
2. 当たりを数え、出した件数で割ると適合率
3. 正しい文書の全体数で割ると再現率

## 特性・トレードオフ

- **読む人は上しか見ない**: だから上位 k 件で測る
- **まとめる**: 2 つの調和平均が F1

## 実装例

`precisionRecall([1,0,1,1,0,0,1,0],5)` の結果は `[[1,0.2],[0.5,0.2],[0.6667,0.4],[0.75,0.6],[0.6,0.6],[0.5,0.6],[0.5714,0.8],[0.5,0.8]]`(図と同じ入力)。

```python
def precision_recall(hit: list[int], total: int) -> list[list[float]]:
    out: list[list[float]] = []
    good = 0
    for k in range(len(hit)):
        good += hit[k]
        out.append([good / (k + 1), good / total])
    return out
```

```typescript
function precisionRecall(hit: number[], total: number): number[][] {
  const out: number[][] = [];
  let good = 0;
  for (let k = 0; k < hit.length; k++) {
    good += hit[k];
    out.push([good / (k + 1), good / total]);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<double>> precisionRecall(const std::vector<int>& hit, int total) {
    std::vector<std::vector<double>> out;
    int good = 0;
    for (int k = 0; k < (int)hit.size(); k++) {
        good += hit[k];
        out.push_back(std::vector<double>{(double)good / (k + 1), (double)good / total});
    }
    return out;
}
```

```rust
fn precision_recall(hit: &[i32], total: i32) -> Vec<Vec<f64>> {
    let mut out: Vec<Vec<f64>> = vec![];
    let mut good: i32 = 0;
    for k in 0..hit.len() as i32 {
        good += hit[k as usize];
        out.push(vec![good as f64 / (k + 1) as f64, good as f64 / total as f64]);
    }
    out
}
```

```csharp
static List<List<double>> PrecisionRecall(List<int> hit, int total)
{
    var @out = new List<List<double>>();
    int good = 0;
    for (int k = 0; k < hit.Count; k++)
    {
        good += hit[k];
        @out.Add(new List<double> { (double)good / (k + 1), (double)good / total });
    }
    return @out;
}
```

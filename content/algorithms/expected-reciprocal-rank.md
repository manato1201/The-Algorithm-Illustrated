---
name: 期待逆順位(ERR)
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O(k)
summary: 上から読んで「満足したらやめる」人を考えて、結果の並びを採点する。
---

## 概要

よい結果が 1 位にあれば、2 位以降がどれだけよくてもほとんど読まれない。NDCG は、前の結果で満足したかどうかを考えない。満足してやめる確率を順に掛けていけば、実際の読まれ方に近い点数になる(2009 年)。

## 仕組み

1. 評価の段階から、その結果で満足する確率を決める
2. そこまで読み進む確率 × 満足する確率 ÷ 順位 を足す
3. 読み進む確率に(1 − 満足する確率)を掛けて次へ

## 特性・トレードオフ

- **満足の確率**: (2^評価 − 1) ÷ 2^最高評価
- **使いどころ**: ウェブ検索の採点

## 実装例

`err([3,2,0,3,1],3)` の結果は `0.9158`(図と同じ入力)。

```python
def err(grade: list[int], top: int) -> float:
    reach = 1.0
    score = 0.0
    for i in range(len(grade)):
        stop = ((1 << grade[i]) - 1) / (1 << top)
        score += reach * stop / (i + 1)
        reach *= 1 - stop
    return score
```

```typescript
function err(grade: number[], top: number): number {
  let reach = 1.0;
  let score = 0.0;
  for (let i = 0; i < grade.length; i++) {
    const stop = ((1 << grade[i]) - 1) / (1 << top);
    score += reach * stop / (i + 1);
    reach *= 1 - stop;
  }
  return score;
}
```

```cpp
#include <vector>

double err(const std::vector<int>& grade, int top) {
    double reach = 1.0;
    double score = 0.0;
    for (int i = 0; i < (int)grade.size(); i++) {
        double stop = (double)((1 << grade[i]) - 1) / (1 << top);
        score += reach * stop / (i + 1);
        reach *= 1 - stop;
    }
    return score;
}
```

```rust
fn err(grade: &[i32], top: i32) -> f64 {
    let mut reach: f64 = 1.0;
    let mut score: f64 = 0.0;
    for i in 0..grade.len() as i32 {
        let stop = ((1 << grade[i as usize]) - 1) as f64 / (1 << top) as f64;
        score += reach * stop / (i + 1) as f64;
        reach *= 1.0 - stop;
    }
    score
}
```

```csharp
static double Err(List<int> grade, int top)
{
    double reach = 1.0;
    double score = 0.0;
    for (int i = 0; i < grade.Count; i++)
    {
        double stop = (double)((1 << grade[i]) - 1) / (1 << top);
        score += reach * stop / (i + 1);
        reach *= 1 - stop;
    }
    return score;
}
```

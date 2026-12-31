---
name: ボルダ得点
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O(人数 × 候補数)
summary: 何人かの順位表を、順位に応じた点数の合計で 1 つにまとめる。
---

## 概要

多数決では、1 位の票しか数えないので、「みんなの 2 番目」が負けてしまう。1770 年にフランスのボルダが、順位ごとに点を付けて足すことを提案した。いまは、いくつもの検索方法の結果をまとめるのにも使われる。

## 仕組み

1. 順位表ごとに、1 位に n − 1 点、2 位に n − 2 点…と付ける
2. 候補ごとに合計する
3. 合計の高い順に並べる

## 特性・トレードオフ

- **計算量**: 表をなめるだけ
- **弱点**: 勝てない候補を加えると、順位が変わることがある

## 実装例

`borda([[0,1,2,3],[0,2,1,3],[1,2,3,0],[2,1,3,0],[1,2,0,3]],4)` の結果は `[7,11,10,2]`(図と同じ入力)。

```python
def borda(votes: list[list[int]], n: int) -> list[int]:
    score = [0] * n
    for v in votes:
        for r in range(n):
            score[v[r]] += n - 1 - r
    return score
```

```typescript
function borda(votes: number[][], n: number): number[] {
  const score = Array<number>(n).fill(0);
  for (const v of votes) {
    for (let r = 0; r < n; r++) {
      score[v[r]] += n - 1 - r;
    }
  }
  return score;
}
```

```cpp
#include <vector>

std::vector<int> borda(const std::vector<std::vector<int>>& votes, int n) {
    std::vector<int> score(n, 0);
    for (const std::vector<int>& v : votes) {
        for (int r = 0; r < n; r++) {
            score[v[r]] += n - 1 - r;
        }
    }
    return score;
}
```

```rust
fn borda(votes: &[Vec<i32>], n: i32) -> Vec<i32> {
    let mut score = vec![0; n as usize];
    for v in votes {
        for r in 0..n {
            score[v[r as usize] as usize] += n - 1 - r;
        }
    }
    score
}
```

```csharp
static List<int> Borda(List<List<int>> votes, int n)
{
    List<int> score = Enumerable.Repeat(0, n).ToList();
    foreach (List<int> v in votes)
    {
        for (int r = 0; r < n; r++)
        {
            score[v[r]] += n - 1 - r;
        }
    }
    return score;
}
```

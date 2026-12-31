---
name: コンドルセの方法
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O(人数 × 候補数²)
summary: 候補を 1 対 1 で比べ、すべての相手に勝つものを選ぶ。
---

## 概要

1785 年にコンドルセが、「ほかのどの候補と比べても多数に選ばれるもの」こそ勝者だと論じた。ただし、A は B に、B は C に、C は A に勝つという、ぐるぐる回る場合があることも見つけた。順位をまとめる問題の出発点。

## 仕組み

1. 候補の組ごとに、どちらを上に置いた人が多いか数える
2. 勝った数を並べる
3. 全部に勝つ候補がいれば、それが勝者

## 特性・トレードオフ

- **計算量**: 候補の組の数 × 人数
- **回る場合**: 勝ち数や、負けの小ささで決める方法を足す

## 実装例

`condorcet([[0,1,2,3],[1,0,2,3],[1,2,0,3],[2,1,3,0],[3,1,0,2]],4)` の結果は `1`(図と同じ入力)。

```python
def condorcet(votes: list[list[int]], n: int) -> int:
    wins = [0] * n
    over = [[0] * n for _ in range(n)]
    for a in range(n):
        for b in range(a + 1, n):
            for v in votes:
                if v.index(a) < v.index(b):
                    over[a][b] += 1
                else:
                    over[b][a] += 1
            if over[a][b] > over[b][a]:
                wins[a] += 1
            else:
                wins[b] += 1
    for c in range(n):
        if wins[c] == n - 1:
            return c
    return -1
```

```typescript
function condorcet(votes: number[][], n: number): number {
  const wins = Array<number>(n).fill(0);
  const over = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let a = 0; a < n; a++) {
    for (let b = a + 1; b < n; b++) {
      for (const v of votes) {
        if (v.indexOf(a) < v.indexOf(b)) {
          over[a][b]++;
        } else {
          over[b][a]++;
        }
      }
      if (over[a][b] > over[b][a]) {
        wins[a]++;
      } else {
        wins[b]++;
      }
    }
  }
  for (let c = 0; c < n; c++) {
    if (wins[c] === n - 1) {
      return c;
    }
  }
  return -1;
}
```

```cpp
#include <algorithm>
#include <vector>

int condorcet(const std::vector<std::vector<int>>& votes, int n) {
    std::vector<int> wins(n, 0);
    std::vector<std::vector<int>> over(n, std::vector<int>(n, 0));
    for (int a = 0; a < n; a++) {
        for (int b = a + 1; b < n; b++) {
            for (const std::vector<int>& v : votes) {
                if ((int)(std::find(v.begin(), v.end(), a) - v.begin()) < (int)(std::find(v.begin(), v.end(), b) - v.begin())) {
                    over[a][b]++;
                } else {
                    over[b][a]++;
                }
            }
            if (over[a][b] > over[b][a]) {
                wins[a]++;
            } else {
                wins[b]++;
            }
        }
    }
    for (int c = 0; c < n; c++) {
        if (wins[c] == n - 1) {
            return c;
        }
    }
    return -1;
}
```

```rust
fn condorcet(votes: &[Vec<i32>], n: i32) -> i32 {
    let mut wins = vec![0; n as usize];
    let mut over = vec![vec![0; n as usize]; n as usize];
    for a in 0..n {
        for b in a + 1..n {
            for v in votes {
                if (v.iter().position(|v| *v == a).unwrap() as i32) < v.iter().position(|v| *v == b).unwrap() as i32 {
                    over[a as usize][b as usize] += 1;
                } else {
                    over[b as usize][a as usize] += 1;
                }
            }
            if over[a as usize][b as usize] > over[b as usize][a as usize] {
                wins[a as usize] += 1;
            } else {
                wins[b as usize] += 1;
            }
        }
    }
    for c in 0..n {
        if wins[c as usize] == n - 1 {
            return c;
        }
    }
    -1
}
```

```csharp
static int Condorcet(List<List<int>> votes, int n)
{
    List<int> wins = Enumerable.Repeat(0, n).ToList();
    List<List<int>> over = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    for (int a = 0; a < n; a++)
    {
        for (int b = a + 1; b < n; b++)
        {
            foreach (List<int> v in votes)
            {
                if (v.IndexOf(a) < v.IndexOf(b))
                {
                    over[a][b]++;
                }
                else
                {
                    over[b][a]++;
                }
            }
            if (over[a][b] > over[b][a])
            {
                wins[a]++;
            }
            else
            {
                wins[b]++;
            }
        }
    }
    for (int c = 0; c < n; c++)
    {
        if (wins[c] == n - 1)
        {
            return c;
        }
    }
    return -1;
}
```

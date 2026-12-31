---
name: 互いに素な疎表
category: データ構造
subcategory: 区間・累積クエリ構造
complexity: 準備 O(n log n)、質問 O(1)
summary: 重ならない 2 つの区間の答えを合わせて、足し算のような計算も O(1) で答える。
---

## 概要

疎表は区間を重ねて覆うので、最小値には使えても、和には使えない(重なりを 2 回足してしまう)。真ん中から左右に広がる累積を段ごとに用意しておくと、どの区間も「左への累積 + 右への累積」の 2 つにぴったり分かれる。

## 仕組み

1. 段 k ごとに、長さ 2ᵏ⁺¹ のかたまりの真ん中から左右へ累積を取る
2. 質問 [l, r] は、l と r の番号の、違う最上位のビットの段を見る
3. その段の l の値と r の値を合わせる

## 特性・トレードオフ

- **計算量**: 準備 O(n log n)、質問は 2 回の参照
- **使える計算**: 結合法則だけでよい(和、行列の積、余りの積)

## 実装例

`disjointTable([3,1,4,1,5,9,2,6],[[1,6],[2,3],[4,7]])` の結果は `[22,5,22]`(図と同じ入力)。

```python
def disjoint_table(a: list[int], asks: list[list[int]]) -> list[int]:
    n = len(a)
    table = [a[:]]
    half = 2
    while half < n:
        row = a[:]
        for mid in range(half, n, (2 * half)):
            for i in range(mid - 2, mid - half - 1, -1):
                row[i] += row[i + 1]
            for i in range(mid + 1, mid + half):
                row[i] += row[i - 1]
        table.append(row)
        half *= 2
    out: list[int] = []
    for l, r in asks:
        k = 0
        while (l ^ r) >> k + 1 > 0:
            k += 1
        out.append(table[k][l] + table[k][r])
    return out
```

```typescript
function disjointTable(a: number[], asks: number[][]): number[] {
  const n = a.length;
  const table: number[][] = [[...a]];
  for (let half = 2; half < n; half *= 2) {
    const row = [...a];
    for (let mid = half; mid < n; mid += 2 * half) {
      for (let i = mid - 2; i >= mid - half; i--) {
        row[i] += row[i + 1];
      }
      for (let i = mid + 1; i < mid + half; i++) {
        row[i] += row[i - 1];
      }
    }
    table.push(row);
  }
  const out: number[] = [];
  for (const [l, r] of asks) {
    let k = 0;
    while ((l ^ r) >> k + 1 > 0) {
      k++;
    }
    out.push(table[k][l] + table[k][r]);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> disjointTable(const std::vector<int>& a, const std::vector<std::vector<int>>& asks) {
    int n = (int)a.size();
    std::vector<std::vector<int>> table = {a};
    for (int half = 2; half < n; half *= 2) {
        std::vector<int> row = a;
        for (int mid = half; mid < n; mid += 2 * half) {
            for (int i = mid - 2; i >= mid - half; i--) {
                row[i] += row[i + 1];
            }
            for (int i = mid + 1; i < mid + half; i++) {
                row[i] += row[i - 1];
            }
        }
        table.push_back(row);
    }
    std::vector<int> out;
    for (const auto& item : asks) {
        int l = item[0], r = item[1];
        int k = 0;
        while ((l ^ r) >> k + 1 > 0) {
            k++;
        }
        out.push_back(table[k][l] + table[k][r]);
    }
    return out;
}
```

```rust
fn disjoint_table(a: &[i32], asks: &[Vec<i32>]) -> Vec<i32> {
    let n = a.len() as i32;
    let mut table = vec![a.to_vec()];
    let mut half: i32 = 2;
    while half < n {
        let mut row = a.to_vec();
        for mid in (half..n).step_by((2 * half) as usize) {
            for i in (mid - half..=mid - 2).rev() {
                row[i as usize] += row[(i + 1) as usize];
            }
            for i in mid + 1..mid + half {
                row[i as usize] += row[(i - 1) as usize];
            }
        }
        table.push(row.clone());
        half *= 2;
    }
    let mut out: Vec<i32> = vec![];
    for item in asks {
        let (l, r) = (item[0], item[1]);
        let mut k: i32 = 0;
        while (l ^ r) >> k + 1 > 0 {
            k += 1;
        }
        out.push(table[k as usize][l as usize] + table[k as usize][r as usize]);
    }
    out
}
```

```csharp
static List<int> DisjointTable(List<int> a, List<List<int>> asks)
{
    int n = a.Count;
    var table = new List<List<int>> { new List<int>(a) };
    for (int half = 2; half < n; half *= 2)
    {
        var row = new List<int>(a);
        for (int mid = half; mid < n; mid += 2 * half)
        {
            for (int i = mid - 2; i >= mid - half; i--)
            {
                row[i] += row[i + 1];
            }
            for (int i = mid + 1; i < mid + half; i++)
            {
                row[i] += row[i - 1];
            }
        }
        table.Add(row);
    }
    var @out = new List<int>();
    foreach (var item in asks)
    {
        int l = item[0], r = item[1];
        int k = 0;
        while ((l ^ r) >> k + 1 > 0)
        {
            k++;
        }
        @out.Add(table[k][l] + table[k][r]);
    }
    return @out;
}
```

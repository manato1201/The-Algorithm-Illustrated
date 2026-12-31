---
name: 推移閉包(行けるかどうかの表)
category: グラフ
subcategory: 連結性・順序
complexity: O(点³ ÷ 64)
summary: 「どこからどこへ行けるか」を、行ごとのビットの列の OR だけで、全部の組について求める。
---

## 概要

「この部品を変えると、どこに影響するか」を何度も聞かれるなら、行ける先の表を作っておくと速い。1960 年ごろ、ロイとウォーシャルが、途中に使ってよい点を 1 つずつ増やす方法を示した。ビットの列をまとめて OR すれば、いまの計算機では 64 倍の速さになる。

## 仕組み

1. となりへ行けるなら 1 の表を作る
2. 点 k を途中に使ってよいことにする
3. k へ行ける行に、k の行を OR で重ねる
4. 全部の k で行う

## 特性・トレードオフ

- **長所**: 1 度作れば、どの組もすぐ答えられる
- **順番の注意**: いちばん外のくり返しは、途中の点 k でなければならない

## 実装例

`closure(6,[[0,1],[1,2],[2,0],[2,3],[4,3],[3,5]])` の結果は `[47,47,47,32,40,0]`(図と同じ入力)。

```python
def closure(n: int, edges: list[list[int]]) -> list[int]:
    row = [0] * n
    for a, b in edges:
        row[a] |= 1 << b
    for k in range(n):
        for i in range(n):
            if row[i] >> k & 1 == 0:
                continue
            row[i] |= row[k]
    return row
```

```typescript
function closure(n: number, edges: number[][]): number[] {
  const row = Array<number>(n).fill(0);
  for (const [a, b] of edges) {
    row[a] |= 1 << b;
  }
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      if ((row[i] >> k & 1) === 0) {
        continue;
      }
      row[i] |= row[k];
    }
  }
  return row;
}
```

```cpp
#include <vector>

std::vector<int> closure(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> row(n, 0);
    for (const auto& item : edges) {
        int a = item[0], b = item[1];
        row[a] |= 1 << b;
    }
    for (int k = 0; k < n; k++) {
        for (int i = 0; i < n; i++) {
            if ((row[i] >> k & 1) == 0) {
                continue;
            }
            row[i] |= row[k];
        }
    }
    return row;
}
```

```rust
fn closure(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut row = vec![0; n as usize];
    for item in edges {
        let (a, b) = (item[0], item[1]);
        row[a as usize] |= 1 << b;
    }
    for k in 0..n {
        for i in 0..n {
            if row[i as usize] >> k & 1 == 0 {
                continue;
            }
            row[i as usize] |= row[k as usize];
        }
    }
    row
}
```

```csharp
static List<int> Closure(int n, List<List<int>> edges)
{
    List<int> row = Enumerable.Repeat(0, n).ToList();
    foreach (var item in edges)
    {
        int a = item[0], b = item[1];
        row[a] |= 1 << b;
    }
    for (int k = 0; k < n; k++)
    {
        for (int i = 0; i < n; i++)
        {
            if ((row[i] >> k & 1) == 0)
            {
                continue;
            }
            row[i] |= row[k];
        }
    }
    return row;
}
```

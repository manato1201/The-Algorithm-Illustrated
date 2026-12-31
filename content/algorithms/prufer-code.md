---
name: プリューファー列
category: グラフ
subcategory: 最小全域木
complexity: O(n log n)(工夫で O(n))
summary: 名前のついた木を、長さ n−2 の数の列に置きかえる。
---

## 概要

n 個の点を結ぶ木は何通りあるか。答えは n の n−2 乗(ケイリーの公式)。1918 年にプリューファーが、木と「長さ n−2 の列」を 1 対 1 に結びつけて証明した。木をでたらめに 1 つ選ぶときにも、数列を選んで戻せばよい。

## 仕組み

1. いちばん番号の小さい葉を探す
2. その隣の番号を書き出し、葉を取り除く
3. 点が 2 つになるまで繰り返す

## 特性・トレードオフ

- **列の意味**: 点 v が出てくる回数は、つながる辺の数 − 1
- **戻し方**: 列に出てこない最小の番号を、先頭の番号とつなぐのを繰り返す
- **応用**: 偏りのないランダムな木を作る

## 実装例

`pruferCode(7,[[0,3],[1,3],[2,3],[3,4],[4,5],[5,6]])` の結果は `[3,3,3,4,5]`(図と同じ入力)。

```python
def prufer_code(n: int, edges: list[list[int]]) -> list[int]:
    deg = [0] * n
    gone = [0] * n
    out: list[int] = []
    for a, b in edges:
        deg[a] += 1
        deg[b] += 1
    for step in range(n - 2):
        leaf = 0
        while deg[leaf] != 1 or gone[leaf] == 1:
            leaf += 1
        next_ = -1
        for a, b in edges:
            if a == leaf and gone[b] == 0:
                next_ = b
            if b == leaf and gone[a] == 0:
                next_ = a
        out.append(next_)
        gone[leaf] = 1
        deg[next_] -= 1
    return out
```

```typescript
function pruferCode(n: number, edges: number[][]): number[] {
  const deg = Array<number>(n).fill(0);
  const gone = Array<number>(n).fill(0);
  const out: number[] = [];
  for (const [a, b] of edges) {
    deg[a]++;
    deg[b]++;
  }
  for (let step = 0; step < n - 2; step++) {
    let leaf = 0;
    while (deg[leaf] !== 1 || gone[leaf] === 1) {
      leaf++;
    }
    let next = -1;
    for (const [a, b] of edges) {
      if (a === leaf && gone[b] === 0) {
        next = b;
      }
      if (b === leaf && gone[a] === 0) {
        next = a;
      }
    }
    out.push(next);
    gone[leaf] = 1;
    deg[next]--;
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> pruferCode(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> deg(n, 0);
    std::vector<int> gone(n, 0);
    std::vector<int> out;
    for (const auto& item : edges) {
        int a = item[0], b = item[1];
        deg[a]++;
        deg[b]++;
    }
    for (int step = 0; step < n - 2; step++) {
        int leaf = 0;
        while (deg[leaf] != 1 || gone[leaf] == 1) {
            leaf++;
        }
        int next = -1;
        for (const auto& item2 : edges) {
            int a = item2[0], b = item2[1];
            if (a == leaf && gone[b] == 0) {
                next = b;
            }
            if (b == leaf && gone[a] == 0) {
                next = a;
            }
        }
        out.push_back(next);
        gone[leaf] = 1;
        deg[next]--;
    }
    return out;
}
```

```rust
fn prufer_code(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut deg = vec![0; n as usize];
    let mut gone = vec![0; n as usize];
    let mut out: Vec<i32> = vec![];
    for item in edges {
        let (a, b) = (item[0], item[1]);
        deg[a as usize] += 1;
        deg[b as usize] += 1;
    }
    for step in 0..n - 2 {
        let mut leaf: i32 = 0;
        while deg[leaf as usize] != 1 || gone[leaf as usize] == 1 {
            leaf += 1;
        }
        let mut next: i32 = -1;
        for item in edges {
            let (a, b) = (item[0], item[1]);
            if a == leaf && gone[b as usize] == 0 {
                next = b;
            }
            if b == leaf && gone[a as usize] == 0 {
                next = a;
            }
        }
        out.push(next);
        gone[leaf as usize] = 1;
        deg[next as usize] -= 1;
    }
    out
}
```

```csharp
static List<int> PruferCode(int n, List<List<int>> edges)
{
    List<int> deg = Enumerable.Repeat(0, n).ToList();
    List<int> gone = Enumerable.Repeat(0, n).ToList();
    var @out = new List<int>();
    foreach (var item in edges)
    {
        int a = item[0], b = item[1];
        deg[a]++;
        deg[b]++;
    }
    for (int step = 0; step < n - 2; step++)
    {
        int leaf = 0;
        while (deg[leaf] != 1 || gone[leaf] == 1)
        {
            leaf++;
        }
        int next = -1;
        foreach (var item2 in edges)
        {
            int a = item2[0], b = item2[1];
            if (a == leaf && gone[b] == 0)
            {
                next = b;
            }
            if (b == leaf && gone[a] == 0)
            {
                next = a;
            }
        }
        @out.Add(next);
        gone[leaf] = 1;
        deg[next]--;
    }
    return @out;
}
```

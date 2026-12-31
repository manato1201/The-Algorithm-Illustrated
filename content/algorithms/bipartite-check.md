---
name: 二部グラフの判定
category: グラフ
subcategory: 連結性・順序
complexity: O(V + E)
summary: 隣どうしが必ず違う色になるように、2 色で塗れるかを調べる。
---

## 概要

けんかする相手どうしを 2 つの部屋に分けられるか。1 人の部屋を決めれば、つながる人の部屋は全部決まってしまうので、順に塗っていくだけでよい。塗れないときは、必ず奇数の長さの輪がある。

## 仕組み

1. まだ塗っていない点を選び、0 の色で塗る
2. つながる点を、反対の色で塗る
3. もう塗ってある点が同じ色なら、塗り分けられない

## 特性・トレードオフ

- **計算量**: O(V + E)
- **塗れない証拠**: 奇数の長さの輪を見せればよい
- **使いどころ**: 二部マッチングの前の確認、対立の分け方

## 実装例

`twoColor(7,[[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[2,6]])` の結果は `[0,1,0,1,0,1,1]`(図と同じ入力)。

```python
def two_color(n: int, edges: list[list[int]]) -> list[int]:
    color = [-1] * n
    for s in range(n):
        if color[s] >= 0:
            continue
        color[s] = 0
        queue = [s]
        while len(queue) > 0:
            v = queue.pop(0)
            for a, b in edges:
                if a != v and b != v:
                    continue
                to = b if a == v else a
                if color[to] == color[v]:
                    return []
                if color[to] < 0:
                    color[to] = 1 - color[v]
                    queue.append(to)
    return color
```

```typescript
function twoColor(n: number, edges: number[][]): number[] {
  const color = Array<number>(n).fill(-1);
  for (let s = 0; s < n; s++) {
    if (color[s] >= 0) {
      continue;
    }
    color[s] = 0;
    const queue: number[] = [s];
    while (queue.length > 0) {
      const v = queue.shift()!;
      for (const [a, b] of edges) {
        if (a !== v && b !== v) {
          continue;
        }
        const to = a === v ? b : a;
        if (color[to] === color[v]) {
          return [];
        }
        if (color[to] < 0) {
          color[to] = 1 - color[v];
          queue.push(to);
        }
      }
    }
  }
  return color;
}
```

```cpp
#include <vector>

std::vector<int> twoColor(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> color(n, -1);
    for (int s = 0; s < n; s++) {
        if (color[s] >= 0) {
            continue;
        }
        color[s] = 0;
        std::vector<int> queue = {s};
        while ((int)queue.size() > 0) {
            int v = queue.front();
            queue.erase(queue.begin());
            for (const auto& item : edges) {
                int a = item[0], b = item[1];
                if (a != v && b != v) {
                    continue;
                }
                int to = a == v ? b : a;
                if (color[to] == color[v]) {
                    return std::vector<int>{};
                }
                if (color[to] < 0) {
                    color[to] = 1 - color[v];
                    queue.push_back(to);
                }
            }
        }
    }
    return color;
}
```

```rust
fn two_color(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut color = vec![-1; n as usize];
    for s in 0..n {
        if color[s as usize] >= 0 {
            continue;
        }
        color[s as usize] = 0;
        let mut queue = vec![s];
        while queue.len() as i32 > 0 {
            let v = queue.remove(0);
            for item in edges {
                let (a, b) = (item[0], item[1]);
                if a != v && b != v {
                    continue;
                }
                let to = if a == v { b } else { a };
                if color[to as usize] == color[v as usize] {
                    return vec![];
                }
                if color[to as usize] < 0 {
                    color[to as usize] = 1 - color[v as usize];
                    queue.push(to);
                }
            }
        }
    }
    color
}
```

```csharp
static List<int> TwoColor(int n, List<List<int>> edges)
{
    List<int> color = Enumerable.Repeat(-1, n).ToList();
    for (int s = 0; s < n; s++)
    {
        if (color[s] >= 0)
        {
            continue;
        }
        color[s] = 0;
        var queue = new List<int> { s };
        while (queue.Count > 0)
        {
            int v = queue[0];
            queue.RemoveAt(0);
            foreach (var item in edges)
            {
                int a = item[0], b = item[1];
                if (a != v && b != v)
                {
                    continue;
                }
                int to = a == v ? b : a;
                if (color[to] == color[v])
                {
                    return new List<int>();
                }
                if (color[to] < 0)
                {
                    color[to] = 1 - color[v];
                    queue.Add(to);
                }
            }
        }
    }
    return color;
}
```

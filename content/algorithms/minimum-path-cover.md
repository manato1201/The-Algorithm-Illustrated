---
name: DAG の最小パス被覆
category: グラフ
subcategory: 最大流・マッチング
complexity: O(VE)
summary: すべての点を通るのに必要な道の最小の本数を、二部マッチングで求める。
---

## 概要

「この配送を全部こなすのに、車は何台要るか」。配送を点、続けて回れる組を辺とすれば、点を重ならない道で覆う問題になる。最初は点の数だけ道があり、「次へつなぐ」たびに 1 本減るので、つなぐ数を最大にすればよい。

## 仕組み

1. 各点を「出る側」と「入る側」の 2 つに分ける
2. 辺 a → b を、出る側の a と入る側の b の間に張る
3. 二部マッチングを最大にする
4. 点の数 − 組の数が、道の最小の本数

## 特性・トレードオフ

- **計算量**: 二部マッチングと同じ
- **関係**: 先に推移的な辺を足しておくと、互いに比べられない点の最大の数と等しくなる(ディルワースの定理)
- **条件**: 輪のないグラフに限る

## 実装例

`minPathCover(6,[[0,1],[0,2],[1,3],[2,3],[2,4],[3,5]])` の結果は `2`(図と同じ入力)。

```python
def connect(v: int, edges: list[list[int]], before: list[int], seen: list[int]) -> bool:
    for a, b in edges:
        if a != v or seen[b] == 1:
            continue
        seen[b] = 1
        if before[b] < 0 or connect(before[b], edges, before, seen):
            before[b] = v
            return True
    return False


def min_path_cover(n: int, edges: list[list[int]]) -> int:
    before = [-1] * n
    paths = n
    for v in range(n):
        seen = [0] * n
        linked = connect(v, edges, before, seen)
        if linked:
            paths -= 1
    return paths
```

```typescript
function connect(v: number, edges: number[][], before: number[], seen: number[]): boolean {
  for (const [a, b] of edges) {
    if (a !== v || seen[b] === 1) {
      continue;
    }
    seen[b] = 1;
    if (before[b] < 0 || connect(before[b], edges, before, seen)) {
      before[b] = v;
      return true;
    }
  }
  return false;
}

function minPathCover(n: number, edges: number[][]): number {
  const before = Array<number>(n).fill(-1);
  let paths = n;
  for (let v = 0; v < n; v++) {
    const seen = Array<number>(n).fill(0);
    const linked = connect(v, edges, before, seen);
    if (linked) {
      paths--;
    }
  }
  return paths;
}
```

```cpp
#include <vector>

bool connect(int v, const std::vector<std::vector<int>>& edges, std::vector<int>& before, std::vector<int>& seen) {
    for (const auto& item : edges) {
        int a = item[0], b = item[1];
        if (a != v || seen[b] == 1) {
            continue;
        }
        seen[b] = 1;
        if (before[b] < 0 || connect(before[b], edges, before, seen)) {
            before[b] = v;
            return true;
        }
    }
    return false;
}

int minPathCover(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> before(n, -1);
    int paths = n;
    for (int v = 0; v < n; v++) {
        std::vector<int> seen(n, 0);
        bool linked = connect(v, edges, before, seen);
        if (linked) {
            paths--;
        }
    }
    return paths;
}
```

```rust
fn connect(v: i32, edges: &[Vec<i32>], before: &mut Vec<i32>, seen: &mut Vec<i32>) -> bool {
    for item in edges {
        let (a, b) = (item[0], item[1]);
        if a != v || seen[b as usize] == 1 {
            continue;
        }
        seen[b as usize] = 1;
        if before[b as usize] < 0 || { let v_now = before[b as usize]; connect(v_now, edges, before, seen) } {
            before[b as usize] = v;
            return true;
        }
    }
    false
}

fn min_path_cover(n: i32, edges: &[Vec<i32>]) -> i32 {
    let mut before = vec![-1; n as usize];
    let mut paths = n;
    for v in 0..n {
        let mut seen = vec![0; n as usize];
        let linked = connect(v, edges, &mut before, &mut seen);
        if linked {
            paths -= 1;
        }
    }
    paths
}
```

```csharp
static bool Connect(int v, List<List<int>> edges, List<int> before, List<int> seen)
{
    foreach (var item in edges)
    {
        int a = item[0], b = item[1];
        if (a != v || seen[b] == 1)
        {
            continue;
        }
        seen[b] = 1;
        if (before[b] < 0 || Connect(before[b], edges, before, seen))
        {
            before[b] = v;
            return true;
        }
    }
    return false;
}

static int MinPathCover(int n, List<List<int>> edges)
{
    List<int> before = Enumerable.Repeat(-1, n).ToList();
    int paths = n;
    for (int v = 0; v < n; v++)
    {
        List<int> seen = Enumerable.Repeat(0, n).ToList();
        bool linked = Connect(v, edges, before, seen);
        if (linked)
        {
            paths--;
        }
    }
    return paths;
}
```

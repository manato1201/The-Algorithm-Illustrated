---
name: 彩色多項式(削除と縮約)
category: グラフ
subcategory: 連結性・順序
complexity: O(2^辺)
summary: となりを違う色にする塗り方が、k 色で何通りあるかを、「辺を消した図」と「2 点を 1 つに縮めた図」の差で求める。
---

## 概要

1912 年、バーコフは、4 色あればどんな地図も塗り分けられるかという難問に挑むため、塗り方の数を k の式で表すことを考えた。難問は解けなかったが、この式と「消す・縮める」の考え方は残り、いまは結び目の理論や、物理の相転移の研究にもつながっている。

## 仕組み

1. 辺を 1 本選ぶ
2. 消した図の塗り方から、その 2 点が同じ色になる塗り方(縮めた図)を引く
3. 辺がなくなったら、k の点の数乗

## 特性・トレードオフ

- **計算量**: 辺が増えるたびに 2 倍。大きな図には向かない
- **読み取れること**: 値が 0 でない最小の k が、必要な色の数

## 実装例

`chromatic(4,[[0,1],[1,2],[2,0],[2,3]],3)` の結果は `12`(図と同じ入力)。

```python
def colorings(n: int, edges: list[list[int]], k: int, log: list[int]) -> int:
    if len(edges) == 0:
        all = 1
        for i in range(n):
            all *= k
        log.append(all)
        return all
    a = edges[0][0]
    b = edges[0][1]
    cut: list[list[int]] = []
    join: list[list[int]] = []
    seen: list[int] = []
    lo = min(a, b)
    hi = max(a, b)
    for i in range(1, len(edges)):
        cut.append([edges[i][0], edges[i][1]])
        # hi を lo に重ね、後ろの番号を 1 つ詰める
        x = lo if edges[i][0] == hi else edges[i][0]
        y = lo if edges[i][1] == hi else edges[i][1]
        if x > hi:
            x -= 1
        if y > hi:
            y -= 1
        key = min(x, y) * 10 + max(x, y)
        if x == y or key in seen:
            continue
        seen.append(key)
        join.append([x, y])
    free = colorings(n, cut, k, log)
    same = colorings(n - 1, join, k, log)
    return free - same


def chromatic(n: int, edges: list[list[int]], k: int) -> int:
    log: list[int] = []
    return colorings(n, edges, k, log)
```

```typescript
function colorings(n: number, edges: number[][], k: number, log: number[]): number {
  if (edges.length === 0) {
    let all = 1;
    for (let i = 0; i < n; i++) {
      all *= k;
    }
    log.push(all);
    return all;
  }
  const a = edges[0][0];
  const b = edges[0][1];
  const cut: number[][] = [];
  const join: number[][] = [];
  const seen: number[] = [];
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  for (let i = 1; i < edges.length; i++) {
    cut.push([edges[i][0], edges[i][1]]);
    // hi を lo に重ね、後ろの番号を 1 つ詰める
    let x = edges[i][0] === hi ? lo : edges[i][0];
    let y = edges[i][1] === hi ? lo : edges[i][1];
    if (x > hi) {
      x--;
    }
    if (y > hi) {
      y--;
    }
    const key = Math.min(x, y) * 10 + Math.max(x, y);
    if (x === y || seen.includes(key)) {
      continue;
    }
    seen.push(key);
    join.push([x, y]);
  }
  const free = colorings(n, cut, k, log);
  const same = colorings(n - 1, join, k, log);
  return free - same;
}

function chromatic(n: number, edges: number[][], k: number): number {
  const log: number[] = [];
  return colorings(n, edges, k, log);
}
```

```cpp
#include <algorithm>
#include <vector>

int colorings(int n, const std::vector<std::vector<int>>& edges, int k, std::vector<int>& log_) {
    if ((int)edges.size() == 0) {
        int all = 1;
        for (int i = 0; i < n; i++) {
            all *= k;
        }
        log_.push_back(all);
        return all;
    }
    int a = edges[0][0];
    int b = edges[0][1];
    std::vector<std::vector<int>> cut;
    std::vector<std::vector<int>> join;
    std::vector<int> seen;
    int lo = std::min(a, b);
    int hi = std::max(a, b);
    for (int i = 1; i < (int)edges.size(); i++) {
        cut.push_back(std::vector<int>{edges[i][0], edges[i][1]});
        // hi を lo に重ね、後ろの番号を 1 つ詰める
        int x = edges[i][0] == hi ? lo : edges[i][0];
        int y = edges[i][1] == hi ? lo : edges[i][1];
        if (x > hi) {
            x--;
        }
        if (y > hi) {
            y--;
        }
        int key = std::min(x, y) * 10 + std::max(x, y);
        if (x == y || std::find(seen.begin(), seen.end(), key) != seen.end()) {
            continue;
        }
        seen.push_back(key);
        join.push_back(std::vector<int>{x, y});
    }
    int free = colorings(n, cut, k, log_);
    int same = colorings(n - 1, join, k, log_);
    return free - same;
}

int chromatic(int n, const std::vector<std::vector<int>>& edges, int k) {
    std::vector<int> log_;
    return colorings(n, edges, k, log_);
}
```

```rust
fn colorings(n: i32, edges: &[Vec<i32>], k: i32, log: &mut Vec<i32>) -> i32 {
    if edges.len() as i32 == 0 {
        let mut all: i32 = 1;
        for i in 0..n {
            all *= k;
        }
        log.push(all);
        return all;
    }
    let a = edges[0][0];
    let b = edges[0][1];
    let mut cut: Vec<Vec<i32>> = vec![];
    let mut join: Vec<Vec<i32>> = vec![];
    let mut seen: Vec<i32> = vec![];
    let lo = a.min(b);
    let hi = a.max(b);
    for i in 1..edges.len() as i32 {
        cut.push(vec![edges[i as usize][0], edges[i as usize][1]]);
        // hi を lo に重ね、後ろの番号を 1 つ詰める
        let mut x = if edges[i as usize][0] == hi { lo } else { edges[i as usize][0] };
        let mut y = if edges[i as usize][1] == hi { lo } else { edges[i as usize][1] };
        if x > hi {
            x -= 1;
        }
        if y > hi {
            y -= 1;
        }
        let key = x.min(y) * 10 + x.max(y);
        if x == y || seen.contains(&key) {
            continue;
        }
        seen.push(key);
        join.push(vec![x, y]);
    }
    let free = colorings(n, &cut, k, log);
    let same = colorings(n - 1, &join, k, log);
    free - same
}

fn chromatic(n: i32, edges: &[Vec<i32>], k: i32) -> i32 {
    let mut log: Vec<i32> = vec![];
    colorings(n, edges, k, &mut log)
}
```

```csharp
static int Colorings(int n, List<List<int>> edges, int k, List<int> log)
{
    if (edges.Count == 0)
    {
        int all = 1;
        for (int i = 0; i < n; i++)
        {
            all *= k;
        }
        log.Add(all);
        return all;
    }
    int a = edges[0][0];
    int b = edges[0][1];
    var cut = new List<List<int>>();
    var join = new List<List<int>>();
    var seen = new List<int>();
    int lo = Math.Min(a, b);
    int hi = Math.Max(a, b);
    for (int i = 1; i < edges.Count; i++)
    {
        cut.Add(new List<int> { edges[i][0], edges[i][1] });
        // hi を lo に重ね、後ろの番号を 1 つ詰める
        int x = edges[i][0] == hi ? lo : edges[i][0];
        int y = edges[i][1] == hi ? lo : edges[i][1];
        if (x > hi)
        {
            x--;
        }
        if (y > hi)
        {
            y--;
        }
        int key = Math.Min(x, y) * 10 + Math.Max(x, y);
        if (x == y || seen.Contains(key))
        {
            continue;
        }
        seen.Add(key);
        join.Add(new List<int> { x, y });
    }
    int free = Colorings(n, cut, k, log);
    int same = Colorings(n - 1, join, k, log);
    return free - same;
}

static int Chromatic(int n, List<List<int>> edges, int k)
{
    var log = new List<int>();
    return Colorings(n, edges, k, log);
}
```

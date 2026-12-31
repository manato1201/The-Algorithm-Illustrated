---
name: デルタステッピング
category: グラフ
subcategory: 最短路
complexity: 並列向き(逐次で O(V + E) ほど)
summary: 距離を幅 Δ の区間に分け、同じ区間の点をまとめて広げる並列の最短路。
---

## 概要

ダイクストラ法は、点を 1 つずつ確定するので並列にしにくい。距離が近い点は一緒に処理しても、少しのやり直しで済む。幅 Δ の区間ごとに、軽い辺は繰り返し、重い辺は最後に 1 回だけ使う。GPU や大規模グラフの最短路の標準。

## 仕組み

1. 距離を Δ で割った番号のバケツに、点を入れる
2. いちばん小さいバケツの点を全部まとめて取り出す
3. 重み Δ 以下の辺で広げる。同じバケツに戻ってきたら、もう一度行う
4. バケツが空になったら、重い辺で 1 回だけ広げる

## 特性・トレードオフ

- **Δ の選び方**: 小さいとダイクストラ法に、大きいとベルマン・フォード法に近づく
- **並列にできる所**: 1 つのバケツの点は、同時に広げてよい
- **発表**: 2003 年、Meyer と Sanders

## 実装例

`deltaStepping(7,[[0,1,1],[0,2,2],[1,3,6],[2,1,1],[2,4,3],[3,5,2],[4,3,1],[4,6,7],[5,6,2]],3)` の結果は `[0,1,2,6,5,8,10]`(図と同じ入力)。

```python
def delta_stepping(n: int, edges: list[list[int]], delta: int) -> list[int]:
    dist = [10**9] * n
    settled = [0] * n
    dist[0] = 0
    b = 0
    while True:
        # まだ済んでいない点の、いちばん小さいバケツ
        b = 10**9
        for v in range(n):
            if settled[v] == 0 and dist[v] < 10**9:
                b = min(b, dist[v] // delta)
        if b == 10**9:
            break
        again = True
        while again:
            again = False
            group: list[int] = []
            for v in range(n):
                if settled[v] == 0 and dist[v] < (b + 1) * delta:
                    group.append(v)
            for u, v, w in edges:
                if w <= delta and u in group and dist[u] + w < dist[v]:
                    dist[v] = dist[u] + w
                    if dist[v] < (b + 1) * delta:
                        again = True
        last: list[int] = []
        for v in range(n):
            if settled[v] == 0 and dist[v] < (b + 1) * delta:
                last.append(v)
        for u, v, w in edges:
            if w > delta and u in last:
                dist[v] = min(dist[v], dist[u] + w)
        for v in last:
            settled[v] = 1
    return dist
```

```typescript
function deltaStepping(n: number, edges: number[][], delta: number): number[] {
  const dist = Array<number>(n).fill(1e9);
  const settled = Array<number>(n).fill(0);
  dist[0] = 0;
  let b = 0;
  while (true) {
    // まだ済んでいない点の、いちばん小さいバケツ
    b = 1e9;
    for (let v = 0; v < n; v++) {
      if (settled[v] === 0 && dist[v] < 1e9) {
        b = Math.min(b, Math.floor(dist[v] / delta));
      }
    }
    if (b === 1e9) {
      break;
    }
    let again = true;
    while (again) {
      again = false;
      const group: number[] = [];
      for (let v = 0; v < n; v++) {
        if (settled[v] === 0 && dist[v] < (b + 1) * delta) {
          group.push(v);
        }
      }
      for (const [u, v, w] of edges) {
        if (w <= delta && group.includes(u) && dist[u] + w < dist[v]) {
          dist[v] = dist[u] + w;
          if (dist[v] < (b + 1) * delta) {
            again = true;
          }
        }
      }
    }
    const last: number[] = [];
    for (let v = 0; v < n; v++) {
      if (settled[v] === 0 && dist[v] < (b + 1) * delta) {
        last.push(v);
      }
    }
    for (const [u, v, w] of edges) {
      if (w > delta && last.includes(u)) {
        dist[v] = Math.min(dist[v], dist[u] + w);
      }
    }
    for (const v of last) {
      settled[v] = 1;
    }
  }
  return dist;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> deltaStepping(int n, const std::vector<std::vector<int>>& edges, int delta) {
    std::vector<int> dist(n, 1000000000);
    std::vector<int> settled(n, 0);
    dist[0] = 0;
    int b = 0;
    while (true) {
        // まだ済んでいない点の、いちばん小さいバケツ
        b = 1000000000;
        for (int v = 0; v < n; v++) {
            if (settled[v] == 0 && dist[v] < 1000000000) {
                b = std::min(b, dist[v] / delta);
            }
        }
        if (b == 1000000000) {
            break;
        }
        bool again = true;
        while (again) {
            again = false;
            std::vector<int> group;
            for (int v = 0; v < n; v++) {
                if (settled[v] == 0 && dist[v] < (b + 1) * delta) {
                    group.push_back(v);
                }
            }
            for (const auto& item : edges) {
                int u = item[0], v = item[1], w = item[2];
                if (w <= delta && std::find(group.begin(), group.end(), u) != group.end() && dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    if (dist[v] < (b + 1) * delta) {
                        again = true;
                    }
                }
            }
        }
        std::vector<int> last;
        for (int v = 0; v < n; v++) {
            if (settled[v] == 0 && dist[v] < (b + 1) * delta) {
                last.push_back(v);
            }
        }
        for (const auto& item2 : edges) {
            int u = item2[0], v = item2[1], w = item2[2];
            if (w > delta && std::find(last.begin(), last.end(), u) != last.end()) {
                dist[v] = std::min(dist[v], dist[u] + w);
            }
        }
        for (int v : last) {
            settled[v] = 1;
        }
    }
    return dist;
}
```

```rust
fn delta_stepping(n: i32, edges: &[Vec<i32>], delta: i32) -> Vec<i32> {
    let mut dist = vec![1_000_000_000; n as usize];
    let mut settled = vec![0; n as usize];
    dist[0] = 0;
    let mut b: i32 = 0;
    loop {
        // まだ済んでいない点の、いちばん小さいバケツ
        b = 1_000_000_000;
        for v in 0..n {
            if settled[v as usize] == 0 && dist[v as usize] < 1_000_000_000 {
                b = b.min(dist[v as usize] / delta);
            }
        }
        if b == 1_000_000_000 {
            break;
        }
        let mut again = true;
        while again {
            again = false;
            let mut group: Vec<i32> = vec![];
            for v in 0..n {
                if settled[v as usize] == 0 && dist[v as usize] < (b + 1) * delta {
                    group.push(v);
                }
            }
            for item in edges {
                let (u, v, w) = (item[0], item[1], item[2]);
                if w <= delta && group.contains(&u) && dist[u as usize] + w < dist[v as usize] {
                    dist[v as usize] = dist[u as usize] + w;
                    if dist[v as usize] < (b + 1) * delta {
                        again = true;
                    }
                }
            }
        }
        let mut last: Vec<i32> = vec![];
        for v in 0..n {
            if settled[v as usize] == 0 && dist[v as usize] < (b + 1) * delta {
                last.push(v);
            }
        }
        for item in edges {
            let (u, v, w) = (item[0], item[1], item[2]);
            if w > delta && last.contains(&u) {
                dist[v as usize] = dist[v as usize].min(dist[u as usize] + w);
            }
        }
        for &v in &last {
            settled[v as usize] = 1;
        }
    }
    dist
}
```

```csharp
static List<int> DeltaStepping(int n, List<List<int>> edges, int delta)
{
    List<int> dist = Enumerable.Repeat(1_000_000_000, n).ToList();
    List<int> settled = Enumerable.Repeat(0, n).ToList();
    dist[0] = 0;
    int b = 0;
    while (true)
    {
        // まだ済んでいない点の、いちばん小さいバケツ
        b = 1_000_000_000;
        for (int v = 0; v < n; v++)
        {
            if (settled[v] == 0 && dist[v] < 1_000_000_000)
            {
                b = Math.Min(b, dist[v] / delta);
            }
        }
        if (b == 1_000_000_000)
        {
            break;
        }
        bool again = true;
        while (again)
        {
            again = false;
            var group = new List<int>();
            for (int v = 0; v < n; v++)
            {
                if (settled[v] == 0 && dist[v] < (b + 1) * delta)
                {
                    group.Add(v);
                }
            }
            foreach (var item in edges)
            {
                int u = item[0], v = item[1], w = item[2];
                if (w <= delta && group.Contains(u) && dist[u] + w < dist[v])
                {
                    dist[v] = dist[u] + w;
                    if (dist[v] < (b + 1) * delta)
                    {
                        again = true;
                    }
                }
            }
        }
        var last = new List<int>();
        for (int v = 0; v < n; v++)
        {
            if (settled[v] == 0 && dist[v] < (b + 1) * delta)
            {
                last.Add(v);
            }
        }
        foreach (var item2 in edges)
        {
            int u = item2[0], v = item2[1], w = item2[2];
            if (w > delta && last.Contains(u))
            {
                dist[v] = Math.Min(dist[v], dist[u] + w);
            }
        }
        foreach (int v in last)
        {
            settled[v] = 1;
        }
    }
    return dist;
}
```

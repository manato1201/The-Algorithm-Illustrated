---
name: k-truss 分解
category: グラフ
subcategory: 連結性・順序
complexity: O(辺^1.5)
summary: 「共通の友だちが少ない関係」から順に消していき、三角形で強く結ばれた濃いグループだけを残す。
---

## 概要

人のつながりの図から仲の良い集まりを探すとき、つながりの数だけを見る方法では、知り合いが多いだけの人も残る。2008 年、コーエンは、関係 1 本ごとに「共通の知り合いの数」を条件にすると、ずっとまとまりのよい集まりが、速い計算で取り出せることを示した。

## 仕組み

1. 辺ごとに、三角形の数(共通のとなりの数)を数える
2. k − 2 個より少ない辺を消す
3. 消したことで数が減った辺も、続けて消す
4. 消える辺がなくなったら、k を 1 増やす

## 特性・トレードオフ

- **関係**: k-truss は、必ず (k−1)-core に含まれる
- **k = 3**: どの辺も、少なくとも 1 つの三角形に入る

## 実装例

`kTruss(8,[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3],[3,4],[4,5],[4,6],[5,6],[6,7]])` の結果は `[4,4,4,4,4,4,2,3,3,3,2]`(図と同じ入力)。

```python
def k_truss(n: int, edges: list[list[int]]) -> list[int]:
    m = len(edges)
    on = [1] * m
    out = [2] * m
    left = m
    k = 3
    while left > 0:
        gone = True
        while gone:
            gone = False
            drop: list[int] = []
            for e in range(m):
                if on[e] == 0:
                    continue
                tri = 0
                for w in range(n):
                    a = 0
                    b = 0
                    for x in range(m):
                        if on[x] == 0:
                            continue
                        p = edges[x][0]
                        q = edges[x][1]
                        if p == edges[e][0] and q == w or q == edges[e][0] and p == w:
                            a = 1
                        if p == edges[e][1] and q == w or q == edges[e][1] and p == w:
                            b = 1
                    tri += a * b
                if tri < k - 2:
                    drop.append(e)
            for e in drop:
                on[e] = 0
                left -= 1
                out[e] = k - 1
                gone = True
        k += 1
    return out
```

```typescript
function kTruss(n: number, edges: number[][]): number[] {
  const m = edges.length;
  const on = Array<number>(m).fill(1);
  const out = Array<number>(m).fill(2);
  let left = m;
  let k = 3;
  while (left > 0) {
    let gone = true;
    while (gone) {
      gone = false;
      const drop: number[] = [];
      for (let e = 0; e < m; e++) {
        if (on[e] === 0) {
          continue;
        }
        let tri = 0;
        for (let w = 0; w < n; w++) {
          let a = 0;
          let b = 0;
          for (let x = 0; x < m; x++) {
            if (on[x] === 0) {
              continue;
            }
            const p = edges[x][0];
            const q = edges[x][1];
            if (p === edges[e][0] && q === w || q === edges[e][0] && p === w) {
              a = 1;
            }
            if (p === edges[e][1] && q === w || q === edges[e][1] && p === w) {
              b = 1;
            }
          }
          tri += a * b;
        }
        if (tri < k - 2) {
          drop.push(e);
        }
      }
      for (const e of drop) {
        on[e] = 0;
        left--;
        out[e] = k - 1;
        gone = true;
      }
    }
    k++;
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> kTruss(int n, const std::vector<std::vector<int>>& edges) {
    int m = (int)edges.size();
    std::vector<int> on(m, 1);
    std::vector<int> out(m, 2);
    int left = m;
    int k = 3;
    while (left > 0) {
        bool gone = true;
        while (gone) {
            gone = false;
            std::vector<int> drop;
            for (int e = 0; e < m; e++) {
                if (on[e] == 0) {
                    continue;
                }
                int tri = 0;
                for (int w = 0; w < n; w++) {
                    int a = 0;
                    int b = 0;
                    for (int x = 0; x < m; x++) {
                        if (on[x] == 0) {
                            continue;
                        }
                        int p = edges[x][0];
                        int q = edges[x][1];
                        if (p == edges[e][0] && q == w || q == edges[e][0] && p == w) {
                            a = 1;
                        }
                        if (p == edges[e][1] && q == w || q == edges[e][1] && p == w) {
                            b = 1;
                        }
                    }
                    tri += a * b;
                }
                if (tri < k - 2) {
                    drop.push_back(e);
                }
            }
            for (int e : drop) {
                on[e] = 0;
                left--;
                out[e] = k - 1;
                gone = true;
            }
        }
        k++;
    }
    return out;
}
```

```rust
fn k_truss(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let m = edges.len() as i32;
    let mut on = vec![1; m as usize];
    let mut out = vec![2; m as usize];
    let mut left = m;
    let mut k: i32 = 3;
    while left > 0 {
        let mut gone = true;
        while gone {
            gone = false;
            let mut drop: Vec<i32> = vec![];
            for e in 0..m {
                if on[e as usize] == 0 {
                    continue;
                }
                let mut tri: i32 = 0;
                for w in 0..n {
                    let mut a: i32 = 0;
                    let mut b: i32 = 0;
                    for x in 0..m {
                        if on[x as usize] == 0 {
                            continue;
                        }
                        let p = edges[x as usize][0];
                        let q = edges[x as usize][1];
                        if p == edges[e as usize][0] && q == w || q == edges[e as usize][0] && p == w {
                            a = 1;
                        }
                        if p == edges[e as usize][1] && q == w || q == edges[e as usize][1] && p == w {
                            b = 1;
                        }
                    }
                    tri += a * b;
                }
                if tri < k - 2 {
                    drop.push(e);
                }
            }
            for &e in &drop {
                on[e as usize] = 0;
                left -= 1;
                out[e as usize] = k - 1;
                gone = true;
            }
        }
        k += 1;
    }
    out
}
```

```csharp
static List<int> KTruss(int n, List<List<int>> edges)
{
    int m = edges.Count;
    List<int> on = Enumerable.Repeat(1, m).ToList();
    List<int> @out = Enumerable.Repeat(2, m).ToList();
    int left = m;
    int k = 3;
    while (left > 0)
    {
        bool gone = true;
        while (gone)
        {
            gone = false;
            var drop = new List<int>();
            for (int e = 0; e < m; e++)
            {
                if (on[e] == 0)
                {
                    continue;
                }
                int tri = 0;
                for (int w = 0; w < n; w++)
                {
                    int a = 0;
                    int b = 0;
                    for (int x = 0; x < m; x++)
                    {
                        if (on[x] == 0)
                        {
                            continue;
                        }
                        int p = edges[x][0];
                        int q = edges[x][1];
                        if (p == edges[e][0] && q == w || q == edges[e][0] && p == w)
                        {
                            a = 1;
                        }
                        if (p == edges[e][1] && q == w || q == edges[e][1] && p == w)
                        {
                            b = 1;
                        }
                    }
                    tri += a * b;
                }
                if (tri < k - 2)
                {
                    drop.Add(e);
                }
            }
            foreach (int e in drop)
            {
                on[e] = 0;
                left--;
                @out[e] = k - 1;
                gone = true;
            }
        }
        k++;
    }
    return @out;
}
```

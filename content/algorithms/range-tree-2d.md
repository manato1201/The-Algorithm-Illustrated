---
name: "2 次元の範囲木"
category: データ構造
subcategory: 空間分割構造
complexity: O(log² n)
summary: 四角い範囲に入る点の数を、「横の順の木」の節ごとに「縦の順の列」を持たせて、素早く数える。
---

## 概要

「年齢が 20〜30 で、点数が 60〜80」のような 2 つの条件を同時に満たす数を何度も聞かれる。k-d 木では、悪いと √n に比例した手間がかかる。1979 年ごろ、ベントリーたちは、木の節ごとにもう 1 つの並びを持たせる方法で、log の 2 乗まで縮めた。

## 仕組み

1. 点を横の順に並べ、半分ずつに分けた木を作る
2. それぞれの節に、中の点の縦の値を並べて持つ
3. 横の範囲を、いくつかの節で覆う
4. 節ごとに、二分探索で縦の範囲の数を出して足す

## 特性・トレードオフ

- **場所**: O(n log n)。k-d 木より多く要る
- **さらに速く**: 節の間に道しるべを張ると、log が 1 つ減る

## 実装例

`rangeCount([[1,5],[2,1],[3,7],[4,3],[5,6],[6,2],[7,4],[8,8]],2,7,3,7)` の結果は `4`(図と同じ入力)。

```python
def range_count(p: list[list[int]], x0: int, x1: int, y0: int, y1: int) -> int:
    # p は横の順に並んでいる
    n = len(p)
    node = [[] for _ in range(2 * n)]
    for i in range(n):
        node[i + n].append(p[i][1])
    for v in range(n - 1, 0, -1):
        for y in node[2 * v]:
            node[v].append(y)
        for y in node[2 * v + 1]:
            node[v].append(y)
        node[v].sort()
    count = 0
    l = x0 - 1 + n
    r = x1 + n
    while l < r:
        use: list[int] = []
        if l % 2 == 1:
            use.append(l)
            l += 1
        if r % 2 == 1:
            r -= 1
            use.append(r)
        for v in use:
            lo = 0
            while lo < len(node[v]) and node[v][lo] < y0:
                lo += 1
            hi = lo
            while hi < len(node[v]) and node[v][hi] <= y1:
                hi += 1
            count += hi - lo
        l = l // 2
        r = r // 2
    return count
```

```typescript
function rangeCount(p: number[][], x0: number, x1: number, y0: number, y1: number): number {
  // p は横の順に並んでいる
  const n = p.length;
  const node = Array.from({ length: 2 * n }, (): number[] => []);
  for (let i = 0; i < n; i++) {
    node[i + n].push(p[i][1]);
  }
  for (let v = n - 1; v > 0; v--) {
    for (const y of node[2 * v]) {
      node[v].push(y);
    }
    for (const y of node[2 * v + 1]) {
      node[v].push(y);
    }
    node[v].sort((x, y) => x - y);
  }
  let count = 0;
  let l = x0 - 1 + n;
  let r = x1 + n;
  while (l < r) {
    const use: number[] = [];
    if (l % 2 === 1) {
      use.push(l);
      l++;
    }
    if (r % 2 === 1) {
      r--;
      use.push(r);
    }
    for (const v of use) {
      let lo = 0;
      while (lo < node[v].length && node[v][lo] < y0) {
        lo++;
      }
      let hi = lo;
      while (hi < node[v].length && node[v][hi] <= y1) {
        hi++;
      }
      count += hi - lo;
    }
    l = Math.floor(l / 2);
    r = Math.floor(r / 2);
  }
  return count;
}
```

```cpp
#include <algorithm>
#include <vector>

int rangeCount(const std::vector<std::vector<int>>& p, int x0, int x1, int y0_, int y1_) {
    // p は横の順に並んでいる
    int n = (int)p.size();
    std::vector<std::vector<int>> node(2 * n);
    for (int i = 0; i < n; i++) {
        node[i + n].push_back(p[i][1]);
    }
    for (int v = n - 1; v > 0; v--) {
        for (int y : node[2 * v]) {
            node[v].push_back(y);
        }
        for (int y : node[2 * v + 1]) {
            node[v].push_back(y);
        }
        std::sort(node[v].begin(), node[v].end());
    }
    int count = 0;
    int l = x0 - 1 + n;
    int r = x1 + n;
    while (l < r) {
        std::vector<int> use;
        if (l % 2 == 1) {
            use.push_back(l);
            l++;
        }
        if (r % 2 == 1) {
            r--;
            use.push_back(r);
        }
        for (int v : use) {
            int lo = 0;
            while (lo < (int)node[v].size() && node[v][lo] < y0_) {
                lo++;
            }
            int hi = lo;
            while (hi < (int)node[v].size() && node[v][hi] <= y1_) {
                hi++;
            }
            count += hi - lo;
        }
        l = l / 2;
        r = r / 2;
    }
    return count;
}
```

```rust
fn range_count(p: &[Vec<i32>], x0: i32, x1: i32, y0: i32, y1: i32) -> i32 {
    // p は横の順に並んでいる
    let n = p.len() as i32;
    let mut node: Vec<Vec<i32>> = vec![Vec::new(); (2 * n) as usize];
    for i in 0..n {
        node[(i + n) as usize].push(p[i as usize][1]);
    }
    for v in (1..=n - 1).rev() {
        for y in node[(2 * v) as usize].clone() {
            node[v as usize].push(y);
        }
        for y in node[(2 * v + 1) as usize].clone() {
            node[v as usize].push(y);
        }
        node[v as usize].sort();
    }
    let mut count: i32 = 0;
    let mut l = x0 - 1 + n;
    let mut r = x1 + n;
    while l < r {
        let mut use_: Vec<i32> = vec![];
        if l % 2 == 1 {
            use_.push(l);
            l += 1;
        }
        if r % 2 == 1 {
            r -= 1;
            use_.push(r);
        }
        for &v in &use_ {
            let mut lo: i32 = 0;
            while lo < node[v as usize].len() as i32 && node[v as usize][lo as usize] < y0 {
                lo += 1;
            }
            let mut hi = lo;
            while hi < node[v as usize].len() as i32 && node[v as usize][hi as usize] <= y1 {
                hi += 1;
            }
            count += hi - lo;
        }
        l = l / 2;
        r = r / 2;
    }
    count
}
```

```csharp
static int RangeCount(List<List<int>> p, int x0, int x1, int y0, int y1)
{
    // p は横の順に並んでいる
    int n = p.Count;
    List<List<int>> node = Enumerable.Range(0, 2 * n).Select(_ => new List<int>()).ToList();
    for (int i = 0; i < n; i++)
    {
        node[i + n].Add(p[i][1]);
    }
    for (int v = n - 1; v > 0; v--)
    {
        foreach (int y in node[2 * v])
        {
            node[v].Add(y);
        }
        foreach (int y in node[2 * v + 1])
        {
            node[v].Add(y);
        }
        node[v].Sort();
    }
    int count = 0;
    int l = x0 - 1 + n;
    int r = x1 + n;
    while (l < r)
    {
        var use = new List<int>();
        if (l % 2 == 1)
        {
            use.Add(l);
            l++;
        }
        if (r % 2 == 1)
        {
            r--;
            use.Add(r);
        }
        foreach (int v in use)
        {
            int lo = 0;
            while (lo < node[v].Count && node[v][lo] < y0)
            {
                lo++;
            }
            int hi = lo;
            while (hi < node[v].Count && node[v][hi] <= y1)
            {
                hi++;
            }
            count += hi - lo;
        }
        l = l / 2;
        r = r / 2;
    }
    return count;
}
```

---
name: マージソート木
category: データ構造
subcategory: 区間・累積クエリ構造
complexity: O(log² n)
summary: 各点に区間の値を並べ替えて持ち、「区間の中で x 以下はいくつか」に答える。
---

## 概要

区間の合計なら 1 つの数を持てばよいが、「x 以下の個数」は x が変わるたびに答えが変わる。並べ替えた列を持っておけば、二分探索で数えられる。木の作り方がマージソートの途中経過と同じになるのが名前の由来。

## 仕組み

1. セグメント木の各点に、区間の値を並べ替えた列を持つ
2. 質問の区間を、覆う点に分ける
3. 各点で x 以下の個数を二分探索し、足し合わせる

## 特性・トレードオフ

- **計算量**: 質問 O(log² n)、場所は O(n log n)
- **速くする**: 分散カスケーディングで O(log n)
- **代わり**: 質問を先に全部もらえるなら、フェニック木で済む

## 実装例

`countAtMost([5,1,7,3,8,2,6,4],[1,7,5])` の結果は `3`(図と同じ入力)。

```python
def count_at_most(a: list[int], ask: list[int]) -> int:
    n = len(a)
    node = [[] for _ in range(2 * n)]
    for i in range(n):
        node[n + i].append(a[i])
    for v in range(n - 1, 0, -1):
        i = 0
        j = 0
        x = node[2 * v]
        y = node[2 * v + 1]
        row: list[int] = []
        while i < len(x) or j < len(y):
            if j == len(y) or i < len(x) and x[i] <= y[j]:
                row.append(x[i])
                i += 1
            else:
                row.append(y[j])
                j += 1
        node[v] = row
    l = ask[0] + n
    r = ask[1] + n
    count = 0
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
            hi = len(node[v])
            while lo < hi:
                mid = (lo + hi) // 2
                if node[v][mid] <= ask[2]:
                    lo = mid + 1
                else:
                    hi = mid
            count += lo
        l = l // 2
        r = r // 2
    return count
```

```typescript
function countAtMost(a: number[], ask: number[]): number {
  const n = a.length;
  const node: number[][] = Array.from({ length: 2 * n }, () => []);
  for (let i = 0; i < n; i++) {
    node[n + i].push(a[i]);
  }
  for (let v = n - 1; v > 0; v--) {
    let i = 0;
    let j = 0;
    const x = node[2 * v];
    const y = node[2 * v + 1];
    const row: number[] = [];
    while (i < x.length || j < y.length) {
      if (j === y.length || i < x.length && x[i] <= y[j]) {
        row.push(x[i]);
        i++;
      } else {
        row.push(y[j]);
        j++;
      }
    }
    node[v] = row;
  }
  let l = ask[0] + n;
  let r = ask[1] + n;
  let count = 0;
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
      let hi = node[v].length;
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        if (node[v][mid] <= ask[2]) {
          lo = mid + 1;
        } else {
          hi = mid;
        }
      }
      count += lo;
    }
    l = Math.floor(l / 2);
    r = Math.floor(r / 2);
  }
  return count;
}
```

```cpp
#include <vector>

int countAtMost(const std::vector<int>& a, const std::vector<int>& ask) {
    int n = (int)a.size();
    std::vector<std::vector<int>> node(2 * n);
    for (int i = 0; i < n; i++) {
        node[n + i].push_back(a[i]);
    }
    for (int v = n - 1; v > 0; v--) {
        int i = 0;
        int j = 0;
        std::vector<int> x = node[2 * v];
        std::vector<int> y = node[2 * v + 1];
        std::vector<int> row;
        while (i < (int)x.size() || j < (int)y.size()) {
            if (j == (int)y.size() || i < (int)x.size() && x[i] <= y[j]) {
                row.push_back(x[i]);
                i++;
            } else {
                row.push_back(y[j]);
                j++;
            }
        }
        node[v] = row;
    }
    int l = ask[0] + n;
    int r = ask[1] + n;
    int count = 0;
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
            int hi = (int)node[v].size();
            while (lo < hi) {
                int mid = (lo + hi) / 2;
                if (node[v][mid] <= ask[2]) {
                    lo = mid + 1;
                } else {
                    hi = mid;
                }
            }
            count += lo;
        }
        l = l / 2;
        r = r / 2;
    }
    return count;
}
```

```rust
fn count_at_most(a: &[i32], ask: &[i32]) -> i32 {
    let n = a.len() as i32;
    let mut node: Vec<Vec<i32>> = vec![Vec::new(); (2 * n) as usize];
    for i in 0..n {
        node[(n + i) as usize].push(a[i as usize]);
    }
    for v in (1..=n - 1).rev() {
        let mut i: i32 = 0;
        let mut j: i32 = 0;
        let x = node[(2 * v) as usize].clone();
        let y = node[(2 * v + 1) as usize].clone();
        let mut row: Vec<i32> = vec![];
        while i < x.len() as i32 || j < y.len() as i32 {
            if j == y.len() as i32 || i < x.len() as i32 && x[i as usize] <= y[j as usize] {
                row.push(x[i as usize]);
                i += 1;
            } else {
                row.push(y[j as usize]);
                j += 1;
            }
        }
        node[v as usize] = row.clone();
    }
    let mut l = ask[0] + n;
    let mut r = ask[1] + n;
    let mut count: i32 = 0;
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
            let mut hi = node[v as usize].len() as i32;
            while lo < hi {
                let mid = (lo + hi) / 2;
                if node[v as usize][mid as usize] <= ask[2] {
                    lo = mid + 1;
                } else {
                    hi = mid;
                }
            }
            count += lo;
        }
        l = l / 2;
        r = r / 2;
    }
    count
}
```

```csharp
static int CountAtMost(List<int> a, List<int> ask)
{
    int n = a.Count;
    List<List<int>> node = Enumerable.Range(0, 2 * n).Select(_ => new List<int>()).ToList();
    for (int i = 0; i < n; i++)
    {
        node[n + i].Add(a[i]);
    }
    for (int v = n - 1; v > 0; v--)
    {
        int i = 0;
        int j = 0;
        List<int> x = node[2 * v];
        List<int> y = node[2 * v + 1];
        var row = new List<int>();
        while (i < x.Count || j < y.Count)
        {
            if (j == y.Count || i < x.Count && x[i] <= y[j])
            {
                row.Add(x[i]);
                i++;
            }
            else
            {
                row.Add(y[j]);
                j++;
            }
        }
        node[v] = row;
    }
    int l = ask[0] + n;
    int r = ask[1] + n;
    int count = 0;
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
            int hi = node[v].Count;
            while (lo < hi)
            {
                int mid = (lo + hi) / 2;
                if (node[v][mid] <= ask[2])
                {
                    lo = mid + 1;
                }
                else
                {
                    hi = mid;
                }
            }
            count += lo;
        }
        l = l / 2;
        r = r / 2;
    }
    return count;
}
```

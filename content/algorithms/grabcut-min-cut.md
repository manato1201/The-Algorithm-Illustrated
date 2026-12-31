---
name: グラフカットによる切り抜き
category: コンピュータビジョン
subcategory: セグメンテーション・追跡
complexity: 最大流の計算量
summary: 画素を点、似たとなりを太い枝としたグラフを、いちばん細い所で切って物を切り抜く。
---

## 概要

「物の色らしさ」だけで画素を決めると、ごま塩のような切り抜きになる。となりどうしは同じ側になりやすい、という条件も入れると、全体の最もよい分け方は「最小カット」の問題になり、最大流で正確に解ける。2001 年ごろから広まった。

## 仕組み

1. 「物」と「背景」の 2 つの点を加え、画素との枝に色らしさを書く
2. となりの画素を、似ているほど太い枝でつなぐ
3. 最大流を流し、詰まった所で切る

## 特性・トレードオフ

- **保証**: この式の中では、いちばんよい分け方が必ず見つかる
- **発展**: 囲むだけで切り抜ける GrabCut

## 実装例

`graphCut([8,9,4,9,2,1])` の結果は `[1,1,1,1,0,0]`(図と同じ入力)。

```python
def graph_cut(a: list[int]) -> list[int]:
    # 0〜n−1 が画素、n が「物」(明るい)、n+1 が「背景」(暗い)
    n = len(a)
    s = n
    t = n + 1
    cap = [[0] * (n + 2) for _ in range(n + 2)]
    for i in range(n):
        cap[s][i] = a[i]
        cap[i][t] = 10 - a[i]
        if i + 1 < n:
            same = 6 - abs(a[i] - a[i + 1]) // 2
            cap[i][i + 1] = same
            cap[i + 1][i] = same
    flow = 0
    while True:
        from_ = [-1] * (n + 2)
        q = [s]
        from_[s] = s
        while len(q) > 0:
            u = q.pop(0)
            for v in range(n + 2):
                if from_[v] < 0 and cap[u][v] > 0:
                    from_[v] = u
                    q.append(v)
        if from_[t] < 0:
            out: list[int] = []
            for i in range(n):
                out.append(1 if from_[i] >= 0 else 0)
            return out
        low = 10**9
        v = t
        while v != s:
            low = min(low, cap[from_[v]][v])
            v = from_[v]
        v = t
        while v != s:
            cap[from_[v]][v] -= low
            cap[v][from_[v]] += low
            v = from_[v]
        flow += low
```

```typescript
function graphCut(a: number[]): number[] {
  // 0〜n−1 が画素、n が「物」(明るい)、n+1 が「背景」(暗い)
  const n = a.length;
  const s = n;
  const t = n + 1;
  const cap = Array.from({ length: n + 2 }, () => Array<number>(n + 2).fill(0));
  for (let i = 0; i < n; i++) {
    cap[s][i] = a[i];
    cap[i][t] = 10 - a[i];
    if (i + 1 < n) {
      const same = 6 - Math.floor(Math.abs(a[i] - a[i + 1]) / 2);
      cap[i][i + 1] = same;
      cap[i + 1][i] = same;
    }
  }
  let flow = 0;
  while (true) {
    const from = Array<number>(n + 2).fill(-1);
    const q = [s];
    from[s] = s;
    while (q.length > 0) {
      const u = q.shift()!;
      for (let v = 0; v < n + 2; v++) {
        if (from[v] < 0 && cap[u][v] > 0) {
          from[v] = u;
          q.push(v);
        }
      }
    }
    if (from[t] < 0) {
      const out: number[] = [];
      for (let i = 0; i < n; i++) {
        out.push(from[i] >= 0 ? 1 : 0);
      }
      return out;
    }
    let low = 1e9;
    let v = t;
    while (v !== s) {
      low = Math.min(low, cap[from[v]][v]);
      v = from[v];
    }
    v = t;
    while (v !== s) {
      cap[from[v]][v] -= low;
      cap[v][from[v]] += low;
      v = from[v];
    }
    flow += low;
  }
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<int> graphCut(const std::vector<int>& a) {
    // 0〜n−1 が画素、n が「物」(明るい)、n+1 が「背景」(暗い)
    int n = (int)a.size();
    int s = n;
    int t = n + 1;
    std::vector<std::vector<int>> cap(n + 2, std::vector<int>(n + 2, 0));
    for (int i = 0; i < n; i++) {
        cap[s][i] = a[i];
        cap[i][t] = 10 - a[i];
        if (i + 1 < n) {
            int same = 6 - std::abs(a[i] - a[i + 1]) / 2;
            cap[i][i + 1] = same;
            cap[i + 1][i] = same;
        }
    }
    int flow = 0;
    while (true) {
        std::vector<int> from(n + 2, -1);
        std::vector<int> q = {s};
        from[s] = s;
        while ((int)q.size() > 0) {
            int u = q.front();
            q.erase(q.begin());
            for (int v = 0; v < n + 2; v++) {
                if (from[v] < 0 && cap[u][v] > 0) {
                    from[v] = u;
                    q.push_back(v);
                }
            }
        }
        if (from[t] < 0) {
            std::vector<int> out;
            for (int i = 0; i < n; i++) {
                out.push_back(from[i] >= 0 ? 1 : 0);
            }
            return out;
        }
        int low = 1000000000;
        int v = t;
        while (v != s) {
            low = std::min(low, cap[from[v]][v]);
            v = from[v];
        }
        v = t;
        while (v != s) {
            cap[from[v]][v] -= low;
            cap[v][from[v]] += low;
            v = from[v];
        }
        flow += low;
    }
}
```

```rust
fn graph_cut(a: &[i32]) -> Vec<i32> {
    // 0〜n−1 が画素、n が「物」(明るい)、n+1 が「背景」(暗い)
    let n = a.len() as i32;
    let s = n;
    let t = n + 1;
    let mut cap = vec![vec![0; (n + 2) as usize]; (n + 2) as usize];
    for i in 0..n {
        cap[s as usize][i as usize] = a[i as usize];
        cap[i as usize][t as usize] = 10 - a[i as usize];
        if i + 1 < n {
            let same = 6 - (a[i as usize] - a[(i + 1) as usize]).abs() / 2;
            cap[i as usize][(i + 1) as usize] = same;
            cap[(i + 1) as usize][i as usize] = same;
        }
    }
    let mut flow: i32 = 0;
    loop {
        let mut from = vec![-1; (n + 2) as usize];
        let mut q = vec![s];
        from[s as usize] = s;
        while q.len() as i32 > 0 {
            let u = q.remove(0);
            for v in 0..n + 2 {
                if from[v as usize] < 0 && cap[u as usize][v as usize] > 0 {
                    from[v as usize] = u;
                    q.push(v);
                }
            }
        }
        if from[t as usize] < 0 {
            let mut out: Vec<i32> = vec![];
            for i in 0..n {
                out.push(if from[i as usize] >= 0 { 1 } else { 0 });
            }
            return out;
        }
        let mut low = 1_000_000_000;
        let mut v = t;
        while v != s {
            low = low.min(cap[from[v as usize] as usize][v as usize]);
            v = from[v as usize];
        }
        v = t;
        while v != s {
            cap[from[v as usize] as usize][v as usize] -= low;
            cap[v as usize][from[v as usize] as usize] += low;
            v = from[v as usize];
        }
        flow += low;
    }
}
```

```csharp
static List<int> GraphCut(List<int> a)
{
    // 0〜n−1 が画素、n が「物」(明るい)、n+1 が「背景」(暗い)
    int n = a.Count;
    int s = n;
    int t = n + 1;
    List<List<int>> cap = Enumerable.Range(0, n + 2).Select(_ => Enumerable.Repeat(0, n + 2).ToList()).ToList();
    for (int i = 0; i < n; i++)
    {
        cap[s][i] = a[i];
        cap[i][t] = 10 - a[i];
        if (i + 1 < n)
        {
            int same = 6 - Math.Abs(a[i] - a[i + 1]) / 2;
            cap[i][i + 1] = same;
            cap[i + 1][i] = same;
        }
    }
    int flow = 0;
    while (true)
    {
        List<int> from = Enumerable.Repeat(-1, n + 2).ToList();
        var q = new List<int> { s };
        from[s] = s;
        while (q.Count > 0)
        {
            int u = q[0];
            q.RemoveAt(0);
            for (int v2 = 0; v2 < n + 2; v2++)
            {
                if (from[v2] < 0 && cap[u][v2] > 0)
                {
                    from[v2] = u;
                    q.Add(v2);
                }
            }
        }
        if (from[t] < 0)
        {
            var @out = new List<int>();
            for (int i = 0; i < n; i++)
            {
                @out.Add(from[i] >= 0 ? 1 : 0);
            }
            return @out;
        }
        int low = 1_000_000_000;
        int v = t;
        while (v != s)
        {
            low = Math.Min(low, cap[from[v]][v]);
            v = from[v];
        }
        v = t;
        while (v != s)
        {
            cap[from[v]][v] -= low;
            cap[v][from[v]] += low;
            v = from[v];
        }
        flow += low;
    }
}
```

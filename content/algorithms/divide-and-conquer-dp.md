---
name: 分割統治による最適化
category: 動的計画法
subcategory: 区間分割DP
complexity: O(kn log n)
summary: 分け目が右へ動くだけの表を、真ん中から先に求めて探す範囲を半分ずつにする。
---

## 概要

列を k 組に分ける問題は、分け目を全部試すと O(kn²)。最良の分け目が、右の場所ほど右へ動くなら、真ん中の分け目を先に求めれば、左半分はそれより左、右半分はそれより右だけを見ればよい。

## 仕組み

1. 段ごとに、真ん中の場所の最良の分け目を求める
2. 左半分は「その分け目まで」、右半分は「その分け目から」を探す
3. 段を k 回くり返す

## 特性・トレードオフ

- **計算量**: 1 段が O(n log n)
- **条件**: 最良の分け目が逆戻りしないこと
- **例**: 連続した k 組に分けて、組ごとの「合計の 2 乗」の和を最小にする

## 実装例

`splitGroups([3,1,4,2,6,2,1],3)` の結果は `133`(図と同じ入力)。

```python
def solve(prefix: list[int], old: list[int], now: list[int], lo: int, hi: int, from_: int, to: int) -> None:
    if lo > hi:
        return
    mid = (lo + hi) // 2
    at = from_
    for j in range(from_, min(mid - 1, to) + 1):
        s = prefix[mid] - prefix[j]
        if old[j] + s * s < now[mid]:
            now[mid] = old[j] + s * s
            at = j
    solve(prefix, old, now, lo, mid - 1, from_, at)
    solve(prefix, old, now, mid + 1, hi, at, to)


def split_groups(a: list[int], k: int) -> int:
    n = len(a)
    prefix = [0]
    for x in a:
        prefix.append(prefix[len(prefix) - 1] + x)
    best = [10**9] * (n + 1)
    best[0] = 0
    for g in range(k):
        now = [10**9] * (n + 1)
        solve(prefix, best, now, 1, n, 0, n - 1)
        best = now
    return best[n]
```

```typescript
function solve(prefix: number[], old: number[], now: number[], lo: number, hi: number, from: number, to: number): void {
  if (lo > hi) {
    return;
  }
  const mid = Math.floor((lo + hi) / 2);
  let at = from;
  for (let j = from; j <= Math.min(mid - 1, to); j++) {
    const s = prefix[mid] - prefix[j];
    if (old[j] + s * s < now[mid]) {
      now[mid] = old[j] + s * s;
      at = j;
    }
  }
  solve(prefix, old, now, lo, mid - 1, from, at);
  solve(prefix, old, now, mid + 1, hi, at, to);
}

function splitGroups(a: number[], k: number): number {
  const n = a.length;
  const prefix: number[] = [0];
  for (const x of a) {
    prefix.push(prefix[prefix.length - 1] + x);
  }
  let best = Array<number>(n + 1).fill(1e9);
  best[0] = 0;
  for (let g = 0; g < k; g++) {
    const now = Array<number>(n + 1).fill(1e9);
    solve(prefix, best, now, 1, n, 0, n - 1);
    best = now;
  }
  return best[n];
}
```

```cpp
#include <algorithm>
#include <vector>

void solve(const std::vector<int>& prefix, const std::vector<int>& old, std::vector<int>& now, int lo, int hi, int from, int to) {
    if (lo > hi) {
        return;
    }
    int mid = (lo + hi) / 2;
    int at = from;
    for (int j = from; j <= std::min(mid - 1, to); j++) {
        int s = prefix[mid] - prefix[j];
        if (old[j] + s * s < now[mid]) {
            now[mid] = old[j] + s * s;
            at = j;
        }
    }
    solve(prefix, old, now, lo, mid - 1, from, at);
    solve(prefix, old, now, mid + 1, hi, at, to);
}

int splitGroups(const std::vector<int>& a, int k) {
    int n = (int)a.size();
    std::vector<int> prefix = {0};
    for (int x : a) {
        prefix.push_back(prefix[(int)prefix.size() - 1] + x);
    }
    std::vector<int> best(n + 1, 1000000000);
    best[0] = 0;
    for (int g = 0; g < k; g++) {
        std::vector<int> now(n + 1, 1000000000);
        solve(prefix, best, now, 1, n, 0, n - 1);
        best = now;
    }
    return best[n];
}
```

```rust
fn solve(prefix: &[i32], old: &[i32], now: &mut Vec<i32>, lo: i32, hi: i32, from: i32, to: i32) {
    if lo > hi {
        return;
    }
    let mid = (lo + hi) / 2;
    let mut at = from;
    for j in from..=(mid - 1).min(to) {
        let s = prefix[mid as usize] - prefix[j as usize];
        if old[j as usize] + s * s < now[mid as usize] {
            now[mid as usize] = old[j as usize] + s * s;
            at = j;
        }
    }
    solve(prefix, old, now, lo, mid - 1, from, at);
    solve(prefix, old, now, mid + 1, hi, at, to);
}

fn split_groups(a: &[i32], k: i32) -> i32 {
    let n = a.len() as i32;
    let mut prefix = vec![0];
    for &x in a {
        prefix.push(prefix[(prefix.len() as i32 - 1) as usize] + x);
    }
    let mut best = vec![1_000_000_000; (n + 1) as usize];
    best[0] = 0;
    for g in 0..k {
        let mut now = vec![1_000_000_000; (n + 1) as usize];
        solve(&prefix, &best, &mut now, 1, n, 0, n - 1);
        best = now.clone();
    }
    best[n as usize]
}
```

```csharp
static void Solve(List<int> prefix, List<int> old, List<int> now, int lo, int hi, int from, int to)
{
    if (lo > hi)
    {
        return;
    }
    int mid = (lo + hi) / 2;
    int at = from;
    for (int j = from; j <= Math.Min(mid - 1, to); j++)
    {
        int s = prefix[mid] - prefix[j];
        if (old[j] + s * s < now[mid])
        {
            now[mid] = old[j] + s * s;
            at = j;
        }
    }
    Solve(prefix, old, now, lo, mid - 1, from, at);
    Solve(prefix, old, now, mid + 1, hi, at, to);
}

static int SplitGroups(List<int> a, int k)
{
    int n = a.Count;
    var prefix = new List<int> { 0 };
    foreach (int x in a)
    {
        prefix.Add(prefix[prefix.Count - 1] + x);
    }
    List<int> best = Enumerable.Repeat(1_000_000_000, n + 1).ToList();
    best[0] = 0;
    for (int g = 0; g < k; g++)
    {
        List<int> now = Enumerable.Repeat(1_000_000_000, n + 1).ToList();
        Solve(prefix, best, now, 1, n, 0, n - 1);
        best = now;
    }
    return best[n];
}
```

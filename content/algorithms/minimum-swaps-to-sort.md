---
name: 並べ替えに必要な最小の入れ替え回数
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n log n)
summary: 「ここの物はどこへ行くべきか」の矢印がつくる輪の数から、最も少ない入れ替えの回数を求める。
---

## 概要

どの 2 つでも入れ替えてよいとき、最小で何回で並ぶだろうか。行き先を矢印で結ぶと、いくつかの輪に分かれる。1 回の入れ替えで輪は多くても 1 つしか増えず、並び終わると全部が 1 人の輪になる。だから答えは「個数 − 輪の数」と決まる。

## 仕組み

1. それぞれの数の、並べた後の場所を求める
2. 場所から行き先への矢印をたどり、輪を数える
3. 個数から輪の数を引く

## 特性・トレードオフ

- **計算量**: 行き先を調べる並べ替えの O(n log n)
- **となりどうしだけなら**: 答えは逆順の組の数(転倒数)になる

## 実装例

`minSwaps([40,10,70,30,60,50,20,90,80])` の結果は `6`(図と同じ入力)。

```python
def min_swaps(data: list[int]) -> int:
    n = len(data)
    order = list(range(n))
    to = [0] * n
    seen = [False] * n
    order.sort(key=lambda i: data[i])
    for i in range(n):
        to[order[i]] = i
    rings = 0
    for i in range(n):
        if seen[i]:
            continue
        ring: list[int] = []
        k = i
        while not seen[k]:
            seen[k] = True
            ring.append(k)
            k = to[k]
        rings += 1
    return n - rings
```

```typescript
function minSwaps(data: number[]): number {
  const n = data.length;
  const order = Array.from({ length: n }, (_, i) => i);
  const to = Array<number>(n).fill(0);
  const seen = Array<boolean>(n).fill(false);
  order.sort((x, y) => data[x] - data[y]);
  for (let i = 0; i < n; i++) {
    to[order[i]] = i;
  }
  let rings = 0;
  for (let i = 0; i < n; i++) {
    if (seen[i]) {
      continue;
    }
    const ring: number[] = [];
    let k = i;
    while (!seen[k]) {
      seen[k] = true;
      ring.push(k);
      k = to[k];
    }
    rings++;
  }
  return n - rings;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

int minSwaps(const std::vector<int>& data) {
    int n = (int)data.size();
    std::vector<int> order = range(n);
    std::vector<int> to(n, 0);
    std::vector<bool> seen(n, false);
    std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return data[x] < data[y]; });
    for (int i = 0; i < n; i++) {
        to[order[i]] = i;
    }
    int rings = 0;
    for (int i = 0; i < n; i++) {
        if (seen[i]) {
            continue;
        }
        std::vector<int> ring;
        int k = i;
        while (!seen[k]) {
            seen[k] = true;
            ring.push_back(k);
            k = to[k];
        }
        rings++;
    }
    return n - rings;
}
```

```rust
fn min_swaps(data: &[i32]) -> i32 {
    let n = data.len() as i32;
    let mut order = (0..n).collect::<Vec<i32>>();
    let mut to = vec![0; n as usize];
    let mut seen = vec![false; n as usize];
    order.sort_by_key(|&i| data[i as usize]);
    for i in 0..n {
        to[order[i as usize] as usize] = i;
    }
    let mut rings: i32 = 0;
    for i in 0..n {
        if seen[i as usize] {
            continue;
        }
        let mut ring: Vec<i32> = vec![];
        let mut k = i;
        while !seen[k as usize] {
            seen[k as usize] = true;
            ring.push(k);
            k = to[k as usize];
        }
        rings += 1;
    }
    n - rings
}
```

```csharp
static int MinSwaps(List<int> data)
{
    int n = data.Count;
    List<int> order = Enumerable.Range(0, n).ToList();
    List<int> to = Enumerable.Repeat(0, n).ToList();
    List<bool> seen = Enumerable.Repeat(false, n).ToList();
    order = order.OrderBy(i => data[i]).ToList();
    for (int i = 0; i < n; i++)
    {
        to[order[i]] = i;
    }
    int rings = 0;
    for (int i = 0; i < n; i++)
    {
        if (seen[i])
        {
            continue;
        }
        var ring = new List<int>();
        int k = i;
        while (!seen[k])
        {
            seen[k] = true;
            ring.Add(k);
            k = to[k];
        }
        rings++;
    }
    return n - rings;
}
```

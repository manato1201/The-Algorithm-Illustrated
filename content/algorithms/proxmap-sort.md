---
name: プロックスマップソート
category: ソート
subcategory: 非比較ベース
complexity: 平均 O(n)
summary: 各バケツの始まりの位置を先に計算し、1 本の配列の中で直接そこへ入れるソート。
---

## 概要

バケツソートは、バケツごとの入れ物を用意する。入る数を先に数えれば「どのバケツがどこから始まるか」が分かり、1 本の配列だけで済む。その始まりの位置(近接地図)から、挿入ソートで少しずらして入れる。

## 仕組み

1. 値から、おおよその行き先(バケツ番号)を計算する
2. バケツごとの数を数え、始まりの位置を足し算で求める
3. 値を始まりの位置から見て、ふさがっていれば大小を見ながら右へずらして入れる

## 特性・トレードオフ

- **計算量**: 値がほどよく散らばっていれば平均 O(n)
- **弱い所**: 同じバケツに集まると、挿入ソートと同じ O(n²)
- **考え方**: 「行き先を計算で当てる」のは、補間探索やフラッシュソートと同じ

## 実装例

`proxmapSort([37,12,85,44,9,61,58,23])` の結果は `[9,12,23,37,44,58,61,85]`(図と同じ入力)。

```python
def proxmap_sort(a: list[int]) -> list[int]:
    n = len(a)
    top = max(a) + 1
    count = [0] * n
    start = [0] * n
    for x in a:
        count[x * n // top] += 1
    pos = 0
    for b in range(n):
        start[b] = pos
        pos += count[b]
    out = [-1] * n
    for x in a:
        b = x * n // top
        first = start[b]
        i = first
        while out[i] >= 0 and out[i] <= x:
            i += 1
        end = i
        while out[end] >= 0:
            end += 1
        for k in range(end, i, -1):
            out[k] = out[k - 1]
        out[i] = x
    return out
```

```typescript
function proxmapSort(a: number[]): number[] {
  const n = a.length;
  const top = Math.max(...a) + 1;
  const count = Array<number>(n).fill(0);
  const start = Array<number>(n).fill(0);
  for (const x of a) {
    count[Math.floor(x * n / top)]++;
  }
  let pos = 0;
  for (let b = 0; b < n; b++) {
    start[b] = pos;
    pos += count[b];
  }
  const out = Array<number>(n).fill(-1);
  for (const x of a) {
    const b = Math.floor(x * n / top);
    const first = start[b];
    let i = first;
    while (out[i] >= 0 && out[i] <= x) {
      i++;
    }
    let end = i;
    while (out[end] >= 0) {
      end++;
    }
    for (let k = end; k > i; k--) {
      out[k] = out[k - 1];
    }
    out[i] = x;
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> proxmapSort(const std::vector<int>& a) {
    int n = (int)a.size();
    int top = *std::max_element(a.begin(), a.end()) + 1;
    std::vector<int> count(n, 0);
    std::vector<int> start(n, 0);
    for (int x : a) {
        count[x * n / top]++;
    }
    int pos = 0;
    for (int b = 0; b < n; b++) {
        start[b] = pos;
        pos += count[b];
    }
    std::vector<int> out(n, -1);
    for (int x : a) {
        int b = x * n / top;
        int first = start[b];
        int i = first;
        while (out[i] >= 0 && out[i] <= x) {
            i++;
        }
        int end = i;
        while (out[end] >= 0) {
            end++;
        }
        for (int k = end; k > i; k--) {
            out[k] = out[k - 1];
        }
        out[i] = x;
    }
    return out;
}
```

```rust
fn proxmap_sort(a: &[i32]) -> Vec<i32> {
    let n = a.len() as i32;
    let top = *a.iter().max().unwrap() + 1;
    let mut count = vec![0; n as usize];
    let mut start = vec![0; n as usize];
    for &x in a {
        count[(x * n / top) as usize] += 1;
    }
    let mut pos: i32 = 0;
    for b in 0..n {
        start[b as usize] = pos;
        pos += count[b as usize];
    }
    let mut out = vec![-1; n as usize];
    for &x in a {
        let mut b = x * n / top;
        let first = start[b as usize];
        let mut i = first;
        while out[i as usize] >= 0 && out[i as usize] <= x {
            i += 1;
        }
        let mut end = i;
        while out[end as usize] >= 0 {
            end += 1;
        }
        for k in (i + 1..=end).rev() {
            out[k as usize] = out[(k - 1) as usize];
        }
        out[i as usize] = x;
    }
    out
}
```

```csharp
static List<int> ProxmapSort(List<int> a)
{
    int n = a.Count;
    int top = a.Max() + 1;
    List<int> count = Enumerable.Repeat(0, n).ToList();
    List<int> start = Enumerable.Repeat(0, n).ToList();
    foreach (int x in a)
    {
        count[x * n / top]++;
    }
    int pos = 0;
    for (int b = 0; b < n; b++)
    {
        start[b] = pos;
        pos += count[b];
    }
    List<int> @out = Enumerable.Repeat(-1, n).ToList();
    foreach (int x in a)
    {
        int b = x * n / top;
        int first = start[b];
        int i = first;
        while (@out[i] >= 0 && @out[i] <= x)
        {
            i++;
        }
        int end = i;
        while (@out[end] >= 0)
        {
            end++;
        }
        for (int k = end; k > i; k--)
        {
            @out[k] = @out[k - 1];
        }
        @out[i] = x;
    }
    return @out;
}
```

---
name: ストランドソート
category: ソート
subcategory: 比較ベース
complexity: 最良O(n)、最悪O(n²)(strandの本数に依存)
summary: 既に昇順になっている部分列(strand)を抜き出してマージしていく。入力が部分的に整っているほど速くなる。
---

## 概要

残りの列から「既に昇順になっている部分列(strand=より糸)」を1本抜き出し、整列済みの結果へマージする、という操作を繰り返すソートである。入力がもともと部分的に整っている場合、その秩序をそのまま活かせないか、という発想から生まれた。全体が昇順ならstrandは1本で済み、走査1回で終わる。

## 仕組み

1. 残りの列の先頭を取り、strandの先頭にする
2. 残りを順に見て、「strandの末尾以上」の要素だけをstrandへ拾い、それ以外は残りに置く。これでstrand内部は昇順になる
3. strandを整列済みの結果へマージする(マージソートと同じ2列マージ)
4. 残りが空になるまで繰り返す

## 特性・トレードオフ

- **計算量**: strandが長く本数が少ないほど速く、最良(昇順入力)はO(n)。逆順入力ではstrandが1要素ずつになり、最悪O(n²)まで悪化する
- **安定ソート**: 拾う条件を「以上」にし、マージで左を優先すれば、同じ値の順序は保たれる
- **追加メモリ**: 結果と残りの列を持つためO(n)必要で、in-placeではない
- **実務での立ち位置**: 標準ライブラリで使われることはまずないが、「入力の部分的な秩序を活かす」という考え方自体は、ラン(run)を検出するティムソートなどに通じる

## 実装例

```python
def strand_sort(arr: list[int]) -> list[int]:
    remaining = arr[:]
    result: list[int] = []
    while remaining:
        strand = [remaining.pop(0)]
        rest = []
        for v in remaining:
            if v >= strand[-1]:
                strand.append(v)
            else:
                rest.append(v)
        remaining = rest
        # strandを結果へマージする
        merged = []
        i = j = 0
        while i < len(result) and j < len(strand):
            if result[i] <= strand[j]:
                merged.append(result[i]); i += 1
            else:
                merged.append(strand[j]); j += 1
        result = merged + result[i:] + strand[j:]
    return result
```

```typescript
function strandSort(arr: number[]): number[] {
  let remaining = [...arr];
  let result: number[] = [];
  while (remaining.length > 0) {
    const strand = [remaining[0]];
    const rest: number[] = [];
    for (let i = 1; i < remaining.length; i++) {
      if (remaining[i] >= strand[strand.length - 1]) strand.push(remaining[i]);
      else rest.push(remaining[i]);
    }
    remaining = rest;
    // strandを結果へマージする
    const merged: number[] = [];
    let i = 0;
    let j = 0;
    while (i < result.length && j < strand.length) {
      if (result[i] <= strand[j]) merged.push(result[i++]);
      else merged.push(strand[j++]);
    }
    result = [...merged, ...result.slice(i), ...strand.slice(j)];
  }
  return result;
}
```

```cpp
#include <vector>

std::vector<int> strandSort(std::vector<int> remaining) {
    std::vector<int> result;
    while (!remaining.empty()) {
        std::vector<int> strand = {remaining[0]};
        std::vector<int> rest;
        for (size_t i = 1; i < remaining.size(); i++) {
            if (remaining[i] >= strand.back()) strand.push_back(remaining[i]);
            else rest.push_back(remaining[i]);
        }
        remaining = rest;
        // strandを結果へマージする
        std::vector<int> merged;
        size_t i = 0, j = 0;
        while (i < result.size() && j < strand.size()) {
            if (result[i] <= strand[j]) merged.push_back(result[i++]);
            else merged.push_back(strand[j++]);
        }
        while (i < result.size()) merged.push_back(result[i++]);
        while (j < strand.size()) merged.push_back(strand[j++]);
        result = merged;
    }
    return result;
}
```

```rust
fn strand_sort(arr: &[i32]) -> Vec<i32> {
    let mut remaining: Vec<i32> = arr.to_vec();
    let mut result: Vec<i32> = Vec::new();
    while !remaining.is_empty() {
        let mut strand = vec![remaining[0]];
        let mut rest = Vec::new();
        for &v in &remaining[1..] {
            if v >= *strand.last().unwrap() {
                strand.push(v);
            } else {
                rest.push(v);
            }
        }
        remaining = rest;
        // strandを結果へマージする
        let mut merged = Vec::new();
        let (mut i, mut j) = (0, 0);
        while i < result.len() && j < strand.len() {
            if result[i] <= strand[j] {
                merged.push(result[i]);
                i += 1;
            } else {
                merged.push(strand[j]);
                j += 1;
            }
        }
        merged.extend_from_slice(&result[i..]);
        merged.extend_from_slice(&strand[j..]);
        result = merged;
    }
    result
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static int[] StrandSort(int[] arr)
{
    var remaining = new List<int>(arr);
    var result = new List<int>();
    while (remaining.Count > 0)
    {
        var strand = new List<int> { remaining[0] };
        var rest = new List<int>();
        for (int i = 1; i < remaining.Count; i++)
        {
            if (remaining[i] >= strand[strand.Count - 1]) strand.Add(remaining[i]);
            else rest.Add(remaining[i]);
        }
        remaining = rest;
        // strandを結果へマージする
        var merged = new List<int>();
        int a = 0, b = 0;
        while (a < result.Count && b < strand.Count)
        {
            if (result[a] <= strand[b]) merged.Add(result[a++]);
            else merged.Add(strand[b++]);
        }
        while (a < result.Count) merged.Add(result[a++]);
        while (b < strand.Count) merged.Add(strand[b++]);
        result = merged;
    }
    return result.ToArray();
}
```

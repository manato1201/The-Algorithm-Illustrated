---
name: 二項ヒープ
category: データ構造
subcategory: 木構造
complexity: 追加・合併 O(log n)
summary: 大きさが 1, 2, 4, 8, … の木を持ち、2 進数の足し算のように合わせるヒープ。
---

## 概要

同じ大きさの木が 2 本あれば、根の大きい方を小さい方の下につなぐだけで 2 倍の木になる。これは 2 進数の繰り上がりと同じ。木の本数は要素数の 2 進数の 1 の数だけなので、いつも log n 本以下になる。1978 年に考えられた。

## 仕組み

1. 新しい値を、大きさ 1 の木として加える
2. 同じ大きさの木が 2 本あれば、根の大きい方を小さい方の子にする
3. 同じ大きさがなくなるまで続ける

## 特性・トレードオフ

- **計算量**: 追加はならすと O(1)、合併と最小の取り出しは O(log n)
- **形**: k 番の木は、子に k−1, …, 1, 0 番の木を持つ
- **発展**: 合わせる作業を後回しにしたのがフィボナッチヒープ

## 実装例

`binomialHeap([9,4,7,1,8,3,6])` の結果は `[6,3,1]`(図と同じ入力)。

```python
def binomial_heap(a: list[int]) -> list[int]:
    parent = [-1] * len(a)
    slot = [-1] * 8
    for i in range(len(a)):
        t = i
        k = 0
        while slot[k] >= 0:
            u = slot[k]
            slot[k] = -1
            top = t if a[t] < a[u] else u
            low = u if top == t else t
            parent[low] = top
            t = top
            k += 1
        slot[k] = t
    roots: list[int] = []
    for v in slot:
        if v >= 0:
            roots.append(a[v])
    return roots
```

```typescript
function binomialHeap(a: number[]): number[] {
  const parent = Array<number>(a.length).fill(-1);
  const slot = Array<number>(8).fill(-1);
  for (let i = 0; i < a.length; i++) {
    let t = i;
    let k = 0;
    while (slot[k] >= 0) {
      const u = slot[k];
      slot[k] = -1;
      const top = a[t] < a[u] ? t : u;
      const low = top === t ? u : t;
      parent[low] = top;
      t = top;
      k++;
    }
    slot[k] = t;
  }
  const roots: number[] = [];
  for (const v of slot) {
    if (v >= 0) {
      roots.push(a[v]);
    }
  }
  return roots;
}
```

```cpp
#include <vector>

std::vector<int> binomialHeap(const std::vector<int>& a) {
    std::vector<int> parent((int)a.size(), -1);
    std::vector<int> slot(8, -1);
    for (int i = 0; i < (int)a.size(); i++) {
        int t = i;
        int k = 0;
        while (slot[k] >= 0) {
            int u = slot[k];
            slot[k] = -1;
            int top = a[t] < a[u] ? t : u;
            int low = top == t ? u : t;
            parent[low] = top;
            t = top;
            k++;
        }
        slot[k] = t;
    }
    std::vector<int> roots;
    for (int v : slot) {
        if (v >= 0) {
            roots.push_back(a[v]);
        }
    }
    return roots;
}
```

```rust
fn binomial_heap(a: &[i32]) -> Vec<i32> {
    let mut parent = vec![-1; (a.len() as i32) as usize];
    let mut slot = vec![-1; 8];
    for i in 0..a.len() as i32 {
        let mut t = i;
        let mut k: i32 = 0;
        while slot[k as usize] >= 0 {
            let u = slot[k as usize];
            slot[k as usize] = -1;
            let top = if a[t as usize] < a[u as usize] { t } else { u };
            let low = if top == t { u } else { t };
            parent[low as usize] = top;
            t = top;
            k += 1;
        }
        slot[k as usize] = t;
    }
    let mut roots: Vec<i32> = vec![];
    for &v in &slot {
        if v >= 0 {
            roots.push(a[v as usize]);
        }
    }
    roots
}
```

```csharp
static List<int> BinomialHeap(List<int> a)
{
    List<int> parent = Enumerable.Repeat(-1, a.Count).ToList();
    List<int> slot = Enumerable.Repeat(-1, 8).ToList();
    for (int i = 0; i < a.Count; i++)
    {
        int t = i;
        int k = 0;
        while (slot[k] >= 0)
        {
            int u = slot[k];
            slot[k] = -1;
            int top = a[t] < a[u] ? t : u;
            int low = top == t ? u : t;
            parent[low] = top;
            t = top;
            k++;
        }
        slot[k] = t;
    }
    var roots = new List<int>();
    foreach (int v in slot)
    {
        if (v >= 0)
        {
            roots.Add(a[v]);
        }
    }
    return roots;
}
```

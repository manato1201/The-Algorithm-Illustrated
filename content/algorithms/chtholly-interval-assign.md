---
name: 区間をまとめて塗る集合(珂朵莉木)
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: 塗る操作が多ければ平均 O(log n)
summary: 同じ値が続く範囲を 1 つにまとめて持ち、塗りつぶしのたびに範囲の数を減らしていく。
---

## 概要

「区間を全部同じ値にする」操作が多く来るなら、列はすぐに少ない数のかたまりになる。1 つずつではなく、かたまりのまま持てばよい。2017 年の競技の問題で広まり、その問題の登場人物の名前で呼ばれている。でたらめな操作なら、かたまりは数十個まで減る。

## 仕組み

1. 塗る範囲の両端で、かたまりを切る
2. 間のかたまりを全部消し、1 つの新しいかたまりにする
3. 合計などは、かたまりを順に見て計算する

## 特性・トレードオフ

- **計算量**: 1 回に増えるかたまりは 2 つまで。消した分は 2 度と触らない
- **注意**: 塗る操作がないと、ただの遅い列になる

## 実装例

`paint([1,2,3,4,5,6,7,8],[[2,5,9],[0,3,4],[4,8,1],[1,6,7],[3,4,2]])` の結果は `[[0,4],[1,7],[3,2],[4,7],[6,1]]`(図と同じ入力)。

```python
def paint(data: list[int], ops: list[list[int]]) -> list[list[int]]:
    # かたまりは [始まり, 値]。終わりは次のかたまりの始まり
    seg: list[list[int]] = []
    n = len(data)
    for i in range(n):
        seg.append([i, data[i]])
    for l, r, v in ops:
        next_: list[list[int]] = []
        last = v
        for s in seg:
            if s[0] < l:
                next_.append(s)
            if s[0] <= r:
                last = s[1]
        next_.append([l, v])
        cut = False
        for s in seg:
            if s[0] == r:
                cut = True
        if not cut and r < n:
            next_.append([r, last])
        for s in seg:
            if s[0] >= r:
                next_.append(s)
        seg = next_
    return seg
```

```typescript
function paint(data: number[], ops: number[][]): number[][] {
  // かたまりは [始まり, 値]。終わりは次のかたまりの始まり
  let seg: number[][] = [];
  const n = data.length;
  for (let i = 0; i < n; i++) {
    seg.push([i, data[i]]);
  }
  for (const [l, r, v] of ops) {
    const next: number[][] = [];
    let last = v;
    for (const s of seg) {
      if (s[0] < l) {
        next.push(s);
      }
      if (s[0] <= r) {
        last = s[1];
      }
    }
    next.push([l, v]);
    let cut = false;
    for (const s of seg) {
      if (s[0] === r) {
        cut = true;
      }
    }
    if (!cut && r < n) {
      next.push([r, last]);
    }
    for (const s of seg) {
      if (s[0] >= r) {
        next.push(s);
      }
    }
    seg = next;
  }
  return seg;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> paint(const std::vector<int>& data, const std::vector<std::vector<int>>& ops) {
    // かたまりは [始まり, 値]。終わりは次のかたまりの始まり
    std::vector<std::vector<int>> seg;
    int n = (int)data.size();
    for (int i = 0; i < n; i++) {
        seg.push_back(std::vector<int>{i, data[i]});
    }
    for (const auto& item : ops) {
        int l = item[0], r = item[1], v = item[2];
        std::vector<std::vector<int>> next;
        int last = v;
        for (const std::vector<int>& s : seg) {
            if (s[0] < l) {
                next.push_back(s);
            }
            if (s[0] <= r) {
                last = s[1];
            }
        }
        next.push_back(std::vector<int>{l, v});
        bool cut = false;
        for (const std::vector<int>& s : seg) {
            if (s[0] == r) {
                cut = true;
            }
        }
        if (!cut && r < n) {
            next.push_back(std::vector<int>{r, last});
        }
        for (const std::vector<int>& s : seg) {
            if (s[0] >= r) {
                next.push_back(s);
            }
        }
        seg = next;
    }
    return seg;
}
```

```rust
fn paint(data: &[i32], ops: &[Vec<i32>]) -> Vec<Vec<i32>> {
    // かたまりは [始まり, 値]。終わりは次のかたまりの始まり
    let mut seg: Vec<Vec<i32>> = vec![];
    let n = data.len() as i32;
    for i in 0..n {
        seg.push(vec![i, data[i as usize]]);
    }
    for item in ops {
        let (l, r, v) = (item[0], item[1], item[2]);
        let mut next: Vec<Vec<i32>> = vec![];
        let mut last = v;
        for s in &seg {
            if s[0] < l {
                next.push(s.clone());
            }
            if s[0] <= r {
                last = s[1];
            }
        }
        next.push(vec![l, v]);
        let mut cut = false;
        for s in &seg {
            if s[0] == r {
                cut = true;
            }
        }
        if !cut && r < n {
            next.push(vec![r, last]);
        }
        for s in &seg {
            if s[0] >= r {
                next.push(s.clone());
            }
        }
        seg = next.clone();
    }
    seg
}
```

```csharp
static List<List<int>> Paint(List<int> data, List<List<int>> ops)
{
    // かたまりは [始まり, 値]。終わりは次のかたまりの始まり
    var seg = new List<List<int>>();
    int n = data.Count;
    for (int i = 0; i < n; i++)
    {
        seg.Add(new List<int> { i, data[i] });
    }
    foreach (var item in ops)
    {
        int l = item[0], r = item[1], v = item[2];
        var next = new List<List<int>>();
        int last = v;
        foreach (List<int> s in seg)
        {
            if (s[0] < l)
            {
                next.Add(s);
            }
            if (s[0] <= r)
            {
                last = s[1];
            }
        }
        next.Add(new List<int> { l, v });
        bool cut = false;
        foreach (List<int> s in seg)
        {
            if (s[0] == r)
            {
                cut = true;
            }
        }
        if (!cut && r < n)
        {
            next.Add(new List<int> { r, last });
        }
        foreach (List<int> s in seg)
        {
            if (s[0] >= r)
            {
                next.Add(s);
            }
        }
        seg = next;
    }
    return seg;
}
```

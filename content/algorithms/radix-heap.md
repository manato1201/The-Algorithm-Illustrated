---
name: 基数ヒープ
category: データ構造
subcategory: 木構造
complexity: O(log 値の幅)(ならし)
summary: 取り出す値が決して小さくならないことを使い、最後に出した値との「違う桁」で入れ物を分けて、並べずに最小を出す。
---

## 概要

ダイクストラ法では、取り出す距離は必ずだんだん大きくなる。1990 年、アフージャたちは、この性質だけを使う特別なヒープを考えた。いま見ている値から遠いほど大ざっぱに分け、近づいたら細かく分け直す。1 つの値が動くのは、桁の数だけで済む。

## 仕組み

1. 値と、最後に出した値の XOR を取り、いちばん上の桁で入れ物を選ぶ
2. 入れ物 0 が空なら、空でない最初の入れ物から最小を探す
3. 最小を「最後に出した値」にして、その入れ物の中身を分け直す

## 特性・トレードオフ

- **条件**: 入れる値は、最後に出した値以上
- **長所**: 比べる回数が少なく、とても速い

## 実装例

`radixHeap([9,4,13,6,20,5,11])` の結果は `[4,5,6,9,11,13,20]`(図と同じ入力)。

```python
def radix_heap(a: list[int]) -> list[int]:
    box = [[] for _ in range(6)]
    out: list[int] = []
    last = 0
    for v in a:
        b = 0
        while (v ^ last) >> b > 0:
            b += 1
        box[b].append(v)
    while len(out) < len(a):
        if len(box[0]) == 0:
            k = 1
            while len(box[k]) == 0:
                k += 1
            move = box[k]
            last = min(move)
            box[k] = []
            for v in move:
                b = 0
                while (v ^ last) >> b > 0:
                    b += 1
                box[b].append(v)
        v = box[0].pop()
        out.append(v)
    return out
```

```typescript
function radixHeap(a: number[]): number[] {
  const box = Array.from({ length: 6 }, (): number[] => []);
  const out: number[] = [];
  let last = 0;
  for (const v of a) {
    let b = 0;
    while ((v ^ last) >> b > 0) {
      b++;
    }
    box[b].push(v);
  }
  while (out.length < a.length) {
    if (box[0].length === 0) {
      let k = 1;
      while (box[k].length === 0) {
        k++;
      }
      const move = box[k];
      last = Math.min(...move);
      box[k] = [];
      for (const v of move) {
        let b = 0;
        while ((v ^ last) >> b > 0) {
          b++;
        }
        box[b].push(v);
      }
    }
    const v = box[0].pop()!;
    out.push(v);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> radixHeap(const std::vector<int>& a) {
    std::vector<std::vector<int>> box(6);
    std::vector<int> out;
    int last = 0;
    for (int v : a) {
        int b = 0;
        while ((v ^ last) >> b > 0) {
            b++;
        }
        box[b].push_back(v);
    }
    while ((int)out.size() < (int)a.size()) {
        if ((int)box[0].size() == 0) {
            int k = 1;
            while ((int)box[k].size() == 0) {
                k++;
            }
            std::vector<int> move = box[k];
            last = *std::min_element(move.begin(), move.end());
            box[k] = std::vector<int>{};
            for (int v : move) {
                int b = 0;
                while ((v ^ last) >> b > 0) {
                    b++;
                }
                box[b].push_back(v);
            }
        }
        int v = box[0].back();
        box[0].pop_back();
        out.push_back(v);
    }
    return out;
}
```

```rust
fn radix_heap(a: &[i32]) -> Vec<i32> {
    let mut box_: Vec<Vec<i32>> = vec![Vec::new(); 6];
    let mut out: Vec<i32> = vec![];
    let mut last: i32 = 0;
    for &v in a {
        let mut b: i32 = 0;
        while (v ^ last) >> b > 0 {
            b += 1;
        }
        box_[b as usize].push(v);
    }
    while (out.len() as i32) < a.len() as i32 {
        if box_[0].len() as i32 == 0 {
            let mut k: i32 = 1;
            while box_[k as usize].len() as i32 == 0 {
                k += 1;
            }
            let move_ = box_[k as usize].clone();
            last = *move_.iter().min().unwrap();
            box_[k as usize] = vec![];
            for &v in &move_ {
                let mut b: i32 = 0;
                while (v ^ last) >> b > 0 {
                    b += 1;
                }
                box_[b as usize].push(v);
            }
        }
        let v = box_[0].pop().unwrap();
        out.push(v);
    }
    out
}
```

```csharp
static List<int> RadixHeap(List<int> a)
{
    List<List<int>> box = Enumerable.Range(0, 6).Select(_ => new List<int>()).ToList();
    var @out = new List<int>();
    int last = 0;
    foreach (int v in a)
    {
        int b = 0;
        while ((v ^ last) >> b > 0)
        {
            b++;
        }
        box[b].Add(v);
    }
    while (@out.Count < a.Count)
    {
        if (box[0].Count == 0)
        {
            int k = 1;
            while (box[k].Count == 0)
            {
                k++;
            }
            List<int> move = box[k];
            last = move.Min();
            box[k] = new List<int>();
            foreach (int v2 in move)
            {
                int b = 0;
                while ((v2 ^ last) >> b > 0)
                {
                    b++;
                }
                box[b].Add(v2);
            }
        }
        int v = box[0][^1];
        box[0].RemoveAt(box[0].Count - 1);
        @out.Add(v);
    }
    return @out;
}
```

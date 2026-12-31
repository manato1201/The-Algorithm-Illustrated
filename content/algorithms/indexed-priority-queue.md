---
name: 番号付き優先度付きキュー
category: データ構造
subcategory: 木構造
complexity: O(log n)
summary: 中に入っているものの優先度を、番号で指して後から変えられるヒープ。
---

## 概要

ふつうのヒープは、途中の値を下げたくても、その場所が分からない。「何番のものが、ヒープのどこにいるか」の表をもう 1 枚持てば、すぐに見つけて動かせる。ダイクストラ法で、同じ点を何度も入れずに済む。

## 仕組み

1. ヒープには番号を入れ、比べるときは優先度の表を見る
2. 入れ替えるたびに「番号 → 場所」の表も直す
3. 優先度を下げたら、その場所から上へ動かす

## 特性・トレードオフ

- **計算量**: 追加・取り出し・優先度の変更が O(log n)
- **代わりの方法**: 何度も入れて、古いものは取り出すときに捨てる

## 実装例

`indexedQueue([40,10,30,60,50,20],[[3,5],[0,15]])` の結果は `[3,1,0,5]`(図と同じ入力)。

```python
def sift_up(heap: list[int], where: list[int], cost: list[int], start: int) -> None:
    i = start
    while i > 0:
        p = (i - 1) // 2
        if cost[heap[p]] <= cost[heap[i]]:
            break
        heap[i], heap[p] = heap[p], heap[i]
        where[heap[i]] = i
        where[heap[p]] = p
        i = p


def indexed_queue(cost: list[int], changes: list[list[int]]) -> list[int]:
    cost = cost[:]
    heap: list[int] = []
    where = [-1] * len(cost)
    out: list[int] = []
    for v in range(len(cost)):
        heap.append(v)
        where[v] = v
        sift_up(heap, where, cost, v)
    for v, c in changes:
        cost[v] = c
        sift_up(heap, where, cost, where[v])
    for t in range(4):
        top = heap[0]
        last = heap.pop()
        where[top] = -1
        out.append(top)
        heap[0] = last
        where[last] = 0
        i = 0
        while 2 * i + 1 < len(heap):
            c = 2 * i + 1
            if c + 1 < len(heap) and cost[heap[c + 1]] < cost[heap[c]]:
                c += 1
            if cost[heap[i]] <= cost[heap[c]]:
                break
            heap[i], heap[c] = heap[c], heap[i]
            where[heap[i]] = i
            where[heap[c]] = c
            i = c
    return out
```

```typescript
function siftUp(heap: number[], where: number[], cost: number[], start: number): void {
  let i = start;
  while (i > 0) {
    const p = Math.floor((i - 1) / 2);
    if (cost[heap[p]] <= cost[heap[i]]) {
      break;
    }
    [heap[i], heap[p]] = [heap[p], heap[i]];
    where[heap[i]] = i;
    where[heap[p]] = p;
    i = p;
  }
}

function indexedQueue(cost: number[], changes: number[][]): number[] {
  cost = [...cost];
  const heap: number[] = [];
  const where = Array<number>(cost.length).fill(-1);
  const out: number[] = [];
  for (let v = 0; v < cost.length; v++) {
    heap.push(v);
    where[v] = v;
    siftUp(heap, where, cost, v);
  }
  for (const [v, c] of changes) {
    cost[v] = c;
    siftUp(heap, where, cost, where[v]);
  }
  for (let t = 0; t < 4; t++) {
    const top = heap[0];
    const last = heap.pop()!;
    where[top] = -1;
    out.push(top);
    heap[0] = last;
    where[last] = 0;
    let i = 0;
    while (2 * i + 1 < heap.length) {
      let c = 2 * i + 1;
      if (c + 1 < heap.length && cost[heap[c + 1]] < cost[heap[c]]) {
        c++;
      }
      if (cost[heap[i]] <= cost[heap[c]]) {
        break;
      }
      [heap[i], heap[c]] = [heap[c], heap[i]];
      where[heap[i]] = i;
      where[heap[c]] = c;
      i = c;
    }
  }
  return out;
}
```

```cpp
#include <utility>
#include <vector>

void siftUp(std::vector<int>& heap, std::vector<int>& where, const std::vector<int>& cost, int start) {
    int i = start;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (cost[heap[p]] <= cost[heap[i]]) {
            break;
        }
        std::swap(heap[i], heap[p]);
        where[heap[i]] = i;
        where[heap[p]] = p;
        i = p;
    }
}

std::vector<int> indexedQueue(std::vector<int> cost, const std::vector<std::vector<int>>& changes) {
    std::vector<int> heap;
    std::vector<int> where((int)cost.size(), -1);
    std::vector<int> out;
    for (int v = 0; v < (int)cost.size(); v++) {
        heap.push_back(v);
        where[v] = v;
        siftUp(heap, where, cost, v);
    }
    for (const auto& item : changes) {
        int v = item[0], c = item[1];
        cost[v] = c;
        siftUp(heap, where, cost, where[v]);
    }
    for (int t = 0; t < 4; t++) {
        int top = heap[0];
        int last = heap.back();
        heap.pop_back();
        where[top] = -1;
        out.push_back(top);
        heap[0] = last;
        where[last] = 0;
        int i = 0;
        while (2 * i + 1 < (int)heap.size()) {
            int c = 2 * i + 1;
            if (c + 1 < (int)heap.size() && cost[heap[c + 1]] < cost[heap[c]]) {
                c++;
            }
            if (cost[heap[i]] <= cost[heap[c]]) {
                break;
            }
            std::swap(heap[i], heap[c]);
            where[heap[i]] = i;
            where[heap[c]] = c;
            i = c;
        }
    }
    return out;
}
```

```rust
fn sift_up(heap: &mut Vec<i32>, where_: &mut Vec<i32>, cost: &[i32], start: i32) {
    let mut i = start;
    while i > 0 {
        let p = (i - 1) / 2;
        if cost[heap[p as usize] as usize] <= cost[heap[i as usize] as usize] {
            break;
        }
        heap.swap(i as usize, p as usize);
        where_[heap[i as usize] as usize] = i;
        where_[heap[p as usize] as usize] = p;
        i = p;
    }
}

fn indexed_queue(cost: &[i32], changes: &[Vec<i32>]) -> Vec<i32> {
    let mut cost = cost.to_vec();
    let mut heap: Vec<i32> = vec![];
    let mut where_ = vec![-1; (cost.len() as i32) as usize];
    let mut out: Vec<i32> = vec![];
    for v in 0..cost.len() as i32 {
        heap.push(v);
        where_[v as usize] = v;
        sift_up(&mut heap, &mut where_, &cost, v);
    }
    for item in changes {
        let (v, c) = (item[0], item[1]);
        cost[v as usize] = c;
        let start = where_[v as usize];
        sift_up(&mut heap, &mut where_, &cost, start);
    }
    for t in 0..4 {
        let top = heap[0];
        let last = heap.pop().unwrap();
        where_[top as usize] = -1;
        out.push(top);
        heap[0] = last;
        where_[last as usize] = 0;
        let mut i: i32 = 0;
        while 2 * i + 1 < heap.len() as i32 {
            let mut c = 2 * i + 1;
            if c + 1 < heap.len() as i32 && cost[heap[(c + 1) as usize] as usize] < cost[heap[c as usize] as usize] {
                c += 1;
            }
            if cost[heap[i as usize] as usize] <= cost[heap[c as usize] as usize] {
                break;
            }
            heap.swap(i as usize, c as usize);
            where_[heap[i as usize] as usize] = i;
            where_[heap[c as usize] as usize] = c;
            i = c;
        }
    }
    out
}
```

```csharp
static void SiftUp(List<int> heap, List<int> where, List<int> cost, int start)
{
    int i = start;
    while (i > 0)
    {
        int p = (i - 1) / 2;
        if (cost[heap[p]] <= cost[heap[i]])
        {
            break;
        }
        (heap[i], heap[p]) = (heap[p], heap[i]);
        where[heap[i]] = i;
        where[heap[p]] = p;
        i = p;
    }
}

static List<int> IndexedQueue(List<int> cost, List<List<int>> changes)
{
    cost = new List<int>(cost);
    var heap = new List<int>();
    List<int> where = Enumerable.Repeat(-1, cost.Count).ToList();
    var @out = new List<int>();
    for (int v = 0; v < cost.Count; v++)
    {
        heap.Add(v);
        where[v] = v;
        SiftUp(heap, where, cost, v);
    }
    foreach (var item in changes)
    {
        int v = item[0], c = item[1];
        cost[v] = c;
        SiftUp(heap, where, cost, where[v]);
    }
    for (int t = 0; t < 4; t++)
    {
        int top = heap[0];
        int last = heap[^1];
        heap.RemoveAt(heap.Count - 1);
        where[top] = -1;
        @out.Add(top);
        heap[0] = last;
        where[last] = 0;
        int i = 0;
        while (2 * i + 1 < heap.Count)
        {
            int c = 2 * i + 1;
            if (c + 1 < heap.Count && cost[heap[c + 1]] < cost[heap[c]])
            {
                c++;
            }
            if (cost[heap[i]] <= cost[heap[c]])
            {
                break;
            }
            (heap[i], heap[c]) = (heap[c], heap[i]);
            where[heap[i]] = i;
            where[heap[c]] = c;
            i = c;
        }
    }
    return @out;
}
```

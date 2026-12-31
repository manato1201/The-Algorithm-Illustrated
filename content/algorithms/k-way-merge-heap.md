---
name: k 本の列を山でまとめる
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(合計 × log k)
summary: 並んだ k 本の列の先頭だけを山に入れ、いちばん小さい物を取り出しては、同じ列の次を入れる。
---

## 概要

メモリに入りきらない量を並べるとき、小さく分けて並べた物を、最後にまとめて 1 本にする。磁気テープの時代からの大切な仕事で、いまもデータベースや検索の土台で動いている。k 本の先頭を毎回全部見比べると k 倍の手間がかかるが、山を使えば log k で済む。

## 仕組み

1. k 本の列の先頭を、山に入れる
2. いちばん小さい物を取り出して、答えに書く
3. 同じ列の次の物を、山に入れる
4. 山が空になるまでくり返す

## 特性・トレードオフ

- **使い道**: 外部ソート、ログの突き合わせ、LSM 木の整理

## 実装例

`mergeAll([[2,7,16],[5,10,20],[3,6,21],[4,8,9]])` の結果は `[2,3,4,5,6,7,8,9,10,16,20,21]`(図と同じ入力)。

```python
def merge_all(rows: list[list[int]]) -> list[int]:
    heap: list[list[int]] = []
    out: list[int] = []
    for r in range(len(rows)):
        heap.append([rows[r][0], r, 0])
        i = len(heap) - 1
        while i > 0 and heap[(i - 1) // 2][0] > heap[i][0]:
            q = (i - 1) // 2
            t = heap[i]
            heap[i] = heap[q]
            heap[q] = t
            i = q
    while len(heap) > 0:
        v = heap[0][0]
        r = heap[0][1]
        k = heap[0][2] + 1
        out.append(v)
        if k < len(rows[r]):
            heap[0] = [rows[r][k], r, k]
        else:
            last = heap.pop()
            if len(heap) > 0:
                heap[0] = last
        i = 0
        while True:
            s = i
            for c in range(2 * i + 1, 2 * i + 2 + 1):
                if c < len(heap) and heap[c][0] < heap[s][0]:
                    s = c
            if s == i:
                break
            t = heap[i]
            heap[i] = heap[s]
            heap[s] = t
            i = s
    return out
```

```typescript
function mergeAll(rows: number[][]): number[] {
  const heap: number[][] = [];
  const out: number[] = [];
  for (let r = 0; r < rows.length; r++) {
    heap.push([rows[r][0], r, 0]);
    let i = heap.length - 1;
    while (i > 0 && heap[Math.floor((i - 1) / 2)][0] > heap[i][0]) {
      const q = Math.floor((i - 1) / 2);
      const t = heap[i];
      heap[i] = heap[q];
      heap[q] = t;
      i = q;
    }
  }
  while (heap.length > 0) {
    const v = heap[0][0];
    const r = heap[0][1];
    const k = heap[0][2] + 1;
    out.push(v);
    if (k < rows[r].length) {
      heap[0] = [rows[r][k], r, k];
    } else {
      const last = heap.pop()!;
      if (heap.length > 0) {
        heap[0] = last;
      }
    }
    let i = 0;
    while (true) {
      let s = i;
      for (let c = 2 * i + 1; c <= 2 * i + 2; c++) {
        if (c < heap.length && heap[c][0] < heap[s][0]) {
          s = c;
        }
      }
      if (s === i) {
        break;
      }
      const t = heap[i];
      heap[i] = heap[s];
      heap[s] = t;
      i = s;
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> mergeAll(const std::vector<std::vector<int>>& rows) {
    std::vector<std::vector<int>> heap;
    std::vector<int> out;
    for (int r = 0; r < (int)rows.size(); r++) {
        heap.push_back(std::vector<int>{rows[r][0], r, 0});
        int i = (int)heap.size() - 1;
        while (i > 0 && heap[(i - 1) / 2][0] > heap[i][0]) {
            int q = (i - 1) / 2;
            std::vector<int> t = heap[i];
            heap[i] = heap[q];
            heap[q] = t;
            i = q;
        }
    }
    while ((int)heap.size() > 0) {
        int v = heap[0][0];
        int r = heap[0][1];
        int k = heap[0][2] + 1;
        out.push_back(v);
        if (k < (int)rows[r].size()) {
            heap[0] = std::vector<int>{rows[r][k], r, k};
        } else {
            std::vector<int> last = heap.back();
            heap.pop_back();
            if ((int)heap.size() > 0) {
                heap[0] = last;
            }
        }
        int i = 0;
        while (true) {
            int s = i;
            for (int c = 2 * i + 1; c <= 2 * i + 2; c++) {
                if (c < (int)heap.size() && heap[c][0] < heap[s][0]) {
                    s = c;
                }
            }
            if (s == i) {
                break;
            }
            std::vector<int> t = heap[i];
            heap[i] = heap[s];
            heap[s] = t;
            i = s;
        }
    }
    return out;
}
```

```rust
fn merge_all(rows: &[Vec<i32>]) -> Vec<i32> {
    let mut heap: Vec<Vec<i32>> = vec![];
    let mut out: Vec<i32> = vec![];
    for r in 0..rows.len() as i32 {
        heap.push(vec![rows[r as usize][0], r, 0]);
        let mut i = heap.len() as i32 - 1;
        while i > 0 && heap[((i - 1) / 2) as usize][0] > heap[i as usize][0] {
            let q = (i - 1) / 2;
            let t = heap[i as usize].clone();
            heap[i as usize] = heap[q as usize].clone();
            heap[q as usize] = t.clone();
            i = q;
        }
    }
    while heap.len() as i32 > 0 {
        let v = heap[0][0];
        let mut r = heap[0][1];
        let k = heap[0][2] + 1;
        out.push(v);
        if k < rows[r as usize].len() as i32 {
            heap[0] = vec![rows[r as usize][k as usize], r, k];
        } else {
            let last = heap.pop().unwrap();
            if heap.len() as i32 > 0 {
                heap[0] = last.clone();
            }
        }
        let mut i: i32 = 0;
        loop {
            let mut s = i;
            for c in 2 * i + 1..=2 * i + 2 {
                if c < heap.len() as i32 && heap[c as usize][0] < heap[s as usize][0] {
                    s = c;
                }
            }
            if s == i {
                break;
            }
            let t = heap[i as usize].clone();
            heap[i as usize] = heap[s as usize].clone();
            heap[s as usize] = t.clone();
            i = s;
        }
    }
    out
}
```

```csharp
static List<int> MergeAll(List<List<int>> rows)
{
    var heap = new List<List<int>>();
    var @out = new List<int>();
    for (int r = 0; r < rows.Count; r++)
    {
        heap.Add(new List<int> { rows[r][0], r, 0 });
        int i = heap.Count - 1;
        while (i > 0 && heap[(i - 1) / 2][0] > heap[i][0])
        {
            int q = (i - 1) / 2;
            List<int> t = heap[i];
            heap[i] = heap[q];
            heap[q] = t;
            i = q;
        }
    }
    while (heap.Count > 0)
    {
        int v = heap[0][0];
        int r = heap[0][1];
        int k = heap[0][2] + 1;
        @out.Add(v);
        if (k < rows[r].Count)
        {
            heap[0] = new List<int> { rows[r][k], r, k };
        }
        else
        {
            List<int> last = heap[^1];
            heap.RemoveAt(heap.Count - 1);
            if (heap.Count > 0)
            {
                heap[0] = last;
            }
        }
        int i = 0;
        while (true)
        {
            int s = i;
            for (int c = 2 * i + 1; c <= 2 * i + 2; c++)
            {
                if (c < heap.Count && heap[c][0] < heap[s][0])
                {
                    s = c;
                }
            }
            if (s == i)
            {
                break;
            }
            List<int> t = heap[i];
            heap[i] = heap[s];
            heap[s] = t;
            i = s;
        }
    }
    return @out;
}
```

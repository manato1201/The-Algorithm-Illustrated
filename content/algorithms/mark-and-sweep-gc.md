---
name: マークアンドスイープ(ごみ集め)
category: データ構造
subcategory: 木構造
complexity: 印付け O(使用中の物)、片付け O(全部)
summary: プログラムからたどれる物に印を付け、印のない物をまとめて片付ける。使い終わった記憶を、人が返さなくてよくなる。
---

## 概要

1960 年、マッカーシーは、LISP を作るとき、使い終わった記憶をいちいち返す命令を書きたくなかった。そこで「もうたどれない物はごみだ」と考え、記憶が足りなくなったら自動で片付ける仕組みを入れた。いまの多くの言語のごみ集めの、いちばん初めの形。

## 仕組み

1. 変数から直接指している物を、調べる列に入れる
2. 列から 1 つ出して印を付け、そこから指す物を列に入れる
3. 列が空になるまでくり返す
4. 全部の場所を見て、印のない物を片付ける

## 特性・トレードオフ

- **強み**: たがいに指し合う輪も片付けられる
- **困り事**: 片付けの間、プログラムが止まる

## 実装例

`markSweep([[1,2],[3],[],[1],[5],[4],[2],[]],[0])` の結果は `[4,5,6,7]`(図と同じ入力)。

```python
def mark_sweep(refs: list[list[int]], roots: list[int]) -> list[int]:
    n = len(refs)
    mark = [0] * n
    todo: list[int] = []
    out: list[int] = []
    for r in roots:
        todo.append(r)
    while len(todo) > 0:
        u = todo.pop()
        if mark[u] == 1:
            continue
        mark[u] = 1
        for v in refs[u]:
            if mark[v] == 0:
                todo.append(v)
    for u in range(n):
        if mark[u] == 0:
            out.append(u)
    return out
```

```typescript
function markSweep(refs: number[][], roots: number[]): number[] {
  const n = refs.length;
  const mark = Array<number>(n).fill(0);
  const todo: number[] = [];
  const out: number[] = [];
  for (const r of roots) {
    todo.push(r);
  }
  while (todo.length > 0) {
    const u = todo.pop()!;
    if (mark[u] === 1) {
      continue;
    }
    mark[u] = 1;
    for (const v of refs[u]) {
      if (mark[v] === 0) {
        todo.push(v);
      }
    }
  }
  for (let u = 0; u < n; u++) {
    if (mark[u] === 0) {
      out.push(u);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> markSweep(const std::vector<std::vector<int>>& refs, const std::vector<int>& roots) {
    int n = (int)refs.size();
    std::vector<int> mark(n, 0);
    std::vector<int> todo;
    std::vector<int> out;
    for (int r : roots) {
        todo.push_back(r);
    }
    while ((int)todo.size() > 0) {
        int u = todo.back();
        todo.pop_back();
        if (mark[u] == 1) {
            continue;
        }
        mark[u] = 1;
        for (int v : refs[u]) {
            if (mark[v] == 0) {
                todo.push_back(v);
            }
        }
    }
    for (int u = 0; u < n; u++) {
        if (mark[u] == 0) {
            out.push_back(u);
        }
    }
    return out;
}
```

```rust
fn mark_sweep(refs: &[Vec<i32>], roots: &[i32]) -> Vec<i32> {
    let n = refs.len() as i32;
    let mut mark = vec![0; n as usize];
    let mut todo: Vec<i32> = vec![];
    let mut out: Vec<i32> = vec![];
    for &r in roots {
        todo.push(r);
    }
    while todo.len() as i32 > 0 {
        let mut u = todo.pop().unwrap();
        if mark[u as usize] == 1 {
            continue;
        }
        mark[u as usize] = 1;
        for &v in &refs[u as usize] {
            if mark[v as usize] == 0 {
                todo.push(v);
            }
        }
    }
    for u in 0..n {
        if mark[u as usize] == 0 {
            out.push(u);
        }
    }
    out
}
```

```csharp
static List<int> MarkSweep(List<List<int>> refs, List<int> roots)
{
    int n = refs.Count;
    List<int> mark = Enumerable.Repeat(0, n).ToList();
    var todo = new List<int>();
    var @out = new List<int>();
    foreach (int r in roots)
    {
        todo.Add(r);
    }
    while (todo.Count > 0)
    {
        int u = todo[^1];
        todo.RemoveAt(todo.Count - 1);
        if (mark[u] == 1)
        {
            continue;
        }
        mark[u] = 1;
        foreach (int v in refs[u])
        {
            if (mark[v] == 0)
            {
                todo.Add(v);
            }
        }
    }
    for (int u = 0; u < n; u++)
    {
        if (mark[u] == 0)
        {
            @out.Add(u);
        }
    }
    return @out;
}
```

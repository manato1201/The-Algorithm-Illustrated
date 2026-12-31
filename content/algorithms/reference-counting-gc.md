---
name: 参照カウント
category: データ構造
subcategory: 木構造
complexity: 変えるたびに O(1)
summary: 物ごとに「何か所から指されているか」を数え、0 になったらすぐ片付ける。片付けがまた次の物の数を減らし、つながって消えていく。
---

## 概要

1960 年、コリンズが、まとめて止まるごみ集めの代わりに考えた。使い終わったその瞬間に片付くので、止まる時間が短く、動きが読みやすい。Python や Swift、C++ の共有ポインタが使っている。ただし、たがいに指し合う輪は、数が 0 にならず残ってしまう。

## 仕組み

1. 指す矢印を足したら、相手の数を 1 増やす
2. 矢印を外したら、相手の数を 1 減らす
3. 0 になったら片付け、その物が指していた相手の数も減らす
4. つながって、次々と片付く

## 特性・トレードオフ

- **弱点**: 輪は残る。弱い参照や、たまに行う印付けで補う

## 実装例

`refCount([[1,2],[3],[3],[],[5],[4]],[1,0,0,0,1,0],[0,4])` の結果は `[1,1,1,1,0,0]`(図と同じ入力)。

```python
def ref_count(refs: list[list[int]], vars: list[int], drop: list[int]) -> list[int]:
    n = len(refs)
    count = vars[:]
    gone = [0] * n
    for r in refs:
        for v in r:
            count[v] += 1
    for d in drop:
        todo = [d]
        while len(todo) > 0:
            u = todo.pop()
            count[u] -= 1
            if count[u] > 0:
                continue
            gone[u] = 1
            for v in refs[u]:
                todo.append(v)
    return gone
```

```typescript
function refCount(refs: number[][], vars: number[], drop: number[]): number[] {
  const n = refs.length;
  const count = [...vars];
  const gone = Array<number>(n).fill(0);
  for (const r of refs) {
    for (const v of r) {
      count[v]++;
    }
  }
  for (const d of drop) {
    const todo = [d];
    while (todo.length > 0) {
      const u = todo.pop()!;
      count[u]--;
      if (count[u] > 0) {
        continue;
      }
      gone[u] = 1;
      for (const v of refs[u]) {
        todo.push(v);
      }
    }
  }
  return gone;
}
```

```cpp
#include <vector>

std::vector<int> refCount(const std::vector<std::vector<int>>& refs, const std::vector<int>& vars, const std::vector<int>& drop) {
    int n = (int)refs.size();
    std::vector<int> count = vars;
    std::vector<int> gone(n, 0);
    for (const std::vector<int>& r : refs) {
        for (int v : r) {
            count[v]++;
        }
    }
    for (int d : drop) {
        std::vector<int> todo = {d};
        while ((int)todo.size() > 0) {
            int u = todo.back();
            todo.pop_back();
            count[u]--;
            if (count[u] > 0) {
                continue;
            }
            gone[u] = 1;
            for (int v : refs[u]) {
                todo.push_back(v);
            }
        }
    }
    return gone;
}
```

```rust
fn ref_count(refs: &[Vec<i32>], vars: &[i32], drop: &[i32]) -> Vec<i32> {
    let n = refs.len() as i32;
    let mut count = vars.to_vec();
    let mut gone = vec![0; n as usize];
    for r in refs {
        for &v in r {
            count[v as usize] += 1;
        }
    }
    for &d in drop {
        let mut todo = vec![d];
        while todo.len() as i32 > 0 {
            let u = todo.pop().unwrap();
            count[u as usize] -= 1;
            if count[u as usize] > 0 {
                continue;
            }
            gone[u as usize] = 1;
            for &v in &refs[u as usize] {
                todo.push(v);
            }
        }
    }
    gone
}
```

```csharp
static List<int> RefCount(List<List<int>> refs, List<int> vars, List<int> drop)
{
    int n = refs.Count;
    var count = new List<int>(vars);
    List<int> gone = Enumerable.Repeat(0, n).ToList();
    foreach (List<int> r in refs)
    {
        foreach (int v in r)
        {
            count[v]++;
        }
    }
    foreach (int d in drop)
    {
        var todo = new List<int> { d };
        while (todo.Count > 0)
        {
            int u = todo[^1];
            todo.RemoveAt(todo.Count - 1);
            count[u]--;
            if (count[u] > 0)
            {
                continue;
            }
            gone[u] = 1;
            foreach (int v in refs[u])
            {
                todo.Add(v);
            }
        }
    }
    return gone;
}
```

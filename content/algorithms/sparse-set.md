---
name: 疎集合
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: どの操作も O(1)
summary: "2 枚の配列で互いを指し合い、追加・削除・全消し・列挙を全部速くする集合。"
---

## 概要

印の配列は調べるのが速いが、全部消すのに時間がかかる。ここでは「入れた順の配列」と「値が何番目にあるかの配列」が互いに合っているかで判定するので、数を 0 に戻すだけで全部消える。ゲームの部品の管理(ECS)でよく使われる。

## 仕組み

1. dense に値を詰めて並べ、sparse にその場所を書く
2. 入っているかは「sparse の指す場所に、本当に自分がいるか」で調べる
3. 消すときは、最後の値をその場所へ移す

## 特性・トレードオフ

- **計算量**: 追加・削除・検査・全消しが O(1)
- **列挙**: 詰まっているので、入っている数だけ読めばよい
- **短所**: 値の範囲の分だけ場所がいる

## 実装例

`sparseSet([5,2,7,1],[2,7],8)` の結果は `[5,1]`(図と同じ入力)。

```python
def sparse_set(adds: list[int], drops: list[int], n: int) -> list[int]:
    dense = [0] * n
    sparse = [0] * n
    size = 0
    for v in adds:
        dense[size] = v
        sparse[v] = size
        size += 1
    for v in drops:
        at = sparse[v]
        last = dense[size - 1]
        dense[at] = last
        sparse[last] = at
        size -= 1
    out: list[int] = []
    for i in range(size):
        out.append(dense[i])
    return out
```

```typescript
function sparseSet(adds: number[], drops: number[], n: number): number[] {
  const dense = Array<number>(n).fill(0);
  const sparse = Array<number>(n).fill(0);
  let size = 0;
  for (const v of adds) {
    dense[size] = v;
    sparse[v] = size;
    size++;
  }
  for (const v of drops) {
    const at = sparse[v];
    const last = dense[size - 1];
    dense[at] = last;
    sparse[last] = at;
    size--;
  }
  const out: number[] = [];
  for (let i = 0; i < size; i++) {
    out.push(dense[i]);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> sparseSet(const std::vector<int>& adds, const std::vector<int>& drops, int n) {
    std::vector<int> dense(n, 0);
    std::vector<int> sparse(n, 0);
    int size = 0;
    for (int v : adds) {
        dense[size] = v;
        sparse[v] = size;
        size++;
    }
    for (int v : drops) {
        int at = sparse[v];
        int last = dense[size - 1];
        dense[at] = last;
        sparse[last] = at;
        size--;
    }
    std::vector<int> out;
    for (int i = 0; i < size; i++) {
        out.push_back(dense[i]);
    }
    return out;
}
```

```rust
fn sparse_set(adds: &[i32], drops: &[i32], n: i32) -> Vec<i32> {
    let mut dense = vec![0; n as usize];
    let mut sparse = vec![0; n as usize];
    let mut size: i32 = 0;
    for &v in adds {
        dense[size as usize] = v;
        sparse[v as usize] = size;
        size += 1;
    }
    for &v in drops {
        let at = sparse[v as usize];
        let last = dense[(size - 1) as usize];
        dense[at as usize] = last;
        sparse[last as usize] = at;
        size -= 1;
    }
    let mut out: Vec<i32> = vec![];
    for i in 0..size {
        out.push(dense[i as usize]);
    }
    out
}
```

```csharp
static List<int> SparseSet(List<int> adds, List<int> drops, int n)
{
    List<int> dense = Enumerable.Repeat(0, n).ToList();
    List<int> sparse = Enumerable.Repeat(0, n).ToList();
    int size = 0;
    foreach (int v in adds)
    {
        dense[size] = v;
        sparse[v] = size;
        size++;
    }
    foreach (int v in drops)
    {
        int at = sparse[v];
        int last = dense[size - 1];
        dense[at] = last;
        sparse[last] = at;
        size--;
    }
    var @out = new List<int>();
    for (int i = 0; i < size; i++)
    {
        @out.Add(dense[i]);
    }
    return @out;
}
```

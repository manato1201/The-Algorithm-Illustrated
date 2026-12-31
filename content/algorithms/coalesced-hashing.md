---
name: 合体ハッシュ法
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: 平均 O(1)
summary: 表の空いている所にぶつかった値を置き、「次はどこ」という番号でつなぐ、鎖と空き探しのいいとこ取りのハッシュ表。
---

## 概要

外に鎖をのばす方法は場所を余分に使い、空きを順に探す方法は、かたまりができて遅くなる。1965 年、ウィリアムズは、表の中の空きを使いながら番号でつなぐ方法を考えた。違う鎖が途中で合わさることから「合体」と呼ばれる。表がほとんど埋まっても、速さが落ちにくい。

## 仕組み

1. ハッシュで決まる場所が空いていれば、そこに置く
2. ふさがっていれば、鎖の終わりまで進む
3. 表の後ろから空きを探して置く
4. 鎖の終わりから、そこへ番号でつなぐ

## 特性・トレードオフ

- **名前の由来**: 別の鎖の途中に置かれた値で、鎖が合わさる
- **改良**: ぶつかり専用の場所を少し用意しておく

## 実装例

`coalesced([21,34,10,43,55,32,20],11)` の結果は `[55,34,-1,-1,-1,-1,20,32,43,10,21]`(図と同じ入力)。

```python
def coalesced(keys: list[int], m: int) -> list[int]:
    val = [-1] * m
    next_ = [-1] * m
    free = m - 1
    for k in keys:
        at = k % m
        if val[at] >= 0:
            while next_[at] >= 0:
                at = next_[at]
            while val[free] >= 0:
                free -= 1
            next_[at] = free
            at = free
        val[at] = k
    return val
```

```typescript
function coalesced(keys: number[], m: number): number[] {
  const val = Array<number>(m).fill(-1);
  const next = Array<number>(m).fill(-1);
  let free = m - 1;
  for (const k of keys) {
    let at = k % m;
    if (val[at] >= 0) {
      while (next[at] >= 0) {
        at = next[at];
      }
      while (val[free] >= 0) {
        free--;
      }
      next[at] = free;
      at = free;
    }
    val[at] = k;
  }
  return val;
}
```

```cpp
#include <vector>

std::vector<int> coalesced(const std::vector<int>& keys, int m) {
    std::vector<int> val(m, -1);
    std::vector<int> next(m, -1);
    int free = m - 1;
    for (int k : keys) {
        int at = k % m;
        if (val[at] >= 0) {
            while (next[at] >= 0) {
                at = next[at];
            }
            while (val[free] >= 0) {
                free--;
            }
            next[at] = free;
            at = free;
        }
        val[at] = k;
    }
    return val;
}
```

```rust
fn coalesced(keys: &[i32], m: i32) -> Vec<i32> {
    let mut val = vec![-1; m as usize];
    let mut next = vec![-1; m as usize];
    let mut free = m - 1;
    for &k in keys {
        let mut at = k % m;
        if val[at as usize] >= 0 {
            while next[at as usize] >= 0 {
                at = next[at as usize];
            }
            while val[free as usize] >= 0 {
                free -= 1;
            }
            next[at as usize] = free;
            at = free;
        }
        val[at as usize] = k;
    }
    val
}
```

```csharp
static List<int> Coalesced(List<int> keys, int m)
{
    List<int> val = Enumerable.Repeat(-1, m).ToList();
    List<int> next = Enumerable.Repeat(-1, m).ToList();
    int free = m - 1;
    foreach (int k in keys)
    {
        int at = k % m;
        if (val[at] >= 0)
        {
            while (next[at] >= 0)
            {
                at = next[at];
            }
            while (val[free] >= 0)
            {
                free--;
            }
            next[at] = free;
            at = free;
        }
        val[at] = k;
    }
    return val;
}
```

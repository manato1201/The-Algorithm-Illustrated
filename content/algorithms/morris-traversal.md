---
name: モリスの巡回
category: データ構造
subcategory: 木構造
complexity: O(n)、追加の場所 O(1)
summary: 再帰もスタックも使わず、空いている枝を一時的に使って木を順に読む。
---

## 概要

二分木を順に読むには、戻り道を覚えるためのスタックがいる。葉の右の枝はいつも空いているので、そこに「戻る先」を書いておけば、覚える場所がいらない。通り終わったら消すので、木はもとの形に戻る。

## 仕組み

1. 左の子がなければ、自分を読んで右へ進む
2. 左の子があれば、左の部分木の右端を探す
3. 右端に自分への戻り道がなければ付けて左へ、あれば消して自分を読み右へ

## 特性・トレードオフ

- **計算量**: どの枝も通るのは決まった回数だけなので O(n)
- **長所**: 木がどれだけ深くても、使う場所が増えない
- **注意**: 途中で木の形が変わるので、同時に読むと壊れる

## 実装例

`morris([1,3,-1,5,-1,-1,-1],[2,4,-1,-1,6,-1,-1],[6,3,7,2,4,1,5])` の結果は `[1,2,3,4,5,6,7]`(図と同じ入力)。

```python
def morris(left: list[int], right: list[int], key: list[int]) -> list[int]:
    right = right[:]
    out: list[int] = []
    v = 0
    while v >= 0:
        if left[v] < 0:
            out.append(key[v])
            v = right[v]
            continue
        u = left[v]
        while right[u] >= 0 and right[u] != v:
            u = right[u]
        if right[u] < 0:
            right[u] = v
            v = left[v]
        else:
            right[u] = -1
            out.append(key[v])
            v = right[v]
    return out
```

```typescript
function morris(left: number[], right: number[], key: number[]): number[] {
  right = [...right];
  const out: number[] = [];
  let v = 0;
  while (v >= 0) {
    if (left[v] < 0) {
      out.push(key[v]);
      v = right[v];
      continue;
    }
    let u = left[v];
    while (right[u] >= 0 && right[u] !== v) {
      u = right[u];
    }
    if (right[u] < 0) {
      right[u] = v;
      v = left[v];
    } else {
      right[u] = -1;
      out.push(key[v]);
      v = right[v];
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> morris(const std::vector<int>& left, std::vector<int> right, const std::vector<int>& key) {
    std::vector<int> out;
    int v = 0;
    while (v >= 0) {
        if (left[v] < 0) {
            out.push_back(key[v]);
            v = right[v];
            continue;
        }
        int u = left[v];
        while (right[u] >= 0 && right[u] != v) {
            u = right[u];
        }
        if (right[u] < 0) {
            right[u] = v;
            v = left[v];
        } else {
            right[u] = -1;
            out.push_back(key[v]);
            v = right[v];
        }
    }
    return out;
}
```

```rust
fn morris(left: &[i32], right: &[i32], key: &[i32]) -> Vec<i32> {
    let mut right = right.to_vec();
    let mut out: Vec<i32> = vec![];
    let mut v: i32 = 0;
    while v >= 0 {
        if left[v as usize] < 0 {
            out.push(key[v as usize]);
            v = right[v as usize];
            continue;
        }
        let mut u = left[v as usize];
        while right[u as usize] >= 0 && right[u as usize] != v {
            u = right[u as usize];
        }
        if right[u as usize] < 0 {
            right[u as usize] = v;
            v = left[v as usize];
        } else {
            right[u as usize] = -1;
            out.push(key[v as usize]);
            v = right[v as usize];
        }
    }
    out
}
```

```csharp
static List<int> Morris(List<int> left, List<int> right, List<int> key)
{
    right = new List<int>(right);
    var @out = new List<int>();
    int v = 0;
    while (v >= 0)
    {
        if (left[v] < 0)
        {
            @out.Add(key[v]);
            v = right[v];
            continue;
        }
        int u = left[v];
        while (right[u] >= 0 && right[u] != v)
        {
            u = right[u];
        }
        if (right[u] < 0)
        {
            right[u] = v;
            v = left[v];
        }
        else
        {
            right[u] = -1;
            @out.Add(key[v]);
            v = right[v];
        }
    }
    return @out;
}
```

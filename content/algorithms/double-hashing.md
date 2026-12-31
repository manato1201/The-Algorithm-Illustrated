---
name: 二重ハッシュ法
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: 平均 O(1)
summary: ずらす幅も値ごとに変えて、かたまりができないようにするハッシュ表。
---

## 概要

線形探査は、同じ場所に当たった値がみな同じ道をたどるので、かたまりが育つ。2 つ目のハッシュ関数で「何個ずつ飛ぶか」を決めれば、同じ場所に当たっても、次に見る場所はばらばらになる。

## 仕組み

1. 1 つ目のハッシュ関数で、始まりの場所を決める
2. 2 つ目のハッシュ関数で、飛ぶ幅を決める(0 にはしない)
3. 空きに当たるまで、その幅で飛ぶ

## 特性・トレードオフ

- **条件**: 飛ぶ幅と表の大きさが互いに素(大きさを素数にする)
- **長所**: かなり詰めても遅くなりにくい
- **短所**: 飛び飛びに読むので、メモリの読み方では線形探査に負ける

## 実装例

`doubleHashing([18,41,22,44,59,32,31,57],13)` の結果は `[-1,-1,41,-1,32,18,44,59,57,22,-1,-1,31]`(図と同じ入力)。

```python
def double_hashing(a: list[int], size: int) -> list[int]:
    table = [-1] * size
    for v in a:
        i = v % size
        step = 1 + v % (size - 2)
        while table[i] >= 0:
            i = (i + step) % size
        table[i] = v
    return table
```

```typescript
function doubleHashing(a: number[], size: number): number[] {
  const table = Array<number>(size).fill(-1);
  for (const v of a) {
    let i = v % size;
    const step = 1 + v % (size - 2);
    while (table[i] >= 0) {
      i = (i + step) % size;
    }
    table[i] = v;
  }
  return table;
}
```

```cpp
#include <vector>

std::vector<int> doubleHashing(const std::vector<int>& a, int size) {
    std::vector<int> table(size, -1);
    for (int v : a) {
        int i = v % size;
        int step = 1 + v % (size - 2);
        while (table[i] >= 0) {
            i = (i + step) % size;
        }
        table[i] = v;
    }
    return table;
}
```

```rust
fn double_hashing(a: &[i32], size: i32) -> Vec<i32> {
    let mut table = vec![-1; size as usize];
    for &v in a {
        let mut i = v % size;
        let step = 1 + v % (size - 2);
        while table[i as usize] >= 0 {
            i = (i + step) % size;
        }
        table[i as usize] = v;
    }
    table
}
```

```csharp
static List<int> DoubleHashing(List<int> a, int size)
{
    List<int> table = Enumerable.Repeat(-1, size).ToList();
    foreach (int v in a)
    {
        int i = v % size;
        int step = 1 + v % (size - 2);
        while (table[i] >= 0)
        {
            i = (i + step) % size;
        }
        table[i] = v;
    }
    return table;
}
```

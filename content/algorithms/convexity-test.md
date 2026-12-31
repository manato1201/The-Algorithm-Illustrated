---
name: 凸多角形の判定
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(n)
summary: 多角形にへこみがあるかを、角を順に曲がりながら調べる。
---

## 概要

凸な多角形なら、辺に沿って歩くとき、いつも同じ向きに曲がる。1 か所でも逆に曲がれば、そこがへこんでいる。当たり判定などの速い方法は凸な形だけに使えるので、先に確かめておく。

## 仕組み

1. 続いた 3 つの頂点の外積を順に計算する
2. 符号が全部同じなら凸
3. 違う符号が出たら、その頂点でへこんでいる

## 特性・トレードオフ

- **計算量**: 頂点の数だけ
- **注意**: 星形のように自分と交わる形は、別に確かめる

## 実装例

`dents([[1,1],[7,0],[10,4],[6,5],[8,9],[2,8]])` の結果は `[3]`(図と同じ入力)。

```python
def dents(p: list[list[int]]) -> list[int]:
    n = len(p)
    out: list[int] = []
    for i in range(n):
        a = p[(i + n - 1) % n]
        b = p[i]
        c = p[(i + 1) % n]
        v = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])
        if v < 0:
            out.append(i)
    return out
```

```typescript
function dents(p: number[][]): number[] {
  const n = p.length;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n];
    const b = p[i];
    const c = p[(i + 1) % n];
    const v = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (v < 0) {
      out.push(i);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> dents(const std::vector<std::vector<int>>& p) {
    int n = (int)p.size();
    std::vector<int> out;
    for (int i = 0; i < n; i++) {
        std::vector<int> a = p[(i + n - 1) % n];
        std::vector<int> b = p[i];
        std::vector<int> c = p[(i + 1) % n];
        int v = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
        if (v < 0) {
            out.push_back(i);
        }
    }
    return out;
}
```

```rust
fn dents(p: &[Vec<i32>]) -> Vec<i32> {
    let n = p.len() as i32;
    let mut out: Vec<i32> = vec![];
    for i in 0..n {
        let a = p[((i + n - 1) % n) as usize].clone();
        let b = p[i as usize].clone();
        let c = p[((i + 1) % n) as usize].clone();
        let v = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
        if v < 0 {
            out.push(i);
        }
    }
    out
}
```

```csharp
static List<int> Dents(List<List<int>> p)
{
    int n = p.Count;
    var @out = new List<int>();
    for (int i = 0; i < n; i++)
    {
        List<int> a = p[(i + n - 1) % n];
        List<int> b = p[i];
        List<int> c = p[(i + 1) % n];
        int v = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
        if (v < 0)
        {
            @out.Add(i);
        }
    }
    return @out;
}
```

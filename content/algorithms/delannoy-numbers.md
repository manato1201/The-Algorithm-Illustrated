---
name: デラノワ数(斜めも使える道の数)
category: 動的計画法
subcategory: 数列・部分列
complexity: O(縦 × 横)
summary: 右・上・斜めの 3 つの動きで、升目の角から角まで行く道の数。となり 3 つのマスを足すだけで求まる。
---

## 概要

1895 年、フランスの軍人で数学好きのデラノワが、チェスのクイーンやキングの動く道の数として調べた。斜めが加わるだけで、組み合わせの式 1 つでは書けなくなるが、表に足していけばすぐに出る。2 つの DNA を並べる方法の数も、同じ数になる。

## 仕組み

1. 左はしと下のはしは、1 通り
2. ほかのマスは、左・下・斜め下の 3 つを足す
3. 角のマスが答え

## 特性・トレードオフ

- **仲間**: 地面にもぐらない道だけにすると、シュレーダー数になる

## 実装例

`delannoy(5,5)` の結果は `1683`(図と同じ入力)。

```python
def delannoy(h: int, w: int) -> int:
    t = [[1] * (w + 1) for _ in range(h + 1)]
    for r in range(1, h + 1):
        for c in range(1, w + 1):
            t[r][c] = t[r - 1][c] + t[r][c - 1] + t[r - 1][c - 1]
    return t[h][w]
```

```typescript
function delannoy(h: number, w: number): number {
  const t = Array.from({ length: h + 1 }, () => Array<number>(w + 1).fill(1));
  for (let r = 1; r <= h; r++) {
    for (let c = 1; c <= w; c++) {
      t[r][c] = t[r - 1][c] + t[r][c - 1] + t[r - 1][c - 1];
    }
  }
  return t[h][w];
}
```

```cpp
#include <vector>

int delannoy(int h, int w) {
    std::vector<std::vector<int>> t(h + 1, std::vector<int>(w + 1, 1));
    for (int r = 1; r <= h; r++) {
        for (int c = 1; c <= w; c++) {
            t[r][c] = t[r - 1][c] + t[r][c - 1] + t[r - 1][c - 1];
        }
    }
    return t[h][w];
}
```

```rust
fn delannoy(h: i32, w: i32) -> i32 {
    let mut t = vec![vec![1; (w + 1) as usize]; (h + 1) as usize];
    for r in 1..=h {
        for c in 1..=w {
            t[r as usize][c as usize] = t[(r - 1) as usize][c as usize] + t[r as usize][(c - 1) as usize] + t[(r - 1) as usize][(c - 1) as usize];
        }
    }
    t[h as usize][w as usize]
}
```

```csharp
static int Delannoy(int h, int w)
{
    List<List<int>> t = Enumerable.Range(0, h + 1).Select(_ => Enumerable.Repeat(1, w + 1).ToList()).ToList();
    for (int r = 1; r <= h; r++)
    {
        for (int c = 1; c <= w; c++)
        {
            t[r][c] = t[r - 1][c] + t[r][c - 1] + t[r - 1][c - 1];
        }
    }
    return t[h][w];
}
```

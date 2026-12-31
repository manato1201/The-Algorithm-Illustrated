---
name: 向きの判定
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(1)
summary: "3 つの点が左回りか、右回りか、一直線かを、外積の符号だけで見分ける。"
---

## 概要

計算幾何のほとんどの方法は、この小さな判定の積み重ねでできている。角度を求めると割り算や三角関数の誤差が入るが、外積なら掛け算と引き算だけで、整数なら誤差もない。

## 仕組み

1. 2 つの辺のベクトル b − a と c − a を作る
2. 外積 (bx−ax)(cy−ay) − (by−ay)(cx−ax) を計算する
3. 正なら左回り、負なら右回り、0 なら一直線

## 特性・トレードオフ

- **値の意味**: 3 点の三角形の面積の 2 倍(符号つき)
- **使いどころ**: 凸包、線分の交差、点の内外
- **注意**: 小数では、0 に近いときの扱いを決めておく

## 実装例

`orientation([1,1],[6,4],[[2,6],[7,1],[11,7],[4,0],[8,9]])` の結果は `[1,-1,0,-1,1]`(図と同じ入力)。

```python
def orientation(a: list[int], b: list[int], pts: list[list[int]]) -> list[int]:
    out: list[int] = []
    for c in pts:
        v = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        out.append(1 if v > 0 else -1 if v < 0 else 0)
    return out
```

```typescript
function orientation(a: number[], b: number[], pts: number[][]): number[] {
  const out: number[] = [];
  for (const c of pts) {
    const v = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    out.push(v > 0 ? 1 : v < 0 ? -1 : 0);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> orientation(const std::vector<int>& a, const std::vector<int>& b, const std::vector<std::vector<int>>& pts) {
    std::vector<int> out;
    for (const std::vector<int>& c : pts) {
        int v = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        out.push_back(v > 0 ? 1 : v < 0 ? -1 : 0);
    }
    return out;
}
```

```rust
fn orientation(a: &[i32], b: &[i32], pts: &[Vec<i32>]) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    for c in pts {
        let v = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        out.push(if v > 0 { 1 } else { if v < 0 { -1 } else { 0 } });
    }
    out
}
```

```csharp
static List<int> Orientation(List<int> a, List<int> b, List<List<int>> pts)
{
    var @out = new List<int>();
    foreach (List<int> c in pts)
    {
        int v = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        @out.Add(v > 0 ? 1 : v < 0 ? -1 : 0);
    }
    return @out;
}
```

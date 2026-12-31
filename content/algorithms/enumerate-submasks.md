---
name: 部分集合の部分集合を列挙する
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: 全体で O(3ⁿ)
summary: (s − 1) と元の集合の and を取るだけで、ある集合の部分集合を、むだなく全部たどる。
---

## 概要

全部の数を調べて「部分集合か」を確かめると、すかすかの集合でも 2ⁿ 回かかる。1 を引くと、いちばん下の 1 が消えてその下が全部 1 になる。元の集合に無い所を and で消せば、ちょうど次に小さい部分集合になる。割り当ての動的計画法で必ず使う。

## 仕組み

1. s を元の集合 mask から始める
2. s を (s − 1) and mask に置きかえる
3. 0 になったら終わり

## 特性・トレードオフ

- **計算量**: 全部の mask で行うと 3ⁿ(4ⁿ ではない)
- **なぜ 3ⁿ**: どの要素も「入らない・mask だけ・s にも」の 3 通り

## 実装例

`submasks(13,4)` の結果は `[13,12,9,8,5,4,1,0]`(図と同じ入力)。

```python
def submasks(mask: int, bits: int) -> list[int]:
    out: list[int] = []
    s = mask
    while True:
        out.append(s)
        if s == 0:
            break
        s = s - 1 & mask
    return out
```

```typescript
function submasks(mask: number, bits: number): number[] {
  const out: number[] = [];
  let s = mask;
  while (true) {
    out.push(s);
    if (s === 0) {
      break;
    }
    s = s - 1 & mask;
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> submasks(int mask, int bits) {
    std::vector<int> out;
    int s = mask;
    while (true) {
        out.push_back(s);
        if (s == 0) {
            break;
        }
        s = s - 1 & mask;
    }
    return out;
}
```

```rust
fn submasks(mask: i32, bits: i32) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let mut s = mask;
    loop {
        out.push(s);
        if s == 0 {
            break;
        }
        s = s - 1 & mask;
    }
    out
}
```

```csharp
static List<int> Submasks(int mask, int bits)
{
    var @out = new List<int>();
    int s = mask;
    while (true)
    {
        @out.Add(s);
        if (s == 0)
        {
            break;
        }
        s = s - 1 & mask;
    }
    return @out;
}
```

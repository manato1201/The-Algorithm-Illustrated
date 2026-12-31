---
name: らせん状の走査
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(行 × 列)
summary: 上・右・下・左の壁を 1 つずつ内側へ寄せながら、表をうず巻きの順に読む。
---

## 概要

端に着いたら向きを変える、という動きを if で書くと、すぐに複雑になって間違える。「まだ読んでいない四角い範囲」の 4 つの壁だけを覚え、1 辺読むたびに壁を寄せるとすれば、形が正方形でなくても、同じ書き方で正しく動く。

## 仕組み

1. 上の壁の行を左から右へ読み、上の壁を下げる
2. 右の壁の列、下の壁の行、左の壁の列も同じように読む
3. 壁が交わったら終わり

## 特性・トレードオフ

- **計算量**: 1 マス 1 回だけ
- **注意**: 残りが 1 行だけのとき、同じ行を戻って読まない

## 実装例

`spiral([[1,2,3,4,5],[14,15,16,17,6],[13,20,19,18,7],[12,11,10,9,8]])` の結果は `[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]`(図と同じ入力)。

```python
def spiral(a: list[list[int]]) -> list[int]:
    top = 0
    bottom = len(a) - 1
    left = 0
    right = len(a[0]) - 1
    out: list[int] = []
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            out.append(a[top][c])
        top += 1
        for r in range(top, bottom + 1):
            out.append(a[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                out.append(a[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                out.append(a[r][left])
            left += 1
    return out
```

```typescript
function spiral(a: number[][]): number[] {
  let top = 0;
  let bottom = a.length - 1;
  let left = 0;
  let right = a[0].length - 1;
  const out: number[] = [];
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) {
      out.push(a[top][c]);
    }
    top++;
    for (let r = top; r <= bottom; r++) {
      out.push(a[r][right]);
    }
    right--;
    if (top <= bottom) {
      for (let c = right; c >= left; c--) {
        out.push(a[bottom][c]);
      }
      bottom--;
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) {
        out.push(a[r][left]);
      }
      left++;
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> spiral(const std::vector<std::vector<int>>& a) {
    int top = 0;
    int bottom = (int)a.size() - 1;
    int left = 0;
    int right = (int)a[0].size() - 1;
    std::vector<int> out;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) {
            out.push_back(a[top][c]);
        }
        top++;
        for (int r = top; r <= bottom; r++) {
            out.push_back(a[r][right]);
        }
        right--;
        if (top <= bottom) {
            for (int c = right; c >= left; c--) {
                out.push_back(a[bottom][c]);
            }
            bottom--;
        }
        if (left <= right) {
            for (int r = bottom; r >= top; r--) {
                out.push_back(a[r][left]);
            }
            left++;
        }
    }
    return out;
}
```

```rust
fn spiral(a: &[Vec<i32>]) -> Vec<i32> {
    let mut top: i32 = 0;
    let mut bottom = a.len() as i32 - 1;
    let mut left: i32 = 0;
    let mut right = a[0].len() as i32 - 1;
    let mut out: Vec<i32> = vec![];
    while top <= bottom && left <= right {
        for c in left..=right {
            out.push(a[top as usize][c as usize]);
        }
        top += 1;
        for r in top..=bottom {
            out.push(a[r as usize][right as usize]);
        }
        right -= 1;
        if top <= bottom {
            for c in (left..=right).rev() {
                out.push(a[bottom as usize][c as usize]);
            }
            bottom -= 1;
        }
        if left <= right {
            for r in (top..=bottom).rev() {
                out.push(a[r as usize][left as usize]);
            }
            left += 1;
        }
    }
    out
}
```

```csharp
static List<int> Spiral(List<List<int>> a)
{
    int top = 0;
    int bottom = a.Count - 1;
    int left = 0;
    int right = a[0].Count - 1;
    var @out = new List<int>();
    while (top <= bottom && left <= right)
    {
        for (int c = left; c <= right; c++)
        {
            @out.Add(a[top][c]);
        }
        top++;
        for (int r = top; r <= bottom; r++)
        {
            @out.Add(a[r][right]);
        }
        right--;
        if (top <= bottom)
        {
            for (int c = right; c >= left; c--)
            {
                @out.Add(a[bottom][c]);
            }
            bottom--;
        }
        if (left <= right)
        {
            for (int r = bottom; r >= top; r--)
            {
                @out.Add(a[r][left]);
            }
            left++;
        }
    }
    return @out;
}
```

---
name: "3 回の反転による回転"
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)
summary: 列を k だけ回すとき、前・後ろ・全体の順に裏返すだけで、余分な場所を使わずに済む。
---

## 概要

文章を編集するとき、大きな塊を別の場所へ動かしたい。写しを置く場所がなくても、2 つの部分をそれぞれ裏返し、全体をもう一度裏返せば入れ替わる。1970 年代のテキストエディタで使われ、「手のひらを裏返してみれば分かる」と説明された有名な工夫。

## 仕組み

1. 前の n − k 個を裏返す
2. 後ろの k 個を裏返す
3. 全体を裏返す

## 特性・トレードオフ

- **計算量**: どの要素も 2 回動くだけ。余分な場所はいらない
- **なぜ正しい**: 全体を裏返すと前後が入れ替わり、中の向きは 2 回の裏返しで元に戻る

## 実装例

`rotateRight([1,2,3,4,5,6,7,8],3)` の結果は `[6,7,8,1,2,3,4,5]`(図と同じ入力)。

```python
def flip(a: list[int], from_: int, to: int) -> None:
    l = from_
    r = to - 1
    while l < r:
        a[l], a[r] = a[r], a[l]
        l += 1
        r -= 1


def rotate_right(data: list[int], k: int) -> list[int]:
    a = data[:]
    n = len(a)
    flip(a, 0, n - k)
    flip(a, n - k, n)
    flip(a, 0, n)
    return a
```

```typescript
function flip(a: number[], from: number, to: number): void {
  let l = from;
  let r = to - 1;
  while (l < r) {
    [a[l], a[r]] = [a[r], a[l]];
    l++;
    r--;
  }
}

function rotateRight(data: number[], k: number): number[] {
  const a = [...data];
  const n = a.length;
  flip(a, 0, n - k);
  flip(a, n - k, n);
  flip(a, 0, n);
  return a;
}
```

```cpp
#include <utility>
#include <vector>

void flip(std::vector<int>& a, int from, int to) {
    int l = from;
    int r = to - 1;
    while (l < r) {
        std::swap(a[l], a[r]);
        l++;
        r--;
    }
}

std::vector<int> rotateRight(const std::vector<int>& data, int k) {
    std::vector<int> a = data;
    int n = (int)a.size();
    flip(a, 0, n - k);
    flip(a, n - k, n);
    flip(a, 0, n);
    return a;
}
```

```rust
fn flip(a: &mut Vec<i32>, from: i32, to: i32) {
    let mut l = from;
    let mut r = to - 1;
    while l < r {
        a.swap(l as usize, r as usize);
        l += 1;
        r -= 1;
    }
}

fn rotate_right(data: &[i32], k: i32) -> Vec<i32> {
    let mut a = data.to_vec();
    let n = a.len() as i32;
    flip(&mut a, 0, n - k);
    flip(&mut a, n - k, n);
    flip(&mut a, 0, n);
    a
}
```

```csharp
static void Flip(List<int> a, int from, int to)
{
    int l = from;
    int r = to - 1;
    while (l < r)
    {
        (a[l], a[r]) = (a[r], a[l]);
        l++;
        r--;
    }
}

static List<int> RotateRight(List<int> data, int k)
{
    var a = new List<int>(data);
    int n = a.Count;
    Flip(a, 0, n - k);
    Flip(a, n - k, n);
    Flip(a, 0, n);
    return a;
}
```

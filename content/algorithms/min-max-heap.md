---
name: 両端ヒープ
category: データ構造
subcategory: 木構造
complexity: 最小も最大も O(1)
summary: 段ごとに「小さい方の段」「大きい方の段」を交互にして、最小と最大の両方をすぐ取れるヒープ。
---

## 概要

ふつうのヒープは、最小か最大の片方しかすぐに分からない。偶数の段は子孫のどれよりも小さく、奇数の段はどれよりも大きい、と決めておけば、根が最小、その子の大きい方が最大になる。1986 年に考えられた。

## 仕組み

1. 最後の場所に値を置く
2. 親と比べ、段の決まりに反していれば入れ替える
3. そのあとは、2 段上の「祖父」とだけ比べて上がる

## 特性・トレードオフ

- **計算量**: 追加・取り出しが O(log n)、最小と最大を見るのは O(1)
- **使いどころ**: 上限つきの優先度付きキュー(いっぱいなら最大を捨てる)

## 実装例

`minMaxHeap([8,71,41,31,10,11,16,46,5])` の結果は `[5,71]`(図と同じ入力)。

```python
def is_min_level(i: int) -> bool:
    v = i + 1
    level = 0
    while v > 1:
        v = v // 2
        level += 1
    return level % 2 == 0


def min_max_heap(a: list[int]) -> list[int]:
    h: list[int] = []
    for v in a:
        h.append(v)
        i = len(h) - 1
        low = is_min_level(i)
        if i > 0:
            p = (i - 1) // 2
            if h[i] > h[p] if low else h[i] < h[p]:
                h[i], h[p] = h[p], h[i]
                i = p
                low = not low
        while i > 2:
            g = ((i - 1) // 2 - 1) // 2
            up = h[i] < h[g] if low else h[i] > h[g]
            if not up:
                break
            h[i], h[g] = h[g], h[i]
            i = g
    top = 2 if h[2] > h[1] else 1
    return [h[0], h[top]]
```

```typescript
function isMinLevel(i: number): boolean {
  let v = i + 1;
  let level = 0;
  while (v > 1) {
    v = Math.floor(v / 2);
    level++;
  }
  return level % 2 === 0;
}

function minMaxHeap(a: number[]): number[] {
  const h: number[] = [];
  for (const v of a) {
    h.push(v);
    let i = h.length - 1;
    let low = isMinLevel(i);
    if (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (low ? h[i] > h[p] : h[i] < h[p]) {
        [h[i], h[p]] = [h[p], h[i]];
        i = p;
        low = !low;
      }
    }
    while (i > 2) {
      const g = Math.floor((Math.floor((i - 1) / 2) - 1) / 2);
      const up = low ? h[i] < h[g] : h[i] > h[g];
      if (!up) {
        break;
      }
      [h[i], h[g]] = [h[g], h[i]];
      i = g;
    }
  }
  const top = h[2] > h[1] ? 2 : 1;
  return [h[0], h[top]];
}
```

```cpp
#include <utility>
#include <vector>

bool isMinLevel(int i) {
    int v = i + 1;
    int level = 0;
    while (v > 1) {
        v = v / 2;
        level++;
    }
    return level % 2 == 0;
}

std::vector<int> minMaxHeap(const std::vector<int>& a) {
    std::vector<int> h;
    for (int v : a) {
        h.push_back(v);
        int i = (int)h.size() - 1;
        bool low = isMinLevel(i);
        if (i > 0) {
            int p = (i - 1) / 2;
            if (low ? h[i] > h[p] : h[i] < h[p]) {
                std::swap(h[i], h[p]);
                i = p;
                low = !low;
            }
        }
        while (i > 2) {
            int g = ((i - 1) / 2 - 1) / 2;
            bool up = low ? h[i] < h[g] : h[i] > h[g];
            if (!up) {
                break;
            }
            std::swap(h[i], h[g]);
            i = g;
        }
    }
    int top = h[2] > h[1] ? 2 : 1;
    return std::vector<int>{h[0], h[top]};
}
```

```rust
fn is_min_level(i: i32) -> bool {
    let mut v = i + 1;
    let mut level: i32 = 0;
    while v > 1 {
        v = v / 2;
        level += 1;
    }
    level % 2 == 0
}

fn min_max_heap(a: &[i32]) -> Vec<i32> {
    let mut h: Vec<i32> = vec![];
    for &v in a {
        h.push(v);
        let mut i = h.len() as i32 - 1;
        let mut low = is_min_level(i);
        if i > 0 {
            let p = (i - 1) / 2;
            if if low { h[i as usize] > h[p as usize] } else { h[i as usize] < h[p as usize] } {
                h.swap(i as usize, p as usize);
                i = p;
                low = !low;
            }
        }
        while i > 2 {
            let g = ((i - 1) / 2 - 1) / 2;
            let up = if low { h[i as usize] < h[g as usize] } else { h[i as usize] > h[g as usize] };
            if !up {
                break;
            }
            h.swap(i as usize, g as usize);
            i = g;
        }
    }
    let top = if h[2] > h[1] { 2 } else { 1 };
    vec![h[0], h[top as usize]]
}
```

```csharp
static bool IsMinLevel(int i)
{
    int v = i + 1;
    int level = 0;
    while (v > 1)
    {
        v = v / 2;
        level++;
    }
    return level % 2 == 0;
}

static List<int> MinMaxHeap(List<int> a)
{
    var h = new List<int>();
    foreach (int v in a)
    {
        h.Add(v);
        int i = h.Count - 1;
        bool low = IsMinLevel(i);
        if (i > 0)
        {
            int p = (i - 1) / 2;
            if (low ? h[i] > h[p] : h[i] < h[p])
            {
                (h[i], h[p]) = (h[p], h[i]);
                i = p;
                low = !low;
            }
        }
        while (i > 2)
        {
            int g = ((i - 1) / 2 - 1) / 2;
            bool up = low ? h[i] < h[g] : h[i] > h[g];
            if (!up)
            {
                break;
            }
            (h[i], h[g]) = (h[g], h[i]);
            i = g;
        }
    }
    int top = h[2] > h[1] ? 2 : 1;
    return new List<int> { h[0], h[top] };
}
```

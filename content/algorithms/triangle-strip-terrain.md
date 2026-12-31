---
name: 高さの地図から面を作る(三角形の帯)
category: CG・3Dレンダリング
subcategory: ジオメトリ処理
complexity: O(マスの数)
summary: 格子の高さを、向きのそろった三角形の帯として並べ、頂点の番号をくり返し使って少ない記憶で地形を描く。
---

## 概要

地形を三角形で作ると、1 マスに 2 枚、頂点は 6 個も要る。しかし、となりのマスは頂点を共有している。帯のように並べれば、1 つ頂点を足すたびに三角形が 1 枚増えるので、番号の数はおよそ 3 分の 1 で済む。1980 年代から、描画の機械に送る量を減らすために使われてきた。

## 仕組み

1. 上の行と下の行の頂点を、交互に並べる
2. 3 つ続きの番号が、1 枚の三角形になる
3. 行の終わりでは、同じ番号を 2 度書いて次の行へつなぐ

## 特性・トレードオフ

- **番号の数**: 三角形の数 + 2(1 本の帯)
- **つなぎの三角形**: 面積が 0 なので描かれない

## 実装例

`strips(4,3)` の結果は `12`(図と同じ入力)。

```python
def strips(w: int, h: int) -> int:
    order: list[int] = []
    tris = 0
    y = 0
    while y + 1 < h:
        if y > 0:
            order.append(order[len(order) - 1])
            order.append(y * w)
        for x in range(w):
            for v in [y * w + x, (y + 1) * w + x]:
                order.append(v)
                n = len(order)
                if n < 3:
                    continue
                a = order[n - 3]
                b = order[n - 2]
                if a == b or b == v or a == v:
                    continue
                tris += 1
        y += 1
    return tris
```

```typescript
function strips(w: number, h: number): number {
  const order: number[] = [];
  let tris = 0;
  for (let y = 0; y + 1 < h; y++) {
    if (y > 0) {
      order.push(order[order.length - 1]);
      order.push(y * w);
    }
    for (let x = 0; x < w; x++) {
      for (const v of [y * w + x, (y + 1) * w + x]) {
        order.push(v);
        const n = order.length;
        if (n < 3) {
          continue;
        }
        const a = order[n - 3];
        const b = order[n - 2];
        if (a === b || b === v || a === v) {
          continue;
        }
        tris++;
      }
    }
  }
  return tris;
}
```

```cpp
#include <vector>

int strips(int w, int h) {
    std::vector<int> order;
    int tris = 0;
    for (int y = 0; y + 1 < h; y++) {
        if (y > 0) {
            order.push_back(order[(int)order.size() - 1]);
            order.push_back(y * w);
        }
        for (int x = 0; x < w; x++) {
            for (int v : std::vector<int>{y * w + x, (y + 1) * w + x}) {
                order.push_back(v);
                int n = (int)order.size();
                if (n < 3) {
                    continue;
                }
                int a = order[n - 3];
                int b = order[n - 2];
                if (a == b || b == v || a == v) {
                    continue;
                }
                tris++;
            }
        }
    }
    return tris;
}
```

```rust
fn strips(w: i32, h: i32) -> i32 {
    let mut order: Vec<i32> = vec![];
    let mut tris: i32 = 0;
    let mut y: i32 = 0;
    while y + 1 < h {
        if y > 0 {
            order.push(order[(order.len() as i32 - 1) as usize]);
            order.push(y * w);
        }
        for x in 0..w {
            for v in vec![y * w + x, (y + 1) * w + x] {
                order.push(v);
                let n = order.len() as i32;
                if n < 3 {
                    continue;
                }
                let a = order[(n - 3) as usize];
                let b = order[(n - 2) as usize];
                if a == b || b == v || a == v {
                    continue;
                }
                tris += 1;
            }
        }
        y += 1;
    }
    tris
}
```

```csharp
static int Strips(int w, int h)
{
    var order = new List<int>();
    int tris = 0;
    for (int y = 0; y + 1 < h; y++)
    {
        if (y > 0)
        {
            order.Add(order[order.Count - 1]);
            order.Add(y * w);
        }
        for (int x = 0; x < w; x++)
        {
            foreach (int v in new List<int> { y * w + x, (y + 1) * w + x }) {
                order.Add(v);
                int n = order.Count;
                if (n < 3)
                {
                    continue;
                }
                int a = order[n - 3];
                int b = order[n - 2];
                if (a == b || b == v || a == v)
                {
                    continue;
                }
                tris++;
            }
        }
    }
    return tris;
}
```

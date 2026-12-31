---
name: UTF-8 の符号化
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(文字数)
summary: 文字の番号を 1〜4 バイトに分けて書く。先頭のバイトを見れば長さが分かり、途中から読んでも文字の切れ目を見つけられる。
---

## 概要

世界中の文字に番号を付けると 1 バイトに入らない。全部を 4 バイトにすると、英語の文書が 4 倍になり、昔の道具も動かなくなる。1992 年、トンプソンとパイクは、食堂の紙の上で、英字は 1 バイトのまま、ほかは 2〜4 バイトになる形を一晩で考えた。いまのウェブのほとんどがこの形で書かれている。

## 仕組み

1. 番号の大きさで、バイト数を決める
2. 下から 6 桁ずつ切り、頭に 10 を付ける
3. 先頭のバイトには、バイト数だけ 1 を並べ、0 で区切る

## 特性・トレードオフ

- **切れ目**: 10 で始まるバイトは、必ず文字の途中
- **並び順**: バイトの大小の順が、番号の大小の順と同じになる

## 実装例

`utf8([65,233,12354,128049])` の結果は `[65,195,169,227,129,130,240,159,144,177]`(図と同じ入力)。

```python
def utf8(cp: list[int]) -> list[int]:
    out: list[int] = []
    for c in cp:
        size = 1
        if c >= 65536:
            size = 4
        elif c >= 2048:
            size = 3
        elif c >= 128:
            size = 2
        for k in range(size - 1, -1, -1):
            b = c >> 6 * k & 63
            if size == 1:
                b = c
            elif k == size - 1:
                b = c >> 6 * k | [0, 0, 192, 224, 240][size]
            else:
                b |= 128
            out.append(b)
    return out
```

```typescript
function utf8(cp: number[]): number[] {
  const out: number[] = [];
  for (const c of cp) {
    let size = 1;
    if (c >= 65536) {
      size = 4;
    } else if (c >= 2048) {
      size = 3;
    } else if (c >= 128) {
      size = 2;
    }
    for (let k = size - 1; k >= 0; k--) {
      let b = c >> 6 * k & 63;
      if (size === 1) {
        b = c;
      } else if (k === size - 1) {
        b = c >> 6 * k | [0, 0, 192, 224, 240][size];
      } else {
        b |= 128;
      }
      out.push(b);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> utf8(const std::vector<int>& cp) {
    std::vector<int> out;
    for (int c : cp) {
        int size = 1;
        if (c >= 65536) {
            size = 4;
        } else if (c >= 2048) {
            size = 3;
        } else if (c >= 128) {
            size = 2;
        }
        for (int k = size - 1; k >= 0; k--) {
            int b = c >> 6 * k & 63;
            if (size == 1) {
                b = c;
            } else if (k == size - 1) {
                b = c >> 6 * k | std::vector<int>{0, 0, 192, 224, 240}[size];
            } else {
                b |= 128;
            }
            out.push_back(b);
        }
    }
    return out;
}
```

```rust
fn utf8(cp: &[i32]) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    for &c in cp {
        let mut size: i32 = 1;
        if c >= 65536 {
            size = 4;
        } else if c >= 2048 {
            size = 3;
        } else if c >= 128 {
            size = 2;
        }
        for k in (0..=size - 1).rev() {
            let mut b = c >> 6 * k & 63;
            if size == 1 {
                b = c;
            } else if k == size - 1 {
                b = c >> 6 * k | vec![0, 0, 192, 224, 240][size as usize];
            } else {
                b |= 128;
            }
            out.push(b);
        }
    }
    out
}
```

```csharp
static List<int> Utf8(List<int> cp)
{
    var @out = new List<int>();
    foreach (int c in cp)
    {
        int size = 1;
        if (c >= 65536)
        {
            size = 4;
        }
        else if (c >= 2048)
        {
            size = 3;
        }
        else if (c >= 128)
        {
            size = 2;
        }
        for (int k = size - 1; k >= 0; k--)
        {
            int b = c >> 6 * k & 63;
            if (size == 1)
            {
                b = c;
            }
            else if (k == size - 1)
            {
                b = c >> 6 * k | new List<int> { 0, 0, 192, 224, 240 }[size];
            }
            else
            {
                b |= 128;
            }
            @out.Add(b);
        }
    }
    return @out;
}
```

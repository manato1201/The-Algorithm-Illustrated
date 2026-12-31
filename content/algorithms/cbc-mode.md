---
name: CBC モード
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(ブロック数)
summary: 前の暗号文を次の文に重ねてから暗号化し、同じ文が同じ暗号文にならないようにする。
---

## 概要

ブロック暗号をそのまま使うと、同じ中身のブロックは同じ暗号文になり、絵を暗号化すると輪郭が透けて見える。前のブロックの結果を混ぜて鎖のようにつなぐと、同じ中身でも場所ごとに違う結果になる。

## 仕組み

1. 最初に使う乱数(初期化ベクトル)を決める
2. 文のブロックに、前の暗号文を重ねてから暗号化する
3. 解くときは、復号してから前の暗号文を重ねる

## 特性・トレードオフ

- **長所**: 同じブロックが隠れる
- **弱点**: 前から順にしか暗号化できない。長さ合わせの誤りを漏らすと解かれる
- **いま**: 改ざんも見つけられる GCM などが勧められる

## 実装例

`cbc([65,65,66,65,65,66],77,91)` の結果は `[92,33,39,160,77,171]`(図と同じ入力)。

```python
def block(v: int, key: int) -> int:
    return ((v ^ key) * 45 + 17) % 256


def cbc(plain: list[int], key: int, iv: int) -> list[int]:
    out: list[int] = []
    prev = iv
    for i in range(len(plain)):
        prev = block(plain[i] ^ prev, key)
        out.append(prev)
    return out
```

```typescript
function block(v: number, key: number): number {
  return ((v ^ key) * 45 + 17) % 256;
}

function cbc(plain: number[], key: number, iv: number): number[] {
  const out: number[] = [];
  let prev = iv;
  for (let i = 0; i < plain.length; i++) {
    prev = block(plain[i] ^ prev, key);
    out.push(prev);
  }
  return out;
}
```

```cpp
#include <vector>

int block(int v, int key) {
    return ((v ^ key) * 45 + 17) % 256;
}

std::vector<int> cbc(const std::vector<int>& plain, int key, int iv) {
    std::vector<int> out;
    int prev = iv;
    for (int i = 0; i < (int)plain.size(); i++) {
        prev = block(plain[i] ^ prev, key);
        out.push_back(prev);
    }
    return out;
}
```

```rust
fn block(v: i32, key: i32) -> i32 {
    ((v ^ key) * 45 + 17) % 256
}

fn cbc(plain: &[i32], key: i32, iv: i32) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let mut prev = iv;
    for i in 0..plain.len() as i32 {
        prev = block(plain[i as usize] ^ prev, key);
        out.push(prev);
    }
    out
}
```

```csharp
static int Block(int v, int key)
{
    return ((v ^ key) * 45 + 17) % 256;
}

static List<int> Cbc(List<int> plain, int key, int iv)
{
    var @out = new List<int>();
    int prev = iv;
    for (int i = 0; i < plain.Count; i++)
    {
        prev = Block(plain[i] ^ prev, key);
        @out.Add(prev);
    }
    return @out;
}
```

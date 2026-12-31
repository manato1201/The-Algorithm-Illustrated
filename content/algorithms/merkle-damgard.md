---
name: マークル・ダンガード構成
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(ブロック数)
summary: 決まった長さしか扱えない圧縮関数を鎖のようにつなぎ、どんな長さの文にもハッシュ値を作る。
---

## 概要

圧縮関数は「2 つ入れると 1 つ出る」だけの部品。文を区切って順に飲み込ませれば、どんな長さにも使える。最後に長さを足しておくと、部品が安全なら全体も安全だと証明できる。MD5・SHA-1・SHA-2 はこの形。

## 仕組み

1. 文を同じ長さのブロックに分け、最後に文の長さを足す
2. 決まった初期値から始める
3. いまの値とブロックを圧縮関数に入れ、新しい値にする
4. 最後の値がハッシュ値

## 特性・トレードオフ

- **長さを足す理由**: 端をそろえるための詰め物で、別の文と同じにならないように
- **弱点**: 続きを足したハッシュ値を作れる(長さ伸長攻撃)
- **別の形**: SHA-3 はスポンジ構成

## 実装例

`merkleDamgard([72,101,108,108,111],7)` の結果は `58924`(図と同じ入力)。

```python
def compress(h: int, x: int) -> int:
    return ((h ^ x) * 251 + 4099) % 65536


def merkle_damgard(msg: list[int], start: int) -> int:
    blocks = msg[:]
    blocks.append(len(msg))
    h = start
    for i in range(len(blocks)):
        h = compress(h, blocks[i])
    return h
```

```typescript
function compress(h: number, x: number): number {
  return ((h ^ x) * 251 + 4099) % 65536;
}

function merkleDamgard(msg: number[], start: number): number {
  const blocks = [...msg];
  blocks.push(msg.length);
  let h = start;
  for (let i = 0; i < blocks.length; i++) {
    h = compress(h, blocks[i]);
  }
  return h;
}
```

```cpp
#include <vector>

int compress(int h, int x) {
    return ((h ^ x) * 251 + 4099) % 65536;
}

int merkleDamgard(const std::vector<int>& msg, int start) {
    std::vector<int> blocks = msg;
    blocks.push_back((int)msg.size());
    int h = start;
    for (int i = 0; i < (int)blocks.size(); i++) {
        h = compress(h, blocks[i]);
    }
    return h;
}
```

```rust
fn compress(h: i32, x: i32) -> i32 {
    ((h ^ x) * 251 + 4099) % 65536
}

fn merkle_damgard(msg: &[i32], start: i32) -> i32 {
    let mut blocks = msg.to_vec();
    blocks.push(msg.len() as i32);
    let mut h = start;
    for i in 0..blocks.len() as i32 {
        h = compress(h, blocks[i as usize]);
    }
    h
}
```

```csharp
static int Compress(int h, int x)
{
    return ((h ^ x) * 251 + 4099) % 65536;
}

static int MerkleDamgard(List<int> msg, int start)
{
    var blocks = new List<int>(msg);
    blocks.Add(msg.Count);
    int h = start;
    for (int i = 0; i < blocks.Count; i++)
    {
        h = Compress(h, blocks[i]);
    }
    return h;
}
```

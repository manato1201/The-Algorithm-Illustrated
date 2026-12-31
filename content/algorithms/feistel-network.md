---
name: ファイステル構造
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(段数)
summary: 右半分をかき混ぜて左半分に重ね、左右を入れ替える、を繰り返す暗号の骨組み。
---

## 概要

かき混ぜる関数は、もとに戻せない複雑なものほどよい。しかし暗号は戻せないと困る。左右に分けて片方だけに重ねれば、関数がどんなものでも、同じ手順を逆の鍵の順にたどるだけで戻せる。DES をはじめ多くの暗号が使う骨組み。

## 仕組み

1. ブロックを左 L と右 R に分ける
2. R と段の鍵を関数でかき混ぜ、L に排他的論理和で重ねる
3. 左右を入れ替え、これを段の数だけ繰り返す
4. 解くときは、鍵を逆の順に使って同じことをする

## 特性・トレードオフ

- **長所**: 関数が戻せなくてよい。暗号化と復号で同じ回路が使える
- **段数**: 3 段以上で乱数らしくなる(DES は 16 段)
- **使った例**: DES、Blowfish、Camellia

## 実装例

`feistel([104,105],[37,90,201,66])` の結果は `[104,105]`(図と同じ入力)。

```python
def mix(r: int, key: int) -> int:
    return (r * 7 + key ^ r >> 3) & 255


def feistel(block: list[int], keys: list[int]) -> list[int]:
    l = block[0]
    r = block[1]
    for k in keys:
        t = l ^ mix(r, k)
        l = r
        r = t
    for i in range(len(keys) - 1, -1, -1):
        t = r ^ mix(l, keys[i])
        r = l
        l = t
    return [l, r]
```

```typescript
function mix(r: number, key: number): number {
  return (r * 7 + key ^ r >> 3) & 255;
}

function feistel(block: number[], keys: number[]): number[] {
  let l = block[0];
  let r = block[1];
  for (const k of keys) {
    const t = l ^ mix(r, k);
    l = r;
    r = t;
  }
  for (let i = keys.length - 1; i >= 0; i--) {
    const t = r ^ mix(l, keys[i]);
    r = l;
    l = t;
  }
  return [l, r];
}
```

```cpp
#include <vector>

int mix(int r, int key) {
    return (r * 7 + key ^ r >> 3) & 255;
}

std::vector<int> feistel(const std::vector<int>& block, const std::vector<int>& keys) {
    int l = block[0];
    int r = block[1];
    for (int k : keys) {
        int t = l ^ mix(r, k);
        l = r;
        r = t;
    }
    for (int i = (int)keys.size() - 1; i >= 0; i--) {
        int t = r ^ mix(l, keys[i]);
        r = l;
        l = t;
    }
    return std::vector<int>{l, r};
}
```

```rust
fn mix(r: i32, key: i32) -> i32 {
    (r * 7 + key ^ r >> 3) & 255
}

fn feistel(block: &[i32], keys: &[i32]) -> Vec<i32> {
    let mut l = block[0];
    let mut r = block[1];
    for &k in keys {
        let t = l ^ mix(r, k);
        l = r;
        r = t;
    }
    for i in (0..=keys.len() as i32 - 1).rev() {
        let t = r ^ mix(l, keys[i as usize]);
        r = l;
        l = t;
    }
    vec![l, r]
}
```

```csharp
static int Mix(int r, int key)
{
    return (r * 7 + key ^ r >> 3) & 255;
}

static List<int> Feistel(List<int> block, List<int> keys)
{
    int l = block[0];
    int r = block[1];
    foreach (int k in keys)
    {
        int t = l ^ Mix(r, k);
        l = r;
        r = t;
    }
    for (int i = keys.Count - 1; i >= 0; i--)
    {
        int t = r ^ Mix(l, keys[i]);
        r = l;
        l = t;
    }
    return new List<int> { l, r };
}
```

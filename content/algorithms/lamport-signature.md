---
name: ランポート署名
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(ビット数)
summary: ハッシュ関数だけで作る、1 回限りの電子署名。
---

## 概要

1979 年に考えられた、最も簡単な電子署名。文の 1 ビットごとに乱数を 2 つ用意し、ビットに合う方だけを見せる。ハッシュ関数が一方通行なら偽造できない。量子計算機でも破れにくいので、近年また注目されている。

## 仕組み

1. ビットごとに、0 用と 1 用の秘密の乱数を作る
2. それぞれのハッシュ値を公開する
3. 署名は、文のビットに合う方の乱数を見せるだけ
4. 確かめる人は、ハッシュ値を計算して公開の表と比べる

## 特性・トレードオフ

- **1 回限り**: 2 回使うと両方の乱数が見えて、偽造される
- **大きさ**: 鍵も署名も大きい(256 ビットなら 16 KB と 8 KB)
- **発展**: ハッシュの木で何回も使えるようにしたのが XMSS や SPHINCS+

## 実装例

`lamport([1,0,1,1,0],2026)` の結果は `true`(図と同じ入力)。

```python
def hash(x: int) -> int:
    return (x * x * 3 + x * 7 + 11) % 9973


def lamport(bits: list[int], seed: int) -> bool:
    secret = [[], []]
    open = [[], []]
    s = seed
    for i in range(len(bits)):
        for b in range(2):
            s = (s * 171 + 11213) % 53125
            secret[b].append(s % 1000)
            open[b].append(hash(s % 1000))
    sign: list[int] = []
    for i in range(len(bits)):
        sign.append(secret[bits[i]][i])
    ok = True
    for i in range(len(bits)):
        ok = ok and hash(sign[i]) == open[bits[i]][i]
    return ok
```

```typescript
function hash(x: number): number {
  return (x * x * 3 + x * 7 + 11) % 9973;
}

function lamport(bits: number[], seed: number): boolean {
  const secret: number[][] = [[], []];
  const open: number[][] = [[], []];
  let s = seed;
  for (let i = 0; i < bits.length; i++) {
    for (let b = 0; b < 2; b++) {
      s = (s * 171 + 11213) % 53125;
      secret[b].push(s % 1000);
      open[b].push(hash(s % 1000));
    }
  }
  const sign: number[] = [];
  for (let i = 0; i < bits.length; i++) {
    sign.push(secret[bits[i]][i]);
  }
  let ok = true;
  for (let i = 0; i < bits.length; i++) {
    ok = ok && hash(sign[i]) === open[bits[i]][i];
  }
  return ok;
}
```

```cpp
#include <vector>

int hash(int x) {
    return (x * x * 3 + x * 7 + 11) % 9973;
}

bool lamport(const std::vector<int>& bits, int seed) {
    std::vector<std::vector<int>> secret = {std::vector<int>{}, std::vector<int>{}};
    std::vector<std::vector<int>> open = {std::vector<int>{}, std::vector<int>{}};
    int s = seed;
    for (int i = 0; i < (int)bits.size(); i++) {
        for (int b = 0; b < 2; b++) {
            s = (s * 171 + 11213) % 53125;
            secret[b].push_back(s % 1000);
            open[b].push_back(hash(s % 1000));
        }
    }
    std::vector<int> sign;
    for (int i = 0; i < (int)bits.size(); i++) {
        sign.push_back(secret[bits[i]][i]);
    }
    bool ok = true;
    for (int i = 0; i < (int)bits.size(); i++) {
        ok = ok && hash(sign[i]) == open[bits[i]][i];
    }
    return ok;
}
```

```rust
fn hash(x: i32) -> i32 {
    (x * x * 3 + x * 7 + 11) % 9973
}

fn lamport(bits: &[i32], seed: i32) -> bool {
    let mut secret = vec![vec![], vec![]];
    let mut open = vec![vec![], vec![]];
    let mut s = seed;
    for i in 0..bits.len() as i32 {
        for b in 0..2 {
            s = (s * 171 + 11213) % 53125;
            secret[b as usize].push(s % 1000);
            open[b as usize].push(hash(s % 1000));
        }
    }
    let mut sign: Vec<i32> = vec![];
    for i in 0..bits.len() as i32 {
        sign.push(secret[bits[i as usize] as usize][i as usize]);
    }
    let mut ok = true;
    for i in 0..bits.len() as i32 {
        ok = ok && hash(sign[i as usize]) == open[bits[i as usize] as usize][i as usize];
    }
    ok
}
```

```csharp
static int Hash(int x)
{
    return (x * x * 3 + x * 7 + 11) % 9973;
}

static bool Lamport(List<int> bits, int seed)
{
    var secret = new List<List<int>> { new List<int>(), new List<int>() };
    var open = new List<List<int>> { new List<int>(), new List<int>() };
    int s = seed;
    for (int i = 0; i < bits.Count; i++)
    {
        for (int b = 0; b < 2; b++)
        {
            s = (s * 171 + 11213) % 53125;
            secret[b].Add(s % 1000);
            open[b].Add(Hash(s % 1000));
        }
    }
    var sign = new List<int>();
    for (int i = 0; i < bits.Count; i++)
    {
        sign.Add(secret[bits[i]][i]);
    }
    bool ok = true;
    for (int i = 0; i < bits.Count; i++)
    {
        ok = ok && Hash(sign[i]) == open[bits[i]][i];
    }
    return ok;
}
```

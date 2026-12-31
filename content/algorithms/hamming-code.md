---
name: ハミング符号
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(n)
summary: 検査のビットを混ぜておき、1 ビットの誤りの場所まで当てて直す。
---

## 概要

1940 年代の計算機は、誤りを見つけると止まるだけだった。週末の計算が毎回止まることに困ったハミングが、「場所を 2 進数で答える検査」を考えた。検査に落ちた番号を足すと、壊れた場所の番号になる。

## 仕組み

1. 1, 2, 4 番を検査用、ほかをデータ用にする
2. 検査 k は、番号に k のビットを持つ場所の 1 の数を偶数にする
3. 受け取ったら同じ検査をし、落ちた k を足した番号のビットを反転する

## 特性・トレードオフ

- **名前**: 7 ビット中 4 ビットがデータなので (7, 4) 符号
- **直せる数**: 1 ビットまで。2 ビット壊れると間違って直す
- **使いどころ**: メモリの誤り訂正(1 ビット足した形)

## 実装例

`hamming([1,0,1,1],6)` の結果は `[1,0,1,1]`(図と同じ入力)。

```python
def hamming(data: list[int], broken: int) -> list[int]:
    w = [0] * 8
    w[3] = data[0]
    w[5] = data[1]
    w[6] = data[2]
    w[7] = data[3]
    k = 1
    while k < 8:
        for i in range(1, 8):
            if i != k and i & k != 0:
                w[k] ^= w[i]
        k *= 2
    w[broken] ^= 1
    at = 0
    k = 1
    while k < 8:
        odd = 0
        for i in range(1, 8):
            if i & k != 0:
                odd ^= w[i]
        if odd == 1:
            at += k
        k *= 2
    if at > 0:
        w[at] ^= 1
    return [w[3], w[5], w[6], w[7]]
```

```typescript
function hamming(data: number[], broken: number): number[] {
  const w = Array<number>(8).fill(0);
  w[3] = data[0];
  w[5] = data[1];
  w[6] = data[2];
  w[7] = data[3];
  for (let k = 1; k < 8; k *= 2) {
    for (let i = 1; i < 8; i++) {
      if (i !== k && (i & k) !== 0) {
        w[k] ^= w[i];
      }
    }
  }
  w[broken] ^= 1;
  let at = 0;
  for (let k = 1; k < 8; k *= 2) {
    let odd = 0;
    for (let i = 1; i < 8; i++) {
      if ((i & k) !== 0) {
        odd ^= w[i];
      }
    }
    if (odd === 1) {
      at += k;
    }
  }
  if (at > 0) {
    w[at] ^= 1;
  }
  return [w[3], w[5], w[6], w[7]];
}
```

```cpp
#include <vector>

std::vector<int> hamming(const std::vector<int>& data, int broken) {
    std::vector<int> w(8, 0);
    w[3] = data[0];
    w[5] = data[1];
    w[6] = data[2];
    w[7] = data[3];
    for (int k = 1; k < 8; k *= 2) {
        for (int i = 1; i < 8; i++) {
            if (i != k && (i & k) != 0) {
                w[k] ^= w[i];
            }
        }
    }
    w[broken] ^= 1;
    int at = 0;
    for (int k = 1; k < 8; k *= 2) {
        int odd = 0;
        for (int i = 1; i < 8; i++) {
            if ((i & k) != 0) {
                odd ^= w[i];
            }
        }
        if (odd == 1) {
            at += k;
        }
    }
    if (at > 0) {
        w[at] ^= 1;
    }
    return std::vector<int>{w[3], w[5], w[6], w[7]};
}
```

```rust
fn hamming(data: &[i32], broken: i32) -> Vec<i32> {
    let mut w = vec![0; 8];
    w[3] = data[0];
    w[5] = data[1];
    w[6] = data[2];
    w[7] = data[3];
    let mut k: i32 = 1;
    while k < 8 {
        for i in 1..8 {
            if i != k && i & k != 0 {
                w[k as usize] ^= w[i as usize];
            }
        }
        k *= 2;
    }
    w[broken as usize] ^= 1;
    let mut at: i32 = 0;
    let mut k: i32 = 1;
    while k < 8 {
        let mut odd: i32 = 0;
        for i in 1..8 {
            if i & k != 0 {
                odd ^= w[i as usize];
            }
        }
        if odd == 1 {
            at += k;
        }
        k *= 2;
    }
    if at > 0 {
        w[at as usize] ^= 1;
    }
    vec![w[3], w[5], w[6], w[7]]
}
```

```csharp
static List<int> Hamming(List<int> data, int broken)
{
    List<int> w = Enumerable.Repeat(0, 8).ToList();
    w[3] = data[0];
    w[5] = data[1];
    w[6] = data[2];
    w[7] = data[3];
    for (int k = 1; k < 8; k *= 2)
    {
        for (int i = 1; i < 8; i++)
        {
            if (i != k && (i & k) != 0)
            {
                w[k] ^= w[i];
            }
        }
    }
    w[broken] ^= 1;
    int at = 0;
    for (int k = 1; k < 8; k *= 2)
    {
        int odd = 0;
        for (int i = 1; i < 8; i++)
        {
            if ((i & k) != 0)
            {
                odd ^= w[i];
            }
        }
        if (odd == 1)
        {
            at += k;
        }
    }
    if (at > 0)
    {
        w[at] ^= 1;
    }
    return new List<int> { w[3], w[5], w[6], w[7] };
}
```

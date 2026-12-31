---
name: 線形帰還シフトレジスタ
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(1)/ビット
summary: ビットの列をずらしながら、決まった場所の排他的論理和を戻す乱数の作り方。
---

## 概要

部品が「ずらす」と「重ねる」だけなので、回路がとても小さい。場所をうまく選ぶと、0 以外の全部の並びを通ってから戻る。放送や無線の信号をならすのに広く使われるが、1 次式なので、暗号にそのまま使うと解けてしまう。

## 仕組み

1. n ビットの箱に、0 以外の値を入れる
2. 決まった場所のビットを重ね、新しいビットを作る
3. 全体を 1 つずらし、空いた端に入れる。はみ出したビットが出力

## 特性・トレードオフ

- **周期**: 最長で 2ⁿ − 1
- **弱点**: 2n ビット見れば、仕組みが全部分かる(バーレカンプ・マッシー法)
- **使いどころ**: 誤り検査、スペクトル拡散、回路の試験

## 実装例

`lfsr([1,0,0,1],[3,2],15)` の結果は `[1,0,0,1,1,0,1,0,1,1,1,1,0,0,0]`(図と同じ入力)。

```python
def lfsr(seed: list[int], taps: list[int], count: int) -> list[int]:
    bits = seed[:]
    out: list[int] = []
    for i in range(count):
        next_ = 0
        for t in taps:
            next_ ^= bits[t]
        last = bits.pop()
        out.append(last)
        bits.reverse()
        bits.append(next_)
        bits.reverse()
    return out
```

```typescript
function lfsr(seed: number[], taps: number[], count: number): number[] {
  const bits = [...seed];
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    let next = 0;
    for (const t of taps) {
      next ^= bits[t];
    }
    const last = bits.pop()!;
    out.push(last);
    bits.reverse();
    bits.push(next);
    bits.reverse();
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> lfsr(const std::vector<int>& seed, const std::vector<int>& taps, int count) {
    std::vector<int> bits = seed;
    std::vector<int> out;
    for (int i = 0; i < count; i++) {
        int next = 0;
        for (int t : taps) {
            next ^= bits[t];
        }
        int last = bits.back();
        bits.pop_back();
        out.push_back(last);
        std::reverse(bits.begin(), bits.end());
        bits.push_back(next);
        std::reverse(bits.begin(), bits.end());
    }
    return out;
}
```

```rust
fn lfsr(seed: &[i32], taps: &[i32], count: i32) -> Vec<i32> {
    let mut bits = seed.to_vec();
    let mut out: Vec<i32> = vec![];
    for i in 0..count {
        let mut next: i32 = 0;
        for &t in taps {
            next ^= bits[t as usize];
        }
        let last = bits.pop().unwrap();
        out.push(last);
        bits.reverse();
        bits.push(next);
        bits.reverse();
    }
    out
}
```

```csharp
static List<int> Lfsr(List<int> seed, List<int> taps, int count)
{
    var bits = new List<int>(seed);
    var @out = new List<int>();
    for (int i = 0; i < count; i++)
    {
        int next = 0;
        foreach (int t in taps)
        {
            next ^= bits[t];
        }
        int last = bits[^1];
        bits.RemoveAt(bits.Count - 1);
        @out.Add(last);
        bits.Reverse();
        bits.Add(next);
        bits.Reverse();
    }
    return @out;
}
```

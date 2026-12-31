---
name: グレイコード
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(2^n)
summary: となりとの違いがいつも 1 桁だけになるように、2 進数を並べ替える。
---

## 概要

歯車の角度を 2 進数の目印で読むとき、3(011)から 4(100)へ変わる瞬間に 3 桁が同時に変わり、読み間違いが起こる。1 桁ずつしか変わらない並びなら安全だ。1947 年、ベル研究所のグレイが特許を出した。全部の組み合わせを少しの変更で調べたいときにも使う。

## 仕組み

1. 1 桁の並び 0, 1 から始める
2. いまの並びを逆順にして写し、写した方の先頭に 1 を付ける
3. 桁の数だけくり返す

## 特性・トレードオフ

- **式**: i 番目は i xor (i ÷ 2)
- **応用**: 部分集合を 1 つずつ出し入れして調べる、ハノイの塔

## 実装例

`grayCode(4)` の結果は `[0,1,3,2,6,7,5,4,12,13,15,14,10,11,9,8]`(図と同じ入力)。

```python
def gray_code(bits: int) -> list[int]:
    out = [0]
    for b in range(bits):
        n = len(out)
        for i in range(n - 1, -1, -1):
            out.append(out[i] + (1 << b))
    return out
```

```typescript
function grayCode(bits: number): number[] {
  const out = [0];
  for (let b = 0; b < bits; b++) {
    const n = out.length;
    for (let i = n - 1; i >= 0; i--) {
      out.push(out[i] + (1 << b));
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> grayCode(int bits) {
    std::vector<int> out = {0};
    for (int b = 0; b < bits; b++) {
        int n = (int)out.size();
        for (int i = n - 1; i >= 0; i--) {
            out.push_back(out[i] + (1 << b));
        }
    }
    return out;
}
```

```rust
fn gray_code(bits: i32) -> Vec<i32> {
    let mut out = vec![0];
    for b in 0..bits {
        let n = out.len() as i32;
        for i in (0..=n - 1).rev() {
            out.push(out[i as usize] + (1 << b));
        }
    }
    out
}
```

```csharp
static List<int> GrayCode(int bits)
{
    var @out = new List<int> { 0 };
    for (int b = 0; b < bits; b++)
    {
        int n = @out.Count;
        for (int i = n - 1; i >= 0; i--)
        {
            @out.Add(@out[i] + (1 << b));
        }
    }
    return @out;
}
```

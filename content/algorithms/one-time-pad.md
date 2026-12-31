---
name: ワンタイムパッド
category: 数論・暗号
subcategory: 暗号・鍵交換
complexity: O(n)
summary: 文と同じ長さの、使い捨ての乱数を重ねる、理論上解けない暗号。
---

## 概要

どんなに計算しても解けない暗号はあるのか。1949 年にシャノンが、これがそうだと証明した。どの文も、それになる鍵がちょうど 1 つずつあるので、暗号文だけでは文を絞り込めない。代わりに、文と同じ長さの鍵を先に渡しておく必要がある。

## 仕組み

1. 文のビットと鍵のビットを、排他的論理和で重ねる
2. 同じ鍵をもう一度重ねると、もとに戻る
3. 使った鍵は捨てる

## 特性・トレードオフ

- **条件**: 鍵が本当の乱数・文と同じ長さ・一度しか使わない
- **使い回すと**: 2 つの暗号文を重ねるだけで鍵が消え、文どうしの重なりが出る
- **いまの代用**: 短い鍵から長い乱数を作るのがストリーム暗号

## 実装例

`oneTimePad([72,69,76,76,79],[23,201,88,7,140])` の結果は `[[95,140,20,75,195],[72,69,76,76,79]]`(図と同じ入力)。

```python
def one_time_pad(plain: list[int], pad: list[int]) -> list[list[int]]:
    sent: list[int] = []
    back: list[int] = []
    for i in range(len(plain)):
        sent.append(plain[i] ^ pad[i])
    for i in range(len(sent)):
        back.append(sent[i] ^ pad[i])
    return [sent, back]
```

```typescript
function oneTimePad(plain: number[], pad: number[]): number[][] {
  const sent: number[] = [];
  const back: number[] = [];
  for (let i = 0; i < plain.length; i++) {
    sent.push(plain[i] ^ pad[i]);
  }
  for (let i = 0; i < sent.length; i++) {
    back.push(sent[i] ^ pad[i]);
  }
  return [sent, back];
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> oneTimePad(const std::vector<int>& plain, const std::vector<int>& pad) {
    std::vector<int> sent;
    std::vector<int> back;
    for (int i = 0; i < (int)plain.size(); i++) {
        sent.push_back(plain[i] ^ pad[i]);
    }
    for (int i = 0; i < (int)sent.size(); i++) {
        back.push_back(sent[i] ^ pad[i]);
    }
    return std::vector<std::vector<int>>{sent, back};
}
```

```rust
fn one_time_pad(plain: &[i32], pad: &[i32]) -> Vec<Vec<i32>> {
    let mut sent: Vec<i32> = vec![];
    let mut back: Vec<i32> = vec![];
    for i in 0..plain.len() as i32 {
        sent.push(plain[i as usize] ^ pad[i as usize]);
    }
    for i in 0..sent.len() as i32 {
        back.push(sent[i as usize] ^ pad[i as usize]);
    }
    vec![sent.clone(), back.clone()]
}
```

```csharp
static List<List<int>> OneTimePad(List<int> plain, List<int> pad)
{
    var sent = new List<int>();
    var back = new List<int>();
    for (int i = 0; i < plain.Count; i++)
    {
        sent.Add(plain[i] ^ pad[i]);
    }
    for (int i = 0; i < sent.Count; i++)
    {
        back.Add(sent[i] ^ pad[i]);
    }
    return new List<List<int>> { sent, back };
}
```

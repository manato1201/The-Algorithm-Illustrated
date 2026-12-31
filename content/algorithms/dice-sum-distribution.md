---
name: さいころの和の分布(畳み込み)
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: O(個数 × 面²)
summary: さいころを 1 つ足すたびに分布をずらして重ね、合計ごとの出やすさを正確に求める。
---

## 概要

さいころ 1 つなら 1〜6 が同じ割合だが、2 つの和は 7 が最も出やすい。17 世紀の賭け事の質問から、ガリレオやパスカルがこの計算を始めた。数を増やすと釣り鐘の形になり、「たまに大当たり、ふだんは平均」という気持ちよい揺れを、ゲームで作れる。

## 仕組み

1. 初めは、合計 0 が 1 通り
2. さいころを 1 つ足すたびに、1〜6 だけずらした分布を重ねる
3. 通り数を 6 のべき乗で割れば確率になる

## 特性・トレードオフ

- **性質**: 数を増やすほど、平均の近くに集まる
- **使いどころ**: 武器の強さ「2d6」と「1d12」の違いを比べる

## 実装例

`diceSum(3,6)` の結果は `[0,0,0,1,3,6,10,15,21,25,27,27,25,21,15,10,6,3,1]`(図と同じ入力)。

```python
def dice_sum(count: int, faces: int) -> list[int]:
    way = [1]
    for k in range(1, count + 1):
        next_ = [0] * (len(way) + faces)
        for face in range(1, faces + 1):
            for s in range(len(way)):
                next_[s + face] += way[s]
        way = next_
    return way
```

```typescript
function diceSum(count: number, faces: number): number[] {
  let way = [1];
  for (let k = 1; k <= count; k++) {
    const next = Array<number>(way.length + faces).fill(0);
    for (let face = 1; face <= faces; face++) {
      for (let s = 0; s < way.length; s++) {
        next[s + face] += way[s];
      }
    }
    way = next;
  }
  return way;
}
```

```cpp
#include <vector>

std::vector<int> diceSum(int count, int faces) {
    std::vector<int> way = {1};
    for (int k = 1; k <= count; k++) {
        std::vector<int> next((int)way.size() + faces, 0);
        for (int face = 1; face <= faces; face++) {
            for (int s = 0; s < (int)way.size(); s++) {
                next[s + face] += way[s];
            }
        }
        way = next;
    }
    return way;
}
```

```rust
fn dice_sum(count: i32, faces: i32) -> Vec<i32> {
    let mut way = vec![1];
    for k in 1..=count {
        let mut next = vec![0; (way.len() as i32 + faces) as usize];
        for face in 1..=faces {
            for s in 0..way.len() as i32 {
                next[(s + face) as usize] += way[s as usize];
            }
        }
        way = next.clone();
    }
    way
}
```

```csharp
static List<int> DiceSum(int count, int faces)
{
    var way = new List<int> { 1 };
    for (int k = 1; k <= count; k++)
    {
        List<int> next = Enumerable.Repeat(0, way.Count + faces).ToList();
        for (int face = 1; face <= faces; face++)
        {
            for (int s = 0; s < way.Count; s++)
            {
                next[s + face] += way[s];
            }
        }
        way = next;
    }
    return way;
}
```

---
name: 平方採中法
category: ゲーム/競技プログラミング
subcategory: ゲームバランス・乱数制御
complexity: "1 回が O(1)"
summary: 数を 2 乗して真ん中の桁を取り出すことをくり返す、計算機で最初に使われた乱数の作り方。
---

## 概要

1946 年ごろ、フォン・ノイマンは、原子の計算に使う乱数を紙から読みこむのは遅すぎると考え、式で作る方法を提案した。すぐに 0 や短い輪にはまる欠点があり、本人も分かって使っていた。「式で乱数を作ろうとする者は罪人だ」という本人の言葉が残っている。

## 仕組み

1. 4 桁の数を 2 乗して、8 桁にする
2. 真ん中の 4 桁を取り出して、次の数にする
3. くり返す

## 特性・トレードオフ

- **弱点**: 小さくなると 0 に落ち込み、抜け出せない
- **教訓**: 複雑に見える式でも、よい乱数とは限らない

## 実装例

`middleSquare(6239,120)` の結果は `[111,4100]`(図と同じ入力)。

```python
def middle_square(seed: int, most: int) -> list[int]:
    seen: list[int] = []
    v = seed
    while not v in seen and len(seen) < most:
        seen.append(v)
        sq = v * v
        next_ = sq // 100 % 10000
        v = next_
    return [len(seen), v]
```

```typescript
function middleSquare(seed: number, most: number): number[] {
  const seen: number[] = [];
  let v = seed;
  while (!seen.includes(v) && seen.length < most) {
    seen.push(v);
    const sq = v * v;
    const next = Math.floor(sq / 100) % 10000;
    v = next;
  }
  return [seen.length, v];
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> middleSquare(int seed, int most) {
    std::vector<int> seen;
    int v = seed;
    while (!(std::find(seen.begin(), seen.end(), v) != seen.end()) && (int)seen.size() < most) {
        seen.push_back(v);
        int sq = v * v;
        int next = sq / 100 % 10000;
        v = next;
    }
    return std::vector<int>{(int)seen.size(), v};
}
```

```rust
fn middle_square(seed: i32, most: i32) -> Vec<i32> {
    let mut seen: Vec<i32> = vec![];
    let mut v = seed;
    while !seen.contains(&v) && (seen.len() as i32) < most {
        seen.push(v);
        let sq = v * v;
        let next = sq / 100 % 10000;
        v = next;
    }
    vec![seen.len() as i32, v]
}
```

```csharp
static List<int> MiddleSquare(int seed, int most)
{
    var seen = new List<int>();
    int v = seed;
    while (!seen.Contains(v) && seen.Count < most)
    {
        seen.Add(v);
        int sq = v * v;
        int next = sq / 100 % 10000;
        v = next;
    }
    return new List<int> { seen.Count, v };
}
```

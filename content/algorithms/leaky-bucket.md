---
name: リーキーバケット
category: スケジューリング
subcategory: CPUスケジューリング
complexity: "1 回が O(1)"
summary: 底に穴の開いた桶のように、入り方がばらばらでも、出る速さをいつも一定にする。
---

## 概要

通信の量が急に増えたり減ったりすると、途中の機器があふれる。穴の開いた桶に水を注げば、注ぎ方が乱れても下からは一定の速さで落ち、入りきらない分はこぼれる。1986 年にターナーが、通信の量をならす方法として示した。

## 仕組み

1. 来た荷物を桶(列)に入れる。いっぱいなら捨てる
2. 一定の間隔で、先頭から 1 つだけ送る
3. 空なら何もしない

## 特性・トレードオフ

- **違い**: トークンバケットは集中を通し、こちらはならしてしまう
- **使いどころ**: 通信の速さの調整、要求の平準化

## 実装例

`leakyBucket([4,0,0,3,1,0,0,0,0],4)` の結果は `[1,1,1,1,1,1,1,1,0]`(図と同じ入力)。

```python
def leaky_bucket(arrive: list[int], size: int) -> list[int]:
    level = 0
    out: list[int] = []
    for t in range(len(arrive)):
        take = min(arrive[t], size - level)
        level += take
        send = 1 if level > 0 else 0
        level -= send
        out.append(send)
    return out
```

```typescript
function leakyBucket(arrive: number[], size: number): number[] {
  let level = 0;
  const out: number[] = [];
  for (let t = 0; t < arrive.length; t++) {
    const take = Math.min(arrive[t], size - level);
    level += take;
    const send = level > 0 ? 1 : 0;
    level -= send;
    out.push(send);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> leakyBucket(const std::vector<int>& arrive, int size) {
    int level = 0;
    std::vector<int> out;
    for (int t = 0; t < (int)arrive.size(); t++) {
        int take = std::min(arrive[t], size - level);
        level += take;
        int send = level > 0 ? 1 : 0;
        level -= send;
        out.push_back(send);
    }
    return out;
}
```

```rust
fn leaky_bucket(arrive: &[i32], size: i32) -> Vec<i32> {
    let mut level: i32 = 0;
    let mut out: Vec<i32> = vec![];
    for t in 0..arrive.len() as i32 {
        let take = arrive[t as usize].min(size - level);
        level += take;
        let send = if level > 0 { 1 } else { 0 };
        level -= send;
        out.push(send);
    }
    out
}
```

```csharp
static List<int> LeakyBucket(List<int> arrive, int size)
{
    int level = 0;
    var @out = new List<int>();
    for (int t = 0; t < arrive.Count; t++)
    {
        int take = Math.Min(arrive[t], size - level);
        level += take;
        int send = level > 0 ? 1 : 0;
        level -= send;
        @out.Add(send);
    }
    return @out;
}
```

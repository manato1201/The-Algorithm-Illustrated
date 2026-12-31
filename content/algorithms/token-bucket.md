---
name: トークンバケット
category: スケジューリング
subcategory: CPUスケジューリング
complexity: "1 回が O(1)"
summary: 一定の速さで増える札を 1 枚ずつ使わせ、平均の速さを守りながら、短い集中は許す。
---

## 概要

サーバーに要求が集まりすぎると、全員が遅くなる。毎秒の回数で区切ると、ふつうの使い方の「たまの集中」まで断ってしまう。札をためておける桶を考えれば、ふだん使わない人は少しだけまとめて使える。多くの Web の API の回数制限が、この形。

## 仕組み

1. 札が一定の速さで増える(桶がいっぱいなら捨てる)
2. 要求が来たら札を 1 枚使って通す
3. 札がなければ断る(または待たせる)

## 特性・トレードオフ

- **決める値**: 増える速さ(平均)と、桶の大きさ(一度に許す数)
- **仲間**: 出る速さを一定にするのがリーキーバケット

## 実装例

`tokenBucket([0,0,0,0,0,3,4,10,10,10,10],2,3)` の結果は `[1,1,1,0,0,1,1,1,1,1,0]`(図と同じ入力)。

```python
def token_bucket(arrive: list[int], every: int, size: int) -> list[int]:
    # every ごとに 1 枚増える。時刻も 1 枚の値段も every 倍して整数で数える
    token = size * every
    last = 0
    out: list[int] = []
    for i in range(len(arrive)):
        token = min(size * every, token + (arrive[i] - last))
        last = arrive[i]
        ok = token >= every
        if ok:
            token -= every
        out.append(1 if ok else 0)
    return out
```

```typescript
function tokenBucket(arrive: number[], every: number, size: number): number[] {
  // every ごとに 1 枚増える。時刻も 1 枚の値段も every 倍して整数で数える
  let token = size * every;
  let last = 0;
  const out: number[] = [];
  for (let i = 0; i < arrive.length; i++) {
    token = Math.min(size * every, token + (arrive[i] - last));
    last = arrive[i];
    const ok = token >= every;
    if (ok) {
      token -= every;
    }
    out.push(ok ? 1 : 0);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> tokenBucket(const std::vector<int>& arrive, int every, int size) {
    // every ごとに 1 枚増える。時刻も 1 枚の値段も every 倍して整数で数える
    int token = size * every;
    int last = 0;
    std::vector<int> out;
    for (int i = 0; i < (int)arrive.size(); i++) {
        token = std::min(size * every, token + (arrive[i] - last));
        last = arrive[i];
        bool ok = token >= every;
        if (ok) {
            token -= every;
        }
        out.push_back(ok ? 1 : 0);
    }
    return out;
}
```

```rust
fn token_bucket(arrive: &[i32], every: i32, size: i32) -> Vec<i32> {
    // every ごとに 1 枚増える。時刻も 1 枚の値段も every 倍して整数で数える
    let mut token = size * every;
    let mut last: i32 = 0;
    let mut out: Vec<i32> = vec![];
    for i in 0..arrive.len() as i32 {
        token = (size * every).min(token + (arrive[i as usize] - last));
        last = arrive[i as usize];
        let ok = token >= every;
        if ok {
            token -= every;
        }
        out.push(if ok { 1 } else { 0 });
    }
    out
}
```

```csharp
static List<int> TokenBucket(List<int> arrive, int every, int size)
{
    // every ごとに 1 枚増える。時刻も 1 枚の値段も every 倍して整数で数える
    int token = size * every;
    int last = 0;
    var @out = new List<int>();
    for (int i = 0; i < arrive.Count; i++)
    {
        token = Math.Min(size * every, token + (arrive[i] - last));
        last = arrive[i];
        bool ok = token >= every;
        if (ok)
        {
            token -= every;
        }
        @out.Add(ok ? 1 : 0);
    }
    return @out;
}
```

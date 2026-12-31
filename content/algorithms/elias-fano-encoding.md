---
name: イライアス・ファノ符号
category: 文字列
subcategory: 回文・圧縮その他
complexity: "1 個が約 2 + log(範囲 ÷ 個数) ビット"
summary: だんだん大きくなる数の列を、下の桁はそのまま、上の桁は「何個ずつあるか」で書き、縮めたまま i 番目をすぐ読めるようにする。
---

## 概要

大きな索引では、増えていく番号の列が場所の大半を使う。差を取って縮めると小さくなるが、i 番目を読むには初めから足さなければならない。1970 年代にイライアスとファノが考えたこの形は、ほとんど限界まで小さいのに、どこでもすぐ読める。2010 年代に検索の道具として見直された。

## 仕組み

1. それぞれの数を、下の l 桁と、残りの上の桁に分ける
2. 下の桁は、そのまま並べる
3. 上の桁の値ごとに、個数だけ 1 を書き、最後に 0 を書く
4. i 番目は、i 番目の 1 の場所から i を引けば上の桁になる

## 特性・トレードオフ

- **l の決め方**: log2(範囲 ÷ 個数) の切り捨て
- **長所**: x 以上の最初の数を探すのも速い

## 実装例

`eliasFano([3,4,7,13,14,15,21,25,36,38],40,7)` の結果は `25`(図と同じ入力)。

```python
def elias_fano(a: list[int], limit: int, ask: int) -> int:
    l = 0
    while len(a) * (1 << l + 1) <= limit:
        l += 1
    low: list[int] = []
    high: list[int] = []
    now = 0
    for i in range(len(a)):
        up = a[i] >> l
        low.append(a[i] & (1 << l) - 1)
        while now < up:
            high.append(0)
            now += 1
        high.append(1)
    seen = -1
    at = 0
    for k in range(len(high)):
        if high[k] == 1:
            seen += 1
        if seen == ask:
            at = k
            break
    out = at - ask << l | low[ask]
    return out
```

```typescript
function eliasFano(a: number[], limit: number, ask: number): number {
  let l = 0;
  while (a.length * (1 << l + 1) <= limit) {
    l++;
  }
  const low: number[] = [];
  const high: number[] = [];
  let now = 0;
  for (let i = 0; i < a.length; i++) {
    const up = a[i] >> l;
    low.push(a[i] & (1 << l) - 1);
    while (now < up) {
      high.push(0);
      now++;
    }
    high.push(1);
  }
  let seen = -1;
  let at = 0;
  for (let k = 0; k < high.length; k++) {
    if (high[k] === 1) {
      seen++;
    }
    if (seen === ask) {
      at = k;
      break;
    }
  }
  const out = at - ask << l | low[ask];
  return out;
}
```

```cpp
#include <vector>

int eliasFano(const std::vector<int>& a, int limit, int ask) {
    int l = 0;
    while ((int)a.size() * (1 << l + 1) <= limit) {
        l++;
    }
    std::vector<int> low;
    std::vector<int> high;
    int now = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        int up = a[i] >> l;
        low.push_back(a[i] & (1 << l) - 1);
        while (now < up) {
            high.push_back(0);
            now++;
        }
        high.push_back(1);
    }
    int seen = -1;
    int at = 0;
    for (int k = 0; k < (int)high.size(); k++) {
        if (high[k] == 1) {
            seen++;
        }
        if (seen == ask) {
            at = k;
            break;
        }
    }
    int out = at - ask << l | low[ask];
    return out;
}
```

```rust
fn elias_fano(a: &[i32], limit: i32, ask: i32) -> i32 {
    let mut l: i32 = 0;
    while a.len() as i32 * (1 << l + 1) <= limit {
        l += 1;
    }
    let mut low: Vec<i32> = vec![];
    let mut high: Vec<i32> = vec![];
    let mut now: i32 = 0;
    for i in 0..a.len() as i32 {
        let up = a[i as usize] >> l;
        low.push(a[i as usize] & (1 << l) - 1);
        while now < up {
            high.push(0);
            now += 1;
        }
        high.push(1);
    }
    let mut seen: i32 = -1;
    let mut at: i32 = 0;
    for k in 0..high.len() as i32 {
        if high[k as usize] == 1 {
            seen += 1;
        }
        if seen == ask {
            at = k;
            break;
        }
    }
    let out = at - ask << l | low[ask as usize];
    out
}
```

```csharp
static int EliasFano(List<int> a, int limit, int ask)
{
    int l = 0;
    while (a.Count * (1 << l + 1) <= limit)
    {
        l++;
    }
    var low = new List<int>();
    var high = new List<int>();
    int now = 0;
    for (int i = 0; i < a.Count; i++)
    {
        int up = a[i] >> l;
        low.Add(a[i] & (1 << l) - 1);
        while (now < up)
        {
            high.Add(0);
            now++;
        }
        high.Add(1);
    }
    int seen = -1;
    int at = 0;
    for (int k = 0; k < high.Count; k++)
    {
        if (high[k] == 1)
        {
            seen++;
        }
        if (seen == ask)
        {
            at = k;
            break;
        }
    }
    int @out = at - ask << l | low[ask];
    return @out;
}
```

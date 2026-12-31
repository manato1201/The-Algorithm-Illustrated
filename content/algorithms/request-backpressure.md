---
name: 背圧(受け取れる分だけ送ってもらう)
category: 分散システム
subcategory: データ分散・整合性
complexity: "1 件が O(1)"
summary: 受け取る側が「あと何件受け取れるか」を送る側に伝え、送る側はその数だけ送る。追いつかない仕事が、たまってあふれるのを防ぐ。
---

## 概要

送る側が速く、受け取る側が遅いと、間の置き場にたまり続け、最後は記憶を使い切って全部が止まる。TCP が受け取る窓の大きさを知らせるのと同じ考えを、2013 年ごろから、プログラムどうしの流れにも決まりとして入れたのが「リアクティブ・ストリーム」。遅い側に合わせて、流れ全体が自然に落ち着く。

## 仕組み

1. 受け取る側が、置き場の空きの分だけ「許可」を送る
2. 送る側は、許可のある分だけ送る
3. 許可がなくなったら、待つ
4. 受け取る側は、1 件片付けるたびに許可を返す

## 特性・トレードオフ

- **代わりの方法**: 捨てる、まとめる、受け取る側を増やす

## 実装例

`backpressure(4,3,24)` の結果は `[4,16]`(図と同じ入力)。

```python
def backpressure(room: int, slow: int, steps: int) -> list[int]:
    credit = room
    queue2 = 0
    done = 0
    sent = 0
    most = 0
    wild = 0
    for t in range(1, steps + 1):
        # 送る側は、1 つの時刻に 1 件送りたい
        if credit > 0:
            credit -= 1
            queue2 += 1
            sent += 1
        wild += 1
        most = max(most, queue2)
        if t % slow == 0:
            queue2 -= 1
            done += 1
            credit += 1
            wild -= 1
    return [most, wild]
```

```typescript
function backpressure(room: number, slow: number, steps: number): number[] {
  let credit = room;
  let queue2 = 0;
  let done = 0;
  let sent = 0;
  let most = 0;
  let wild = 0;
  for (let t = 1; t <= steps; t++) {
    // 送る側は、1 つの時刻に 1 件送りたい
    if (credit > 0) {
      credit--;
      queue2++;
      sent++;
    }
    wild++;
    most = Math.max(most, queue2);
    if (t % slow === 0) {
      queue2--;
      done++;
      credit++;
      wild--;
    }
  }
  return [most, wild];
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> backpressure(int room, int slow, int steps) {
    int credit = room;
    int queue2 = 0;
    int done = 0;
    int sent = 0;
    int most = 0;
    int wild = 0;
    for (int t = 1; t <= steps; t++) {
        // 送る側は、1 つの時刻に 1 件送りたい
        if (credit > 0) {
            credit--;
            queue2++;
            sent++;
        }
        wild++;
        most = std::max(most, queue2);
        if (t % slow == 0) {
            queue2--;
            done++;
            credit++;
            wild--;
        }
    }
    return std::vector<int>{most, wild};
}
```

```rust
fn backpressure(room: i32, slow: i32, steps: i32) -> Vec<i32> {
    let mut credit = room;
    let mut queue2: i32 = 0;
    let mut done: i32 = 0;
    let mut sent: i32 = 0;
    let mut most: i32 = 0;
    let mut wild: i32 = 0;
    for t in 1..=steps {
        // 送る側は、1 つの時刻に 1 件送りたい
        if credit > 0 {
            credit -= 1;
            queue2 += 1;
            sent += 1;
        }
        wild += 1;
        most = most.max(queue2);
        if t % slow == 0 {
            queue2 -= 1;
            done += 1;
            credit += 1;
            wild -= 1;
        }
    }
    vec![most, wild]
}
```

```csharp
static List<int> Backpressure(int room, int slow, int steps)
{
    int credit = room;
    int queue2 = 0;
    int done = 0;
    int sent = 0;
    int most = 0;
    int wild = 0;
    for (int t = 1; t <= steps; t++)
    {
        // 送る側は、1 つの時刻に 1 件送りたい
        if (credit > 0)
        {
            credit--;
            queue2++;
            sent++;
        }
        wild++;
        most = Math.Max(most, queue2);
        if (t % slow == 0)
        {
            queue2--;
            done++;
            credit++;
            wild--;
        }
    }
    return new List<int> { most, wild };
}
```

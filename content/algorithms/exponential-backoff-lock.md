---
name: 指数バックオフ
category: 並行処理・並列アルゴリズム
subcategory: 同期・相互排他
complexity: 待ち時間は最大で 2 の失敗回数乗
summary: 失敗するたびに待つ時間の幅を 2 倍に広げ、同時にぶつかる人の数を自然に減らす。
---

## 概要

1970 年代、ハワイの島々を無線でつなぐ ALOHAnet では、同時に送ると両方が消えた。すぐ送り直せば、またぶつかる。のちのイーサネットは「失敗するほど長い幅から、くじで待つ時間を選ぶ」ことで、混み具合を知らなくても、ちょうどよく散らばるようにした。

## 仕組み

1. 送ってみて、ほかとぶつかったら失敗
2. 失敗の回数だけ幅を 2 倍にし、その中からくじで待ち時間を選ぶ
3. 待ってからもう一度送る

## 特性・トレードオフ

- **長所**: 混み具合を調べなくても、自然に合わせられる
- **使いどころ**: 鍵の取り合い、通信のやり直し、Web の API

## 実装例

`backoff(5,11)` の結果は `[10,1,19,4,8]`(図と同じ入力)。

```python
def backoff(n: int, seed: int) -> list[int]:
    next_ = [0] * n
    fail = [0] * n
    out = [-1] * n
    s = seed
    left = n
    time = 0
    while left > 0:
        send: list[int] = []
        for i in range(n):
            if out[i] < 0 and next_[i] == time:
                send.append(i)
        if len(send) == 1:
            out[send[0]] = time
            left -= 1
        if len(send) > 1:
            for i in send:
                fail[i] += 1
                s = s * 16807 % 2147483647
                next_[i] = time + 1 + s % (1 << min(fail[i], 5))
        time += 1
    return out
```

```typescript
function backoff(n: number, seed: number): number[] {
  const next = Array<number>(n).fill(0);
  const fail = Array<number>(n).fill(0);
  const out = Array<number>(n).fill(-1);
  let s = seed;
  let left = n;
  let time = 0;
  while (left > 0) {
    const send: number[] = [];
    for (let i = 0; i < n; i++) {
      if (out[i] < 0 && next[i] === time) {
        send.push(i);
      }
    }
    if (send.length === 1) {
      out[send[0]] = time;
      left--;
    }
    if (send.length > 1) {
      for (const i of send) {
        fail[i]++;
        s = (s * 16807) % 2147483647;
        next[i] = time + 1 + s % (1 << Math.min(fail[i], 5));
      }
    }
    time++;
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<long long> backoff(long long n, long long seed) {
    std::vector<long long> next(n, 0);
    std::vector<long long> fail(n, 0);
    std::vector<long long> out(n, -1);
    long long s = seed;
    long long left = n;
    long long time_ = 0;
    while (left > 0) {
        std::vector<long long> send;
        for (long long i = 0; i < n; i++) {
            if (out[i] < 0 && next[i] == time_) {
                send.push_back(i);
            }
        }
        if ((long long)send.size() == 1) {
            out[send[0]] = time_;
            left--;
        }
        if ((long long)send.size() > 1) {
            for (long long i : send) {
                fail[i]++;
                s = s * 16807 % 2147483647;
                next[i] = time_ + 1 + s % (1 << std::min<long long>(fail[i], 5));
            }
        }
        time_++;
    }
    return out;
}
```

```rust
fn backoff(n: i64, seed: i64) -> Vec<i64> {
    let mut next = vec![0; n as usize];
    let mut fail = vec![0; n as usize];
    let mut out = vec![-1; n as usize];
    let mut s = seed;
    let mut left = n;
    let mut time: i64 = 0;
    while left > 0 {
        let mut send: Vec<i64> = vec![];
        for i in 0..n {
            if out[i as usize] < 0 && next[i as usize] == time {
                send.push(i);
            }
        }
        if send.len() as i64 == 1 {
            out[send[0] as usize] = time;
            left -= 1;
        }
        if send.len() as i64 > 1 {
            for &i in &send {
                fail[i as usize] += 1;
                s = s * 16807 % 2147483647;
                next[i as usize] = time + 1 + s % (1 << fail[i as usize].min(5));
            }
        }
        time += 1;
    }
    out
}
```

```csharp
static List<long> Backoff(long n, long seed)
{
    List<long> next = Enumerable.Repeat((long)0, (int)n).ToList();
    List<long> fail = Enumerable.Repeat((long)0, (int)n).ToList();
    List<long> @out = Enumerable.Repeat((long)-1, (int)n).ToList();
    long s = seed;
    long left = n;
    long time = 0;
    while (left > 0)
    {
        var send = new List<long>();
        for (long i = 0; i < n; i++)
        {
            if (@out[(int)i] < 0 && next[(int)i] == time)
            {
                send.Add(i);
            }
        }
        if (send.Count == 1)
        {
            @out[(int)send[0]] = time;
            left--;
        }
        if (send.Count > 1)
        {
            foreach (long i in send)
            {
                fail[(int)i]++;
                s = s * 16807 % 2147483647;
                next[(int)i] = time + 1 + s % (1 << (int)Math.Min(fail[(int)i], 5));
            }
        }
        time++;
    }
    return @out;
}
```

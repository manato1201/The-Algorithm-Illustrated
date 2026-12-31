---
name: クリスチャンの時刻合わせ
category: 分散システム
subcategory: 障害検出・選出
complexity: "1 回が O(1)"
summary: 時計のサーバーに聞き、行き帰りにかかった時間の半分を足して、自分の時計を合わせる。
---

## 概要

時刻を聞いても、答えが届くころには少し古くなっている。1989 年、クリスチャンは、行きと帰りがほぼ同じ時間だと考えて半分を足し、さらに「行き帰りの速かった答えほど正確」だと示した。いまのインターネットの時刻合わせ(NTP)にも、同じ考えが使われている。

## 仕組み

1. 自分の時計で、送った時刻 t0 を書いておく
2. サーバーの時刻 T と、届いた時刻 t1 を受け取る
3. T + (t1 − t0) ÷ 2 を、いまの時刻とみなす
4. 何度か聞いて、いちばん速かった答えを使う

## 特性・トレードオフ

- **ずれの上限**: (行き帰りの時間 ÷ 2) − いちばん短い片道
- **弱点**: 行きと帰りの遅れが違うと、その差の半分だけずれる

## 実装例

`cristian(37,[[12,30],[6,9],[25,10],[4,5],[18,7],[9,3]])` の結果は `36.5`(図と同じ入力)。

```python
def cristian(gap: int, delay: list[list[int]]) -> float:
    # gap = 本当のずれ(ミリ秒)。delay = [行き, 帰り]
    now = 100
    best = 10**9
    guess = 0.0
    for go, back in delay:
        t0 = now
        server = now + go + gap
        t1 = now + go + back
        trip = t1 - t0
        g = server + trip / 2 - t1
        if trip < best:
            best = trip
            guess = g
        now = t1 + 50
    return guess
```

```typescript
function cristian(gap: number, delay: number[][]): number {
  // gap = 本当のずれ(ミリ秒)。delay = [行き, 帰り]
  let now = 100;
  let best = 1e9;
  let guess = 0.0;
  for (const [go, back] of delay) {
    const t0 = now;
    const server = now + go + gap;
    const t1 = now + go + back;
    const trip = t1 - t0;
    const g = server + trip / 2 - t1;
    if (trip < best) {
      best = trip;
      guess = g;
    }
    now = t1 + 50;
  }
  return guess;
}
```

```cpp
#include <vector>

double cristian(int gap, const std::vector<std::vector<int>>& delay) {
    // gap = 本当のずれ(ミリ秒)。delay = [行き, 帰り]
    int now = 100;
    int best = 1000000000;
    double guess = 0.0;
    for (const auto& item : delay) {
        int go = item[0], back = item[1];
        int t0 = now;
        int server = now + go + gap;
        int t1 = now + go + back;
        int trip = t1 - t0;
        double g = server + trip / 2.0 - t1;
        if (trip < best) {
            best = trip;
            guess = g;
        }
        now = t1 + 50;
    }
    return guess;
}
```

```rust
fn cristian(gap: i32, delay: &[Vec<i32>]) -> f64 {
    // gap = 本当のずれ(ミリ秒)。delay = [行き, 帰り]
    let mut now: i32 = 100;
    let mut best = 1_000_000_000;
    let mut guess: f64 = 0.0;
    for item in delay {
        let (go, back) = (item[0], item[1]);
        let t0 = now;
        let server = now + go + gap;
        let t1 = now + go + back;
        let trip = t1 - t0;
        let g = server as f64 + trip as f64 / 2.0 - t1 as f64;
        if trip < best {
            best = trip;
            guess = g;
        }
        now = t1 + 50;
    }
    guess
}
```

```csharp
static double Cristian(int gap, List<List<int>> delay)
{
    // gap = 本当のずれ(ミリ秒)。delay = [行き, 帰り]
    int now = 100;
    int best = 1_000_000_000;
    double guess = 0.0;
    foreach (var item in delay)
    {
        int go = item[0], back = item[1];
        int t0 = now;
        int server = now + go + gap;
        int t1 = now + go + back;
        int trip = t1 - t0;
        double g = server + trip / 2.0 - t1;
        if (trip < best)
        {
            best = trip;
            guess = g;
        }
        now = t1 + 50;
    }
    return guess;
}
```

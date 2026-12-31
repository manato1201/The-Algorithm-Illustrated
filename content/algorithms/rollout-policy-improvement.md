---
name: ロールアウト法
category: 強化学習
subcategory: モデルベース・探索
complexity: "1 手が O(手の数 × 回数 × 長さ)"
summary: それぞれの手のあとを、いまの下手な打ち方で最後まで何度も試し、平均のいちばんよい手を選ぶ。
---

## 概要

1997 年、テサウロたちは、双六に似たゲームで、手ごとに何千回も最後まで転がして平均を取ると、もとの打ち方よりはっきり強くなることを示した。下手な打ち方でも、その先を試して比べれば必ず同じかよくなる。木を作るモンテカルロ木探索は、この考えの先にある。

## 仕組み

1. 打てる手を 1 つずつ試す
2. そのあとは、いまの打ち方で最後まで進める。何度もくり返す
3. 得の平均がいちばんよい手を選ぶ

## 特性・トレードオフ

- **保証**: もとの打ち方より悪くならない(十分に試せば)
- **計算量**: 手ごとに別々に試せるので、並列に向く

## 実装例

`rollout([8,12,15,17,20],60,7)` の結果は `[1,1,1,0,0]`(図と同じ入力)。

```python
def rollout(hands: list[int], times: int, seed: int) -> list[int]:
    out: list[int] = []
    s = seed
    for h in hands:
        # 止める: そのままの点。振る: 1 回振り、17 以上になるまで続ける
        win = 0
        for t in range(times):
            v = h
            while v < 17 or v == h:
                s = s * 16807 % 2147483647
                v += 1 + s // 256 % 6
            if v <= 21:
                win += v
        roll = win / times
        out.append(1 if roll > h else 0)
    return out
```

```typescript
function rollout(hands: number[], times: number, seed: number): number[] {
  const out: number[] = [];
  let s = seed;
  for (const h of hands) {
    // 止める: そのままの点。振る: 1 回振り、17 以上になるまで続ける
    let win = 0;
    for (let t = 0; t < times; t++) {
      let v = h;
      while (v < 17 || v === h) {
        s = (s * 16807) % 2147483647;
        v += 1 + Math.floor(s / 256) % 6;
      }
      if (v <= 21) {
        win += v;
      }
    }
    const roll = win / times;
    out.push(roll > h ? 1 : 0);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<long long> rollout(const std::vector<long long>& hands, long long times, long long seed) {
    std::vector<long long> out;
    long long s = seed;
    for (long long h : hands) {
        // 止める: そのままの点。振る: 1 回振り、17 以上になるまで続ける
        long long win = 0;
        for (long long t = 0; t < times; t++) {
            long long v = h;
            while (v < 17 || v == h) {
                s = s * 16807 % 2147483647;
                v += 1 + s / 256 % 6;
            }
            if (v <= 21) {
                win += v;
            }
        }
        double roll = (double)win / times;
        out.push_back(roll > h ? 1 : 0);
    }
    return out;
}
```

```rust
fn rollout(hands: &[i64], times: i64, seed: i64) -> Vec<i64> {
    let mut out: Vec<i64> = vec![];
    let mut s = seed;
    for &h in hands {
        // 止める: そのままの点。振る: 1 回振り、17 以上になるまで続ける
        let mut win: i64 = 0;
        for t in 0..times {
            let mut v = h;
            while v < 17 || v == h {
                s = s * 16807 % 2147483647;
                v += 1 + s / 256 % 6;
            }
            if v <= 21 {
                win += v;
            }
        }
        let roll = win as f64 / times as f64;
        out.push(if roll > h as f64 { 1 } else { 0 });
    }
    out
}
```

```csharp
static List<long> Rollout(List<long> hands, long times, long seed)
{
    var @out = new List<long>();
    long s = seed;
    foreach (long h in hands)
    {
        // 止める: そのままの点。振る: 1 回振り、17 以上になるまで続ける
        long win = 0;
        for (long t = 0; t < times; t++)
        {
            long v = h;
            while (v < 17 || v == h)
            {
                s = s * 16807 % 2147483647;
                v += 1 + s / 256 % 6;
            }
            if (v <= 21)
            {
                win += v;
            }
        }
        double roll = (double)win / times;
        @out.Add(roll > h ? 1 : 0);
    }
    return @out;
}
```

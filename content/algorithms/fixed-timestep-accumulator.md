---
name: 固定した時間刻みと残りの繰り越し
category: CG・3Dレンダリング
subcategory: アニメーション
complexity: "1 コマが O(進む回数)"
summary: 画面の速さと関係なく物理を同じ刻みで進め、余った時間を次に繰り越して、間を混ぜて描く。
---

## 概要

画面の速さをそのまま物理の刻みにすると、速い機械と遅い機械で飛べる高さが変わる。2004 年ごろ広まったこの書き方では、たまった時間を決まった刻みで使い切り、余りは次へ回す。描くときは、前と今の間を余りの割合で混ぜるので、どんな画面でもなめらかに見える。

## 仕組み

1. 画面 1 コマ分の時間を、ためる
2. 刻みより多くたまっている間、物理を 1 刻み進める
3. 余り ÷ 刻み の割合で、前と今の場所を混ぜて描く

## 特性・トレードオフ

- **大切な点**: 物理の結果は、画面の速さによらず同じ
- **注意**: 物理が遅すぎると、たまる一方になる(上限を付ける)

## 実装例

`fixedStep([7,25,16,33,9,16,42,12,16,24],16)` の結果は `12`(図と同じ入力)。

```python
def fixed_step(frames: list[int], step: int) -> int:
    saved = 0
    ticks = 0
    clock = 0
    old = 0.0
    now = 0.0
    for ms in frames:
        saved += ms
        clock += ms
        while saved >= step:
            old = now
            now += 1.0
            ticks += 1
            saved -= step
        t = saved / step
        show = old * (1 - t) + now * t
    return ticks
```

```typescript
function fixedStep(frames: number[], step: number): number {
  let saved = 0;
  let ticks = 0;
  let clock = 0;
  let old = 0.0;
  let now = 0.0;
  for (const ms of frames) {
    saved += ms;
    clock += ms;
    while (saved >= step) {
      old = now;
      now += 1.0;
      ticks++;
      saved -= step;
    }
    const t = saved / step;
    const show = old * (1 - t) + now * t;
  }
  return ticks;
}
```

```cpp
#include <vector>

int fixedStep(const std::vector<int>& frames, int step) {
    int saved = 0;
    int ticks = 0;
    int clock = 0;
    double old = 0.0;
    double now = 0.0;
    for (int ms : frames) {
        saved += ms;
        clock += ms;
        while (saved >= step) {
            old = now;
            now += 1.0;
            ticks++;
            saved -= step;
        }
        double t = (double)saved / step;
        double show = old * (1 - t) + now * t;
    }
    return ticks;
}
```

```rust
fn fixed_step(frames: &[i32], step: i32) -> i32 {
    let mut saved: i32 = 0;
    let mut ticks: i32 = 0;
    let mut clock: i32 = 0;
    let mut old: f64 = 0.0;
    let mut now: f64 = 0.0;
    for &ms in frames {
        saved += ms;
        clock += ms;
        while saved >= step {
            old = now;
            now += 1.0;
            ticks += 1;
            saved -= step;
        }
        let t = saved as f64 / step as f64;
        let show = old * (1.0 - t) + now * t;
    }
    ticks
}
```

```csharp
static int FixedStep(List<int> frames, int step)
{
    int saved = 0;
    int ticks = 0;
    int clock = 0;
    double old = 0.0;
    double now = 0.0;
    foreach (int ms in frames)
    {
        saved += ms;
        clock += ms;
        while (saved >= step)
        {
            old = now;
            now += 1.0;
            ticks++;
            saved -= step;
        }
        double t = (double)saved / step;
        double show = old * (1 - t) + now * t;
    }
    return ticks;
}
```

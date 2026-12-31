---
name: 移動平均による背景差分
category: コンピュータビジョン
subcategory: セグメンテーション・追跡
complexity: "1 枚が O(画素数)"
summary: 少しずつ更新する背景の画像を引いて、動いている物だけを取り出す。
---

## 概要

動かないカメラの映像から、通る人や車だけを取り出したい。何もない画像を引けばよいが、時間がたつと日の光が変わってしまう。いまの画像をほんの少しずつ混ぜて背景を更新すれば、ゆっくりした変化にはついていき、速く動く物だけが残る。

## 仕組み

1. 背景の画像と、いまの画像の差を取る
2. 差が大きい画素を「動いている物」とする
3. 背景を、いまの画像にほんの少しだけ近づける

## 特性・トレードオフ

- **速さ**: 1 画素に掛け算 2 回ほど
- **発展**: 画素ごとに複数の色の分布を持つ、混合ガウスの方法

## 実装例

`background(14,9)` の結果は `[8,9,10]`(図と同じ入力)。

```python
def background(n: int, frames: int) -> list[int]:
    base = [3.0] * n
    out: list[int] = []
    for t in range(frames):
        now: list[float] = []
        found: list[int] = []
        for i in range(n):
            # 日が差して全体が少しずつ明るくなる中を、明るい物が右へ動く
            inside = i >= t and i < t + 3
            now.append(9.0 if inside else 3 + t * 0.15)
        for i in range(n):
            if abs(now[i] - base[i]) > 2:
                found.append(i)
        for i in range(n):
            base[i] += 0.12 * (now[i] - base[i])
        out = found
    return out
```

```typescript
function background(n: number, frames: number): number[] {
  const base: number[] = Array<number>(n).fill(3.0);
  let out: number[] = [];
  for (let t = 0; t < frames; t++) {
    const now: number[] = [];
    const found: number[] = [];
    for (let i = 0; i < n; i++) {
      // 日が差して全体が少しずつ明るくなる中を、明るい物が右へ動く
      const inside = i >= t && i < t + 3;
      now.push(inside ? 9.0 : 3 + t * 0.15);
    }
    for (let i = 0; i < n; i++) {
      if (Math.abs(now[i] - base[i]) > 2) {
        found.push(i);
      }
    }
    for (let i = 0; i < n; i++) {
      base[i] += 0.12 * (now[i] - base[i]);
    }
    out = found;
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<int> background(int n, int frames) {
    std::vector<double> base(n, 3.0);
    std::vector<int> out;
    for (int t = 0; t < frames; t++) {
        std::vector<double> now;
        std::vector<int> found;
        for (int i = 0; i < n; i++) {
            // 日が差して全体が少しずつ明るくなる中を、明るい物が右へ動く
            bool inside = i >= t && i < t + 3;
            now.push_back(inside ? 9.0 : 3 + t * 0.15);
        }
        for (int i = 0; i < n; i++) {
            if (std::abs(now[i] - base[i]) > 2) {
                found.push_back(i);
            }
        }
        for (int i = 0; i < n; i++) {
            base[i] += 0.12 * (now[i] - base[i]);
        }
        out = found;
    }
    return out;
}
```

```rust
fn background(n: i32, frames: i32) -> Vec<i32> {
    let mut base = vec![3.0_f64; n as usize];
    let mut out: Vec<i32> = vec![];
    for t in 0..frames {
        let mut now: Vec<f64> = vec![];
        let mut found: Vec<i32> = vec![];
        for i in 0..n {
            // 日が差して全体が少しずつ明るくなる中を、明るい物が右へ動く
            let inside = i >= t && i < t + 3;
            now.push(if inside { 9.0 } else { 3.0 + t as f64 * 0.15 });
        }
        for i in 0..n {
            if (now[i as usize] - base[i as usize]).abs() > 2.0 {
                found.push(i);
            }
        }
        for i in 0..n {
            base[i as usize] += 0.12 * (now[i as usize] - base[i as usize]);
        }
        out = found.clone();
    }
    out
}
```

```csharp
static List<int> Background(int n, int frames)
{
    List<double> @base = Enumerable.Repeat(3.0, n).ToList();
    var @out = new List<int>();
    for (int t = 0; t < frames; t++)
    {
        var now = new List<double>();
        var found = new List<int>();
        for (int i = 0; i < n; i++)
        {
            // 日が差して全体が少しずつ明るくなる中を、明るい物が右へ動く
            bool inside = i >= t && i < t + 3;
            now.Add(inside ? 9.0 : 3 + t * 0.15);
        }
        for (int i = 0; i < n; i++)
        {
            if (Math.Abs(now[i] - @base[i]) > 2)
            {
                found.Add(i);
            }
        }
        for (int i = 0; i < n; i++)
        {
            @base[i] += 0.12 * (now[i] - @base[i]);
        }
        @out = found;
    }
    return @out;
}
```

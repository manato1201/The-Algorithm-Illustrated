---
name: 風上差分法
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: "1 歩が O(n)"
summary: 流れてくる側の値だけを見て計算し、波を暴れさせずに運ぶ。
---

## 概要

煙が風に流される様子を計算するとき、両側の値の平均を使うと、ありえない波が立って壊れる。情報は風上から来るのだから、風上の値だけを見ればよい。少しぼやけるが、決して暴れない。流体計算の最初の約束になっている。

## 仕組み

1. 風の向きを見て、風上側のとなりとの差を取る
2. 差 × 風の速さ × 時間 ÷ 間隔 だけ、値を直す
3. くり返す

## 特性・トレードオフ

- **条件**: 1 歩で 1 マスより先へ進まないこと(CFL 条件)
- **弱点**: 角が丸くなる(数値粘性)

## 実装例

`upwind(26,24,0.5)` の結果は `[0,0,0,0,0,0.0001,0.0008,0.0033,0.0113,0.0319,0.0757,0.153,0.2673,0.4081,0.5486,0.6536,0.6925,0.6536,0.5486,0.4081,0.2673,0.153,0.0757,0.0319,0.0113,0…`(図と同じ入力)。

```python
def upwind(n: int, steps: int, cfl: float) -> list[float]:
    u = [0.0] * (n + 6)
    for i in range(2, 7):
        u[i] = 1.0
    for t in range(1, steps + 1):
        next_ = u[:]
        for i in range(1, len(u)):
            next_[i] = u[i] - cfl * (u[i] - u[i - 1])
        u = next_
    return u
```

```typescript
function upwind(n: number, steps: number, cfl: number): number[] {
  let u: number[] = Array<number>(n + 6).fill(0.0);
  for (let i = 2; i < 7; i++) {
    u[i] = 1.0;
  }
  for (let t = 1; t <= steps; t++) {
    const next = [...u];
    for (let i = 1; i < u.length; i++) {
      next[i] = u[i] - cfl * (u[i] - u[i - 1]);
    }
    u = next;
  }
  return u;
}
```

```cpp
#include <vector>

std::vector<double> upwind(int n, int steps, double cfl) {
    std::vector<double> u(n + 6, 0.0);
    for (int i = 2; i < 7; i++) {
        u[i] = 1.0;
    }
    for (int t = 1; t <= steps; t++) {
        std::vector<double> next = u;
        for (int i = 1; i < (int)u.size(); i++) {
            next[i] = u[i] - cfl * (u[i] - u[i - 1]);
        }
        u = next;
    }
    return u;
}
```

```rust
fn upwind(n: i32, steps: i32, cfl: f64) -> Vec<f64> {
    let mut u = vec![0.0_f64; (n + 6) as usize];
    for i in 2..7 {
        u[i as usize] = 1.0;
    }
    for t in 1..=steps {
        let mut next = u.clone();
        for i in 1..u.len() as i32 {
            next[i as usize] = u[i as usize] - cfl * (u[i as usize] - u[(i - 1) as usize]);
        }
        u = next.clone();
    }
    u
}
```

```csharp
static List<double> Upwind(int n, int steps, double cfl)
{
    List<double> u = Enumerable.Repeat(0.0, n + 6).ToList();
    for (int i = 2; i < 7; i++)
    {
        u[i] = 1.0;
    }
    for (int t = 1; t <= steps; t++)
    {
        var next = new List<double>(u);
        for (int i = 1; i < u.Count; i++)
        {
            next[i] = u[i] - cfl * (u[i] - u[i - 1]);
        }
        u = next;
    }
    return u;
}
```

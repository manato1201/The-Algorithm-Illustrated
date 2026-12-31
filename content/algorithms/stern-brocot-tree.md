---
name: シュテルン・ブロコット木
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(深さ)
summary: "2 つの分数の「上どうし・下どうしを足した分数」をたどって、どんな分数にも 1 本道でたどり着き、近い簡単な分数も見つける。"
---

## 概要

1861 年、時計職人のブロコットは、望む歯車の比に近い、歯の数の少ない組を探すために分数の表を作った。同じころ数学者のシュテルンも、同じ木を見つけていた。全部の正の分数が、約分された形で 1 回ずつ現れるので、二分探索で必ず見つかる。

## 仕組み

1. 左の端を 0/1、右の端を 1/0(無限大)とする
2. 真ん中 = (左の上 + 右の上) / (左の下 + 右の下)
3. 目標が小さければ右端を、大きければ左端を真ん中に替える
4. 途中に出てくる分数が、だんだん近い近似になる

## 特性・トレードオフ

- **長所**: 分母が小さいわりに近い分数が見つかる
- **仲間**: 連分数の計算を 1 歩ずつ行うのと同じ

## 実装例

`sternBrocot(3.1416,0.0015)` の結果は `[22,7]`(図と同じ入力)。

```python
def stern_brocot(goal: float, tol: float) -> list[int]:
    a = 0
    b = 1
    c = 1
    d = 0
    while True:
        p = a + c
        q = b + d
        v = p / q
        if abs(v - goal) < tol:
            return [p, q]
        if goal < v:
            c = p
            d = q
        else:
            a = p
            b = q
```

```typescript
function sternBrocot(goal: number, tol: number): number[] {
  let a = 0;
  let b = 1;
  let c = 1;
  let d = 0;
  while (true) {
    const p = a + c;
    const q = b + d;
    const v = p / q;
    if (Math.abs(v - goal) < tol) {
      return [p, q];
    }
    if (goal < v) {
      c = p;
      d = q;
    } else {
      a = p;
      b = q;
    }
  }
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<int> sternBrocot(double goal, double tol) {
    int a = 0;
    int b = 1;
    int c = 1;
    int d = 0;
    while (true) {
        int p = a + c;
        int q = b + d;
        double v = (double)p / q;
        if (std::abs(v - goal) < tol) {
            return std::vector<int>{p, q};
        }
        if (goal < v) {
            c = p;
            d = q;
        } else {
            a = p;
            b = q;
        }
    }
}
```

```rust
fn stern_brocot(goal: f64, tol: f64) -> Vec<i32> {
    let mut a: i32 = 0;
    let mut b: i32 = 1;
    let mut c: i32 = 1;
    let mut d: i32 = 0;
    loop {
        let p = a + c;
        let q = b + d;
        let v = p as f64 / q as f64;
        if (v - goal).abs() < tol {
            return vec![p, q];
        }
        if goal < v {
            c = p;
            d = q;
        } else {
            a = p;
            b = q;
        }
    }
}
```

```csharp
static List<int> SternBrocot(double goal, double tol)
{
    int a = 0;
    int b = 1;
    int c = 1;
    int d = 0;
    while (true)
    {
        int p = a + c;
        int q = b + d;
        double v = (double)p / q;
        if (Math.Abs(v - goal) < tol)
        {
            return new List<int> { p, q };
        }
        if (goal < v)
        {
            c = p;
            d = q;
        }
        else
        {
            a = p;
            b = q;
        }
    }
}
```

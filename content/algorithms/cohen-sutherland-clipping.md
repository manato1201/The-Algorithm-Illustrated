---
name: コーエン・サザランド法
category: 計算幾何
subcategory: 分割統治・走査
complexity: O(1)
summary: 平面を 9 つの区画に分け、4 ビットの番号だけで、線分が窓の外かを素早く見分ける。
---

## 概要

画面に絵を描くとき、ほとんどの線は「全部見える」か「全部見えない」。端の点がどの区画にあるかを 4 ビットで表すと、両方 0 なら全部見え、両方に同じビットがあれば全部見えない。計算が重い交点は、残りの場合だけで済む。1967 年の方法。

## 仕組み

1. 端の点に、左・右・下・上のどこにはみ出しているかの番号を付ける
2. 両方 0 なら全部見える。共通のビットがあれば全部見えない
3. どちらでもなければ、はみ出した端を窓の辺まで縮めて、くり返す

## 特性・トレードオフ

- **長所**: ほとんどの線を、計算なしで決められる
- **短所**: 何度も縮める場合がある

## 実装例

`cohenSutherland([-3,2,9,11],[0,0,10,7])` の結果は `[0,4.25,3.6667,7]`(図と同じ入力)。

```python
def region(x: float, y: float, w: list[int]) -> int:
    c = 0
    if x < w[0]:
        c += 1
    if x > w[2]:
        c += 2
    if y < w[1]:
        c += 4
    if y > w[3]:
        c += 8
    return c


def cohen_sutherland(s: list[int], w: list[int]) -> list[float]:
    x0 = s[0] + 0.0
    y0 = s[1] + 0.0
    x1 = s[2] + 0.0
    y1 = s[3] + 0.0
    while True:
        a = region(x0, y0, w)
        b = region(x1, y1, w)
        if a == 0 and b == 0:
            return [x0, y0, x1, y1]
        if a & b != 0:
            return []
        c = a if a != 0 else b
        x = 0.0
        y = 0.0
        if c >= 8:
            x = x0 + (x1 - x0) * (w[3] - y0) / (y1 - y0)
            y = w[3] + 0.0
        elif c >= 4:
            x = x0 + (x1 - x0) * (w[1] - y0) / (y1 - y0)
            y = w[1] + 0.0
        elif c >= 2:
            x = w[2] + 0.0
            y = y0 + (y1 - y0) * (w[2] - x0) / (x1 - x0)
        else:
            x = w[0] + 0.0
            y = y0 + (y1 - y0) * (w[0] - x0) / (x1 - x0)
        if a != 0:
            x0 = x
            y0 = y
        else:
            x1 = x
            y1 = y
    return []
```

```typescript
function region(x: number, y: number, w: number[]): number {
  let c = 0;
  if (x < w[0]) {
    c += 1;
  }
  if (x > w[2]) {
    c += 2;
  }
  if (y < w[1]) {
    c += 4;
  }
  if (y > w[3]) {
    c += 8;
  }
  return c;
}

function cohenSutherland(s: number[], w: number[]): number[] {
  let x0 = s[0] + 0.0;
  let y0 = s[1] + 0.0;
  let x1 = s[2] + 0.0;
  let y1 = s[3] + 0.0;
  while (true) {
    const a = region(x0, y0, w);
    const b = region(x1, y1, w);
    if (a === 0 && b === 0) {
      return [x0, y0, x1, y1];
    }
    if ((a & b) !== 0) {
      return [];
    }
    const c = a !== 0 ? a : b;
    let x = 0.0;
    let y = 0.0;
    if (c >= 8) {
      x = x0 + (x1 - x0) * (w[3] - y0) / (y1 - y0);
      y = w[3] + 0.0;
    } else if (c >= 4) {
      x = x0 + (x1 - x0) * (w[1] - y0) / (y1 - y0);
      y = w[1] + 0.0;
    } else if (c >= 2) {
      x = w[2] + 0.0;
      y = y0 + (y1 - y0) * (w[2] - x0) / (x1 - x0);
    } else {
      x = w[0] + 0.0;
      y = y0 + (y1 - y0) * (w[0] - x0) / (x1 - x0);
    }
    if (a !== 0) {
      x0 = x;
      y0 = y;
    } else {
      x1 = x;
      y1 = y;
    }
  }
  return [];
}
```

```cpp
#include <vector>

int region(double x, double y, const std::vector<int>& w) {
    int c = 0;
    if (x < w[0]) {
        c += 1;
    }
    if (x > w[2]) {
        c += 2;
    }
    if (y < w[1]) {
        c += 4;
    }
    if (y > w[3]) {
        c += 8;
    }
    return c;
}

std::vector<double> cohenSutherland(const std::vector<int>& s, const std::vector<int>& w) {
    double x0 = s[0] + 0.0;
    double y0_ = s[1] + 0.0;
    double x1 = s[2] + 0.0;
    double y1_ = s[3] + 0.0;
    while (true) {
        int a = region(x0, y0_, w);
        int b = region(x1, y1_, w);
        if (a == 0 && b == 0) {
            return std::vector<double>{x0, y0_, x1, y1_};
        }
        if ((a & b) != 0) {
            return std::vector<double>{};
        }
        int c = a != 0 ? a : b;
        double x = 0.0;
        double y = 0.0;
        if (c >= 8) {
            x = x0 + (x1 - x0) * (w[3] - y0_) / (y1_ - y0_);
            y = w[3] + 0.0;
        } else if (c >= 4) {
            x = x0 + (x1 - x0) * (w[1] - y0_) / (y1_ - y0_);
            y = w[1] + 0.0;
        } else if (c >= 2) {
            x = w[2] + 0.0;
            y = y0_ + (y1_ - y0_) * (w[2] - x0) / (x1 - x0);
        } else {
            x = w[0] + 0.0;
            y = y0_ + (y1_ - y0_) * (w[0] - x0) / (x1 - x0);
        }
        if (a != 0) {
            x0 = x;
            y0_ = y;
        } else {
            x1 = x;
            y1_ = y;
        }
    }
    return std::vector<double>{};
}
```

```rust
fn region(x: f64, y: f64, w: &[i32]) -> i32 {
    let mut c: i32 = 0;
    if x < w[0] as f64 {
        c += 1;
    }
    if x > w[2] as f64 {
        c += 2;
    }
    if y < w[1] as f64 {
        c += 4;
    }
    if y > w[3] as f64 {
        c += 8;
    }
    c
}

fn cohen_sutherland(s: &[i32], w: &[i32]) -> Vec<f64> {
    let mut x0 = s[0] as f64 + 0.0;
    let mut y0 = s[1] as f64 + 0.0;
    let mut x1 = s[2] as f64 + 0.0;
    let mut y1 = s[3] as f64 + 0.0;
    loop {
        let a = region(x0, y0, w);
        let b = region(x1, y1, w);
        if a == 0 && b == 0 {
            return vec![x0, y0, x1, y1];
        }
        if a & b != 0 {
            return vec![];
        }
        let c = if a != 0 { a } else { b };
        let mut x: f64 = 0.0;
        let mut y: f64 = 0.0;
        if c >= 8 {
            x = x0 + (x1 - x0) * (w[3] as f64 - y0) / (y1 - y0);
            y = w[3] as f64 + 0.0;
        } else if c >= 4 {
            x = x0 + (x1 - x0) * (w[1] as f64 - y0) / (y1 - y0);
            y = w[1] as f64 + 0.0;
        } else if c >= 2 {
            x = w[2] as f64 + 0.0;
            y = y0 + (y1 - y0) * (w[2] as f64 - x0) / (x1 - x0);
        } else {
            x = w[0] as f64 + 0.0;
            y = y0 + (y1 - y0) * (w[0] as f64 - x0) / (x1 - x0);
        }
        if a != 0 {
            x0 = x;
            y0 = y;
        } else {
            x1 = x;
            y1 = y;
        }
    }
    vec![]
}
```

```csharp
static int Region(double x, double y, List<int> w)
{
    int c = 0;
    if (x < w[0])
    {
        c += 1;
    }
    if (x > w[2])
    {
        c += 2;
    }
    if (y < w[1])
    {
        c += 4;
    }
    if (y > w[3])
    {
        c += 8;
    }
    return c;
}

static List<double> CohenSutherland(List<int> s, List<int> w)
{
    double x0 = s[0] + 0.0;
    double y0 = s[1] + 0.0;
    double x1 = s[2] + 0.0;
    double y1 = s[3] + 0.0;
    while (true)
    {
        int a = Region(x0, y0, w);
        int b = Region(x1, y1, w);
        if (a == 0 && b == 0)
        {
            return new List<double> { x0, y0, x1, y1 };
        }
        if ((a & b) != 0)
        {
            return new List<double>();
        }
        int c = a != 0 ? a : b;
        double x = 0.0;
        double y = 0.0;
        if (c >= 8)
        {
            x = x0 + (x1 - x0) * (w[3] - y0) / (y1 - y0);
            y = w[3] + 0.0;
        }
        else if (c >= 4)
        {
            x = x0 + (x1 - x0) * (w[1] - y0) / (y1 - y0);
            y = w[1] + 0.0;
        }
        else if (c >= 2)
        {
            x = w[2] + 0.0;
            y = y0 + (y1 - y0) * (w[2] - x0) / (x1 - x0);
        }
        else
        {
            x = w[0] + 0.0;
            y = y0 + (y1 - y0) * (w[0] - x0) / (x1 - x0);
        }
        if (a != 0)
        {
            x0 = x;
            y0 = y;
        }
        else
        {
            x1 = x;
            y1 = y;
        }
    }
    return new List<double>();
}
```

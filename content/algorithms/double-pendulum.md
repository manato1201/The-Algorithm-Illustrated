---
name: 二重振り子
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(歩数)
summary: 振り子の先に振り子をつなぐと、わずかな違いで動きがまったく変わる。
---

## 概要

1 本の振り子は、時計に使えるほど規則正しい。2 本つなぐだけで、先を読めない動きになる。同じ式で決まっているのに、初めの角度が 0.001 違うだけで、しばらくするとまるで別の動きをする。カオスを目で見られる、いちばん身近な例。

## 仕組み

1. 2 つの角度と、その速さから、それぞれの加速度を求める
2. 4 次のルンゲ・クッタ法で少しずつ進める
3. 初めの角度をほんの少し変えたものと、並べて比べる

## 特性・トレードオフ

- **カオス**: 初めの差が、時間とともに何倍にも広がる
- **確かめ**: 抵抗がなければ、エネルギーは変わらない

## 実装例

`doublePendulum([2,2.2],0.02,300)` の結果は `[1.1083,17.1235,-0.9205,5.5506]`(図と同じ入力)。

```python
import math

def change(q: list[float]) -> list[float]:
    d = q[0] - q[1]
    g = 9.8
    base = 3 - math.cos(2 * d)
    a = (-3 * g * math.sin(q[0]) - g * math.sin(q[0] - 2 * q[1]) - 2 * math.sin(d) * (q[3] * q[3] + q[2] * q[2] * math.cos(d))) / base
    b = 2 * math.sin(d) * (2 * q[2] * q[2] + 2 * g * math.cos(q[0]) + q[3] * q[3] * math.cos(d)) / base
    return [q[2], q[3], a, b]


def shift(q: list[float], k: list[float], h: float) -> list[float]:
    out: list[float] = []
    for i in range(4):
        out.append(q[i] + h * k[i])
    return out


def rk4(q: list[float], h: float) -> list[float]:
    a = change(q)
    b = change(shift(q, a, h / 2))
    c = change(shift(q, b, h / 2))
    d = change(shift(q, c, h))
    out: list[float] = []
    for i in range(4):
        out.append(q[i] + h * (a[i] + 2 * b[i] + 2 * c[i] + d[i]) / 6)
    return out


def double_pendulum(start: list[float], h: float, steps: int) -> list[float]:
    q = [start[0], start[1], 0.0, 0.0]
    for t in range(1, steps + 1):
        q = rk4(q, h)
    return q
```

```typescript
function change(q: number[]): number[] {
  const d = q[0] - q[1];
  const g = 9.8;
  const base = 3 - Math.cos(2 * d);
  const a = (-3 * g * Math.sin(q[0]) - g * Math.sin(q[0] - 2 * q[1]) - 2 * Math.sin(d) * (q[3] * q[3] + q[2] * q[2] * Math.cos(d))) / base;
  const b = 2 * Math.sin(d) * (2 * q[2] * q[2] + 2 * g * Math.cos(q[0]) + q[3] * q[3] * Math.cos(d)) / base;
  return [q[2], q[3], a, b];
}

function shift(q: number[], k: number[], h: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < 4; i++) {
    out.push(q[i] + h * k[i]);
  }
  return out;
}

function rk4(q: number[], h: number): number[] {
  const a = change(q);
  const b = change(shift(q, a, h / 2));
  const c = change(shift(q, b, h / 2));
  const d = change(shift(q, c, h));
  const out: number[] = [];
  for (let i = 0; i < 4; i++) {
    out.push(q[i] + h * (a[i] + 2 * b[i] + 2 * c[i] + d[i]) / 6);
  }
  return out;
}

function doublePendulum(start: number[], h: number, steps: number): number[] {
  let q: number[] = [start[0], start[1], 0.0, 0.0];
  for (let t = 1; t <= steps; t++) {
    q = rk4(q, h);
  }
  return q;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> change(const std::vector<double>& q) {
    double d = q[0] - q[1];
    double g = 9.8;
    double base = 3 - std::cos(2 * d);
    double a = (-3 * g * std::sin(q[0]) - g * std::sin(q[0] - 2 * q[1]) - 2 * std::sin(d) * (q[3] * q[3] + q[2] * q[2] * std::cos(d))) / base;
    double b = 2 * std::sin(d) * (2 * q[2] * q[2] + 2 * g * std::cos(q[0]) + q[3] * q[3] * std::cos(d)) / base;
    return std::vector<double>{q[2], q[3], a, b};
}

std::vector<double> shift(const std::vector<double>& q, const std::vector<double>& k, double h) {
    std::vector<double> out;
    for (int i = 0; i < 4; i++) {
        out.push_back(q[i] + h * k[i]);
    }
    return out;
}

std::vector<double> rk4(const std::vector<double>& q, double h) {
    std::vector<double> a = change(q);
    std::vector<double> b = change(shift(q, a, h / 2));
    std::vector<double> c = change(shift(q, b, h / 2));
    std::vector<double> d = change(shift(q, c, h));
    std::vector<double> out;
    for (int i = 0; i < 4; i++) {
        out.push_back(q[i] + h * (a[i] + 2 * b[i] + 2 * c[i] + d[i]) / 6);
    }
    return out;
}

std::vector<double> doublePendulum(const std::vector<double>& start, double h, int steps) {
    std::vector<double> q = {start[0], start[1], 0.0, 0.0};
    for (int t = 1; t <= steps; t++) {
        q = rk4(q, h);
    }
    return q;
}
```

```rust
fn change(q: &[f64]) -> Vec<f64> {
    let d = q[0] - q[1];
    let g = 9.8;
    let base = 3.0 - (2.0 * d).cos();
    let a = (-3.0 * g * q[0].sin() - g * (q[0] - 2.0 * q[1]).sin() - 2.0 * d.sin() * (q[3] * q[3] + q[2] * q[2] * d.cos())) / base;
    let b = 2.0 * d.sin() * (2.0 * q[2] * q[2] + 2.0 * g * q[0].cos() + q[3] * q[3] * d.cos()) / base;
    vec![q[2], q[3], a, b]
}

fn shift(q: &[f64], k: &[f64], h: f64) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for i in 0..4 {
        out.push(q[i as usize] + h * k[i as usize]);
    }
    out
}

fn rk4(q: &[f64], h: f64) -> Vec<f64> {
    let a = change(q);
    let b = change(&shift(q, &a, h / 2.0));
    let c = change(&shift(q, &b, h / 2.0));
    let d = change(&shift(q, &c, h));
    let mut out: Vec<f64> = vec![];
    for i in 0..4 {
        out.push(q[i as usize] + h * (a[i as usize] + 2.0 * b[i as usize] + 2.0 * c[i as usize] + d[i as usize]) / 6.0);
    }
    out
}

fn double_pendulum(start: &[f64], h: f64, steps: i32) -> Vec<f64> {
    let mut q = vec![start[0], start[1], 0.0, 0.0];
    for t in 1..=steps {
        q = rk4(&q, h);
    }
    q
}
```

```csharp
static List<double> Change(List<double> q)
{
    double d = q[0] - q[1];
    double g = 9.8;
    double @base = 3 - Math.Cos(2 * d);
    double a = (-3 * g * Math.Sin(q[0]) - g * Math.Sin(q[0] - 2 * q[1]) - 2 * Math.Sin(d) * (q[3] * q[3] + q[2] * q[2] * Math.Cos(d))) / @base;
    double b = 2 * Math.Sin(d) * (2 * q[2] * q[2] + 2 * g * Math.Cos(q[0]) + q[3] * q[3] * Math.Cos(d)) / @base;
    return new List<double> { q[2], q[3], a, b };
}

static List<double> Shift(List<double> q, List<double> k, double h)
{
    var @out = new List<double>();
    for (int i = 0; i < 4; i++)
    {
        @out.Add(q[i] + h * k[i]);
    }
    return @out;
}

static List<double> Rk4(List<double> q, double h)
{
    List<double> a = Change(q);
    List<double> b = Change(Shift(q, a, h / 2));
    List<double> c = Change(Shift(q, b, h / 2));
    List<double> d = Change(Shift(q, c, h));
    var @out = new List<double>();
    for (int i = 0; i < 4; i++)
    {
        @out.Add(q[i] + h * (a[i] + 2 * b[i] + 2 * c[i] + d[i]) / 6);
    }
    return @out;
}

static List<double> DoublePendulum(List<double> start, double h, int steps)
{
    var q = new List<double> { start[0], start[1], 0.0, 0.0 };
    for (int t = 1; t <= steps; t++)
    {
        q = Rk4(q, h);
    }
    return q;
}
```

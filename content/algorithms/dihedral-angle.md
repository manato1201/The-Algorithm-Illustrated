---
name: 二面角の計算
category: バイオインフォマティクス
subcategory: 構造予測
complexity: O(1)
summary: "4 つの原子の位置から、真ん中の結合のねじれの角度を求め、たんぱく質の形を角度の列で表す。"
---

## 概要

たんぱく質の背骨は、結合の長さや曲がりはほぼ決まっていて、形を決めるのは結合のねじれだけ。1963 年、ラマチャンドランは、許されるねじれの組み合わせが限られることを示した。らせんや板の形は、この角度を見れば見分けられる。

## 仕組み

1. 続く 3 本の結合をベクトルにする
2. 前の 2 本が作る面と、後の 2 本が作る面の向き(法線)を求める
3. 2 つの法線の間の角度を、符号付きで求める

## 特性・トレードオフ

- **範囲**: −180〜180 度。右ねじりが +
- **使いどころ**: 構造予測の出来の確認、人形の関節の計算

## 実装例

`dihedrals([[1,0,0],[0,0,0],[0,0,1],[0,1,1]],6)` の結果は `[90,150,-150,-90,-30,30]`(図と同じ入力)。

```python
import math

def cross(a: list[float], b: list[float]) -> list[float]:
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]


def dihedrals(p: list[list[int]], turns: int) -> list[float]:
    out: list[float] = []
    for t in range(turns):
        # 最後の原子を、真ん中の結合のまわりに 60 度ずつ回す
        w = math.pi * t / 3
        last = [p[3][0] * math.cos(w) - p[3][1] * math.sin(w), p[3][0] * math.sin(w) + p[3][1] * math.cos(w), p[3][2] + 0.0]
        u = [p[1][0] - p[0][0] + 0.0, p[1][1] - p[0][1] + 0.0, p[1][2] - p[0][2] + 0.0]
        v = [p[2][0] - p[1][0] + 0.0, p[2][1] - p[1][1] + 0.0, p[2][2] - p[1][2] + 0.0]
        x = [last[0] - p[2][0], last[1] - p[2][1], last[2] - p[2][2]]
        m = cross(u, v)
        n = cross(v, x)
        q = cross(m, n)
        s = 0.0
        c = 0.0
        for k in range(3):
            s += q[k] * v[k]
            c += m[k] * n[k]
        out.append(math.atan2(s, c) * 180 / math.pi)
    return out
```

```typescript
function cross(a: number[], b: number[]): number[] {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function dihedrals(p: number[][], turns: number): number[] {
  const out: number[] = [];
  for (let t = 0; t < turns; t++) {
    // 最後の原子を、真ん中の結合のまわりに 60 度ずつ回す
    const w = Math.PI * t / 3;
    const last: number[] = [p[3][0] * Math.cos(w) - p[3][1] * Math.sin(w), p[3][0] * Math.sin(w) + p[3][1] * Math.cos(w), p[3][2] + 0.0];
    const u: number[] = [p[1][0] - p[0][0] + 0.0, p[1][1] - p[0][1] + 0.0, p[1][2] - p[0][2] + 0.0];
    const v: number[] = [p[2][0] - p[1][0] + 0.0, p[2][1] - p[1][1] + 0.0, p[2][2] - p[1][2] + 0.0];
    const x: number[] = [last[0] - p[2][0], last[1] - p[2][1], last[2] - p[2][2]];
    const m = cross(u, v);
    const n = cross(v, x);
    const q = cross(m, n);
    let s = 0.0;
    let c = 0.0;
    for (let k = 0; k < 3; k++) {
      s += q[k] * v[k];
      c += m[k] * n[k];
    }
    out.push(Math.atan2(s, c) * 180 / Math.PI);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> cross(const std::vector<double>& a, const std::vector<double>& b) {
    return std::vector<double>{a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]};
}

std::vector<double> dihedrals(const std::vector<std::vector<int>>& p, int turns) {
    std::vector<double> out;
    for (int t = 0; t < turns; t++) {
        // 最後の原子を、真ん中の結合のまわりに 60 度ずつ回す
        double w = std::numbers::pi * t / 3;
        std::vector<double> last = {p[3][0] * std::cos(w) - p[3][1] * std::sin(w), p[3][0] * std::sin(w) + p[3][1] * std::cos(w), p[3][2] + 0.0};
        std::vector<double> u = {p[1][0] - p[0][0] + 0.0, p[1][1] - p[0][1] + 0.0, p[1][2] - p[0][2] + 0.0};
        std::vector<double> v = {p[2][0] - p[1][0] + 0.0, p[2][1] - p[1][1] + 0.0, p[2][2] - p[1][2] + 0.0};
        std::vector<double> x = {last[0] - p[2][0], last[1] - p[2][1], last[2] - p[2][2]};
        std::vector<double> m = cross(u, v);
        std::vector<double> n = cross(v, x);
        std::vector<double> q = cross(m, n);
        double s = 0.0;
        double c = 0.0;
        for (int k = 0; k < 3; k++) {
            s += q[k] * v[k];
            c += m[k] * n[k];
        }
        out.push_back(std::atan2(s, c) * 180 / std::numbers::pi);
    }
    return out;
}
```

```rust
fn cross(a: &[f64], b: &[f64]) -> Vec<f64> {
    vec![a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}

fn dihedrals(p: &[Vec<i32>], turns: i32) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for t in 0..turns {
        // 最後の原子を、真ん中の結合のまわりに 60 度ずつ回す
        let w = std::f64::consts::PI * t as f64 / 3.0;
        let last = vec![p[3][0] as f64 * w.cos() - p[3][1] as f64 * w.sin(), p[3][0] as f64 * w.sin() + p[3][1] as f64 * w.cos(), p[3][2] as f64 + 0.0];
        let u = vec![(p[1][0] - p[0][0]) as f64 + 0.0, (p[1][1] - p[0][1]) as f64 + 0.0, (p[1][2] - p[0][2]) as f64 + 0.0];
        let v = vec![(p[2][0] - p[1][0]) as f64 + 0.0, (p[2][1] - p[1][1]) as f64 + 0.0, (p[2][2] - p[1][2]) as f64 + 0.0];
        let x = vec![last[0] - p[2][0] as f64, last[1] - p[2][1] as f64, last[2] - p[2][2] as f64];
        let m = cross(&u, &v);
        let n = cross(&v, &x);
        let q = cross(&m, &n);
        let mut s: f64 = 0.0;
        let mut c: f64 = 0.0;
        for k in 0..3 {
            s += q[k as usize] * v[k as usize];
            c += m[k as usize] * n[k as usize];
        }
        out.push(s.atan2(c) * 180.0 / std::f64::consts::PI);
    }
    out
}
```

```csharp
static List<double> Cross(List<double> a, List<double> b)
{
    return new List<double> { a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0] };
}

static List<double> Dihedrals(List<List<int>> p, int turns)
{
    var @out = new List<double>();
    for (int t = 0; t < turns; t++)
    {
        // 最後の原子を、真ん中の結合のまわりに 60 度ずつ回す
        double w = Math.PI * t / 3;
        var last = new List<double> { p[3][0] * Math.Cos(w) - p[3][1] * Math.Sin(w), p[3][0] * Math.Sin(w) + p[3][1] * Math.Cos(w), p[3][2] + 0.0 };
        var u = new List<double> { p[1][0] - p[0][0] + 0.0, p[1][1] - p[0][1] + 0.0, p[1][2] - p[0][2] + 0.0 };
        var v = new List<double> { p[2][0] - p[1][0] + 0.0, p[2][1] - p[1][1] + 0.0, p[2][2] - p[1][2] + 0.0 };
        var x = new List<double> { last[0] - p[2][0], last[1] - p[2][1], last[2] - p[2][2] };
        List<double> m = Cross(u, v);
        List<double> n = Cross(v, x);
        List<double> q = Cross(m, n);
        double s = 0.0;
        double c = 0.0;
        for (int k = 0; k < 3; k++)
        {
            s += q[k] * v[k];
            c += m[k] * n[k];
        }
        @out.Add(Math.Atan2(s, c) * 180 / Math.PI);
    }
    return @out;
}
```

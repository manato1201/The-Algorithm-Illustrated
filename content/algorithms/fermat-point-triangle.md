---
name: フェルマー点(3 点を結ぶ最短の道)
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(1)
summary: "3 つの町を最も短い道で結ぶ分かれ道の場所を、それぞれの辺の外に正三角形を描くだけで見つける。"
---

## 概要

1640 年ごろ、フェルマーがトリチェリに出した問い。答えの点からは、3 つの町がどれも 120° ずつの方向に見える。せっけんの膜がひとりでに作る形とも同じだ。どれかの角が 120° 以上なら、その町そのものが答えになる。

## 仕組み

1. 辺ごとに、外側へ正三角形を描く
2. その頂点と、向かいの町を線で結ぶ
3. 2 本の線が交わる所が答え
4. どれかの角が 120° 以上なら、その町が答え

## 特性・トレードオフ

- **確かめ方**: 3 本の道が 120° ずつで交わる
- **広げると**: 町が増えると、分かれ道の置き方が難しい問題(シュタイナー木)になる

## 実装例

`fermat([[1,1],[8,2],[3.4,7]])` の結果は `[3.9978,3.4844]`(図と同じ入力)。

```python
import math

def fermat(tri: list[list[float]]) -> list[float]:
    tip: list[list[float]] = []
    for i in range(3):
        a = tri[i]
        b = tri[(i + 1) % 3]
        dx = b[0] - a[0]
        dy = b[1] - a[1]
        # a → b を −60° 回すと、外側の頂点になる(町は左回り)
        tip.append([a[0] + dx * 0.5 + dy * math.sqrt(3) * 0.5, a[1] + dy * 0.5 - dx * math.sqrt(3) * 0.5])
    p = tip[0]
    q = tri[2]
    r = tip[1]
    s = tri[0]
    d1x = q[0] - p[0]
    d1y = q[1] - p[1]
    d2x = s[0] - r[0]
    d2y = s[1] - r[1]
    t = ((r[0] - p[0]) * d2y - (r[1] - p[1]) * d2x) / (d1x * d2y - d1y * d2x)
    out = [p[0] + t * d1x, p[1] + t * d1y]
    all = 0.0
    for v in tri:
        all += math.hypot(v[0] - out[0], v[1] - out[1])
    return out
```

```typescript
function fermat(tri: number[][]): number[] {
  const tip: number[][] = [];
  for (let i = 0; i < 3; i++) {
    const a = tri[i];
    const b = tri[(i + 1) % 3];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    // a → b を −60° 回すと、外側の頂点になる(町は左回り)
    tip.push([a[0] + dx * 0.5 + dy * Math.sqrt(3) * 0.5, a[1] + dy * 0.5 - dx * Math.sqrt(3) * 0.5]);
  }
  const p = tip[0];
  const q = tri[2];
  const r = tip[1];
  const s = tri[0];
  const d1x = q[0] - p[0];
  const d1y = q[1] - p[1];
  const d2x = s[0] - r[0];
  const d2y = s[1] - r[1];
  const t = ((r[0] - p[0]) * d2y - (r[1] - p[1]) * d2x) / (d1x * d2y - d1y * d2x);
  const out = [p[0] + t * d1x, p[1] + t * d1y];
  let all = 0.0;
  for (const v of tri) {
    all += Math.hypot(v[0] - out[0], v[1] - out[1]);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> fermat(const std::vector<std::vector<double>>& tri) {
    std::vector<std::vector<double>> tip;
    for (int i = 0; i < 3; i++) {
        std::vector<double> a = tri[i];
        std::vector<double> b = tri[(i + 1) % 3];
        double dx = b[0] - a[0];
        double dy = b[1] - a[1];
        // a → b を −60° 回すと、外側の頂点になる(町は左回り)
        tip.push_back(std::vector<double>{a[0] + dx * 0.5 + dy * std::sqrt(3) * 0.5, a[1] + dy * 0.5 - dx * std::sqrt(3) * 0.5});
    }
    std::vector<double> p = tip[0];
    std::vector<double> q = tri[2];
    std::vector<double> r = tip[1];
    std::vector<double> s = tri[0];
    double d1x = q[0] - p[0];
    double d1y = q[1] - p[1];
    double d2x = s[0] - r[0];
    double d2y = s[1] - r[1];
    double t = ((r[0] - p[0]) * d2y - (r[1] - p[1]) * d2x) / (d1x * d2y - d1y * d2x);
    std::vector<double> out = {p[0] + t * d1x, p[1] + t * d1y};
    double all = 0.0;
    for (const std::vector<double>& v : tri) {
        all += std::hypot(v[0] - out[0], v[1] - out[1]);
    }
    return out;
}
```

```rust
fn fermat(tri: &[Vec<f64>]) -> Vec<f64> {
    let mut tip: Vec<Vec<f64>> = vec![];
    for i in 0..3 {
        let a = tri[i as usize].clone();
        let b = tri[((i + 1) % 3) as usize].clone();
        let dx = b[0] - a[0];
        let dy = b[1] - a[1];
        // a → b を −60° 回すと、外側の頂点になる(町は左回り)
        tip.push(vec![a[0] + dx * 0.5 + dy * 3.0_f64.sqrt() * 0.5, a[1] + dy * 0.5 - dx * 3.0_f64.sqrt() * 0.5]);
    }
    let p = tip[0].clone();
    let q = tri[2].clone();
    let r = tip[1].clone();
    let s = tri[0].clone();
    let d1x = q[0] - p[0];
    let d1y = q[1] - p[1];
    let d2x = s[0] - r[0];
    let d2y = s[1] - r[1];
    let t = ((r[0] - p[0]) * d2y - (r[1] - p[1]) * d2x) / (d1x * d2y - d1y * d2x);
    let out = vec![p[0] + t * d1x, p[1] + t * d1y];
    let mut all: f64 = 0.0;
    for v in tri {
        all += (v[0] - out[0]).hypot(v[1] - out[1]);
    }
    out
}
```

```csharp
static List<double> Fermat(List<List<double>> tri)
{
    var tip = new List<List<double>>();
    for (int i = 0; i < 3; i++)
    {
        List<double> a = tri[i];
        List<double> b = tri[(i + 1) % 3];
        double dx = b[0] - a[0];
        double dy = b[1] - a[1];
        // a → b を −60° 回すと、外側の頂点になる(町は左回り)
        tip.Add(new List<double> { a[0] + dx * 0.5 + dy * Math.Sqrt(3) * 0.5, a[1] + dy * 0.5 - dx * Math.Sqrt(3) * 0.5 });
    }
    List<double> p = tip[0];
    List<double> q = tri[2];
    List<double> r = tip[1];
    List<double> s = tri[0];
    double d1x = q[0] - p[0];
    double d1y = q[1] - p[1];
    double d2x = s[0] - r[0];
    double d2y = s[1] - r[1];
    double t = ((r[0] - p[0]) * d2y - (r[1] - p[1]) * d2x) / (d1x * d2y - d1y * d2x);
    var @out = new List<double> { p[0] + t * d1x, p[1] + t * d1y };
    double all = 0.0;
    foreach (List<double> v in tri)
    {
        all += Math.Sqrt((v[0] - @out[0]) * (v[0] - @out[0]) + (v[1] - @out[1]) * (v[1] - @out[1]));
    }
    return @out;
}
```

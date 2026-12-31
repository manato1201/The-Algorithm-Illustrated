---
name: 重心に近い方へ分ける
category: 機械学習
subcategory: 教師あり学習
complexity: 学習 O(データ)、判定 O(種類)
summary: 種類ごとに点の重心を 1 つだけ覚え、新しい点を、いちばん近い重心の種類に分ける。
---

## 概要

近い点を探す k 近傍法は、データを全部覚えておかなければならない。種類ごとに重心 1 つで代表させれば、覚える物も計算もわずかで済む。文書の分け方では 1970 年ごろのロッキオの方法として知られ、いまも、少ない例から新しい種類を覚えさせる方法の土台になっている。

## 仕組み

1. 種類ごとに、点の平均(重心)を求める
2. 新しい点から、それぞれの重心までの距離を測る
3. いちばん近い重心の種類にする

## 特性・トレードオフ

- **境目**: 重心どうしの垂直二等分線になる
- **苦手**: 三日月形のような、固まりでない種類

## 実装例

`centroid([[1,1],[2,2.4],[1.4,3.2],[2.8,1.4]],[[6,5],[7.2,6.2],[5.6,6.8],[7.4,4.6]],[[3,3],[5,4.6],[6.4,3],[2.4,5.4],[4,4.4]])` の結果は `[0,1,1,0,1]`(図と同じ入力)。

```python
import math

def centroid(a: list[list[float]], b: list[list[float]], asks: list[list[float]]) -> list[int]:
    out: list[int] = []
    ca = [0.0, 0.0]
    cb = [0.0, 0.0]
    for p in a:
        ca[0] += p[0] / len(a)
        ca[1] += p[1] / len(a)
    for p in b:
        cb[0] += p[0] / len(b)
        cb[1] += p[1] / len(b)
    for q in asks:
        da = math.hypot(q[0] - ca[0], q[1] - ca[1])
        db = math.hypot(q[0] - cb[0], q[1] - cb[1])
        out.append(0 if da < db else 1)
    return out
```

```typescript
function centroid(a: number[][], b: number[][], asks: number[][]): number[] {
  const out: number[] = [];
  const ca = [0.0, 0.0];
  const cb = [0.0, 0.0];
  for (const p of a) {
    ca[0] += p[0] / a.length;
    ca[1] += p[1] / a.length;
  }
  for (const p of b) {
    cb[0] += p[0] / b.length;
    cb[1] += p[1] / b.length;
  }
  for (const q of asks) {
    const da = Math.hypot(q[0] - ca[0], q[1] - ca[1]);
    const db = Math.hypot(q[0] - cb[0], q[1] - cb[1]);
    out.push(da < db ? 0 : 1);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<int> centroid(const std::vector<std::vector<double>>& a, const std::vector<std::vector<double>>& b, const std::vector<std::vector<double>>& asks) {
    std::vector<int> out;
    std::vector<double> ca = {0.0, 0.0};
    std::vector<double> cb = {0.0, 0.0};
    for (const std::vector<double>& p : a) {
        ca[0] += p[0] / (int)a.size();
        ca[1] += p[1] / (int)a.size();
    }
    for (const std::vector<double>& p : b) {
        cb[0] += p[0] / (int)b.size();
        cb[1] += p[1] / (int)b.size();
    }
    for (const std::vector<double>& q : asks) {
        double da = std::hypot(q[0] - ca[0], q[1] - ca[1]);
        double db = std::hypot(q[0] - cb[0], q[1] - cb[1]);
        out.push_back(da < db ? 0 : 1);
    }
    return out;
}
```

```rust
fn centroid(a: &[Vec<f64>], b: &[Vec<f64>], asks: &[Vec<f64>]) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let mut ca = vec![0.0, 0.0];
    let mut cb = vec![0.0, 0.0];
    for p in a {
        ca[0] += p[0] / (a.len() as i32) as f64;
        ca[1] += p[1] / (a.len() as i32) as f64;
    }
    for p in b {
        cb[0] += p[0] / (b.len() as i32) as f64;
        cb[1] += p[1] / (b.len() as i32) as f64;
    }
    for q in asks {
        let da = (q[0] - ca[0]).hypot(q[1] - ca[1]);
        let db = (q[0] - cb[0]).hypot(q[1] - cb[1]);
        out.push(if da < db { 0 } else { 1 });
    }
    out
}
```

```csharp
static List<int> Centroid(List<List<double>> a, List<List<double>> b, List<List<double>> asks)
{
    var @out = new List<int>();
    var ca = new List<double> { 0.0, 0.0 };
    var cb = new List<double> { 0.0, 0.0 };
    foreach (List<double> p in a)
    {
        ca[0] += p[0] / a.Count;
        ca[1] += p[1] / a.Count;
    }
    foreach (List<double> p in b)
    {
        cb[0] += p[0] / b.Count;
        cb[1] += p[1] / b.Count;
    }
    foreach (List<double> q in asks)
    {
        double da = Math.Sqrt((q[0] - ca[0]) * (q[0] - ca[0]) + (q[1] - ca[1]) * (q[1] - ca[1]));
        double db = Math.Sqrt((q[0] - cb[0]) * (q[0] - cb[0]) + (q[1] - cb[1]) * (q[1] - cb[1]));
        @out.Add(da < db ? 0 : 1);
    }
    return @out;
}
```

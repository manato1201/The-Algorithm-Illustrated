---
name: 分離軸定理
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(n + m)
summary: "2 つの凸多角形の間に、すき間を作れる直線があるかを調べて、重なりを判定する。"
---

## 概要

2 つの凸な形が離れていれば、必ずその間に直線を引ける。しかも調べる向きは、どちらかの辺に垂直な向きだけでよい。その向きに影を落として、影が離れていれば当たっていない。ゲームの当たり判定で長く使われている。

## 仕組み

1. それぞれの辺に垂直な向き(軸)を順に取る
2. 両方の形を軸に投影し、影の範囲を求める
3. 影が離れる軸が 1 つでもあれば、当たっていない

## 特性・トレードオフ

- **計算量**: 辺の数 × 頂点の数
- **めり込みの深さ**: 影の重なりが最も小さい軸が、押し戻す向き
- **曲がった形や 3 次元の一般の形**: GJK 法が向く

## 実装例

`overlap([[1,1],[5,1],[5,4],[1,4]],[[7,1],[10,4],[7,7],[4,5]])` の結果は `true`(図と同じ入力)。

```python
def overlap(a: list[list[int]], b: list[list[int]]) -> bool:
    for k in range(len(a) + len(b)):
        p = a if k < len(a) else b
        i = k if k < len(a) else k - len(a)
        u = p[i]
        v = p[(i + 1) % len(p)]
        nx = v[1] - u[1]
        ny = u[0] - v[0]
        a0 = 10**9
        a1 = -10**9
        b0 = 10**9
        b1 = -10**9
        for q in a:
            a0 = min(a0, q[0] * nx + q[1] * ny)
            a1 = max(a1, q[0] * nx + q[1] * ny)
        for q in b:
            b0 = min(b0, q[0] * nx + q[1] * ny)
            b1 = max(b1, q[0] * nx + q[1] * ny)
        apart = a1 < b0 or b1 < a0
        if apart:
            return False
    return True
```

```typescript
function overlap(a: number[][], b: number[][]): boolean {
  for (let k = 0; k < a.length + b.length; k++) {
    const p = k < a.length ? a : b;
    const i = k < a.length ? k : k - a.length;
    const u = p[i];
    const v = p[(i + 1) % p.length];
    const nx = v[1] - u[1];
    const ny = u[0] - v[0];
    let a0 = 1e9;
    let a1 = -1e9;
    let b0 = 1e9;
    let b1 = -1e9;
    for (const q of a) {
      a0 = Math.min(a0, q[0] * nx + q[1] * ny);
      a1 = Math.max(a1, q[0] * nx + q[1] * ny);
    }
    for (const q of b) {
      b0 = Math.min(b0, q[0] * nx + q[1] * ny);
      b1 = Math.max(b1, q[0] * nx + q[1] * ny);
    }
    const apart = a1 < b0 || b1 < a0;
    if (apart) {
      return false;
    }
  }
  return true;
}
```

```cpp
#include <algorithm>
#include <vector>

bool overlap(const std::vector<std::vector<int>>& a, const std::vector<std::vector<int>>& b) {
    for (int k = 0; k < (int)a.size() + (int)b.size(); k++) {
        std::vector<std::vector<int>> p = k < (int)a.size() ? a : b;
        int i = k < (int)a.size() ? k : k - (int)a.size();
        std::vector<int> u = p[i];
        std::vector<int> v = p[(i + 1) % (int)p.size()];
        int nx = v[1] - u[1];
        int ny = u[0] - v[0];
        int a0 = 1000000000;
        int a1 = -1000000000;
        int b0 = 1000000000;
        int b1 = -1000000000;
        for (const std::vector<int>& q : a) {
            a0 = std::min(a0, q[0] * nx + q[1] * ny);
            a1 = std::max(a1, q[0] * nx + q[1] * ny);
        }
        for (const std::vector<int>& q : b) {
            b0 = std::min(b0, q[0] * nx + q[1] * ny);
            b1 = std::max(b1, q[0] * nx + q[1] * ny);
        }
        bool apart = a1 < b0 || b1 < a0;
        if (apart) {
            return false;
        }
    }
    return true;
}
```

```rust
fn overlap(a: &[Vec<i32>], b: &[Vec<i32>]) -> bool {
    for k in 0..a.len() as i32 + b.len() as i32 {
        let p = if k < a.len() as i32 { a.to_vec() } else { b.to_vec() };
        let i = if k < a.len() as i32 { k } else { k - a.len() as i32 };
        let u = p[i as usize].clone();
        let v = p[((i + 1) % p.len() as i32) as usize].clone();
        let nx = v[1] - u[1];
        let ny = u[0] - v[0];
        let mut a0 = 1_000_000_000;
        let mut a1 = -1_000_000_000;
        let mut b0 = 1_000_000_000;
        let mut b1 = -1_000_000_000;
        for q in a {
            a0 = a0.min(q[0] * nx + q[1] * ny);
            a1 = a1.max(q[0] * nx + q[1] * ny);
        }
        for q in b {
            b0 = b0.min(q[0] * nx + q[1] * ny);
            b1 = b1.max(q[0] * nx + q[1] * ny);
        }
        let apart = a1 < b0 || b1 < a0;
        if apart {
            return false;
        }
    }
    true
}
```

```csharp
static bool Overlap(List<List<int>> a, List<List<int>> b)
{
    for (int k = 0; k < a.Count + b.Count; k++)
    {
        List<List<int>> p = k < a.Count ? a : b;
        int i = k < a.Count ? k : k - a.Count;
        List<int> u = p[i];
        List<int> v = p[(i + 1) % p.Count];
        int nx = v[1] - u[1];
        int ny = u[0] - v[0];
        int a0 = 1_000_000_000;
        int a1 = -1_000_000_000;
        int b0 = 1_000_000_000;
        int b1 = -1_000_000_000;
        foreach (List<int> q in a)
        {
            a0 = Math.Min(a0, q[0] * nx + q[1] * ny);
            a1 = Math.Max(a1, q[0] * nx + q[1] * ny);
        }
        foreach (List<int> q in b)
        {
            b0 = Math.Min(b0, q[0] * nx + q[1] * ny);
            b1 = Math.Max(b1, q[0] * nx + q[1] * ny);
        }
        bool apart = a1 < b0 || b1 < a0;
        if (apart)
        {
            return false;
        }
    }
    return true;
}
```

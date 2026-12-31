---
name: 点から凸多角形への接線
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(頂点の数)
summary: 外の点から見たとき、多角形の左の端と右の端に見える頂点を、辺が「こちらを向いているか」の変わり目で見つける。
---

## 概要

見える範囲を調べたり、障害物をよける最短の道を引いたりするには、「端に見える角」が要る。角度を計算して比べると、三角関数も、1 周して戻る所の場合分けも必要になる。外積の符号だけで見れば、足し算と掛け算だけで正しく決まる。

## 仕組み

1. 辺ごとに、点がその辺のどちら側にあるかを外積で見る
2. 「見える辺」と「見えない辺」の変わり目の頂点が接点
3. 変わり目は、ちょうど 2 か所

## 特性・トレードオフ

- **速くする**: 頂点が多いときは、二分探索で O(log n) にできる
- **使い道**: 凸包に点を 1 つ足す計算でも使う

## 実装例

`tangents([[3,2],[5.4,1.6],[7,3],[7.2,5],[5.6,6.6],[3.4,6],[2.2,4]],[0.4,0.6])` の結果は `[1,6]`(図と同じ入力)。

```python
def tangents(hull: list[list[float]], eye: list[float]) -> list[int]:
    n = len(hull)
    see: list[int] = []
    out: list[int] = []
    for i in range(n):
        a = hull[i]
        b = hull[(i + 1) % n]
        cross = (b[0] - a[0]) * (eye[1] - a[1]) - (b[1] - a[1]) * (eye[0] - a[0])
        see.append(1 if cross < 0 else 0)
    for i in range(n):
        if see[(i + n - 1) % n] != see[i]:
            out.append(i)
    return out
```

```typescript
function tangents(hull: number[][], eye: number[]): number[] {
  const n = hull.length;
  const see: number[] = [];
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = hull[i];
    const b = hull[(i + 1) % n];
    const cross = (b[0] - a[0]) * (eye[1] - a[1]) - (b[1] - a[1]) * (eye[0] - a[0]);
    see.push(cross < 0 ? 1 : 0);
  }
  for (let i = 0; i < n; i++) {
    if (see[(i + n - 1) % n] !== see[i]) {
      out.push(i);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> tangents(const std::vector<std::vector<double>>& hull, const std::vector<double>& eye) {
    int n = (int)hull.size();
    std::vector<int> see;
    std::vector<int> out;
    for (int i = 0; i < n; i++) {
        std::vector<double> a = hull[i];
        std::vector<double> b = hull[(i + 1) % n];
        double cross = (b[0] - a[0]) * (eye[1] - a[1]) - (b[1] - a[1]) * (eye[0] - a[0]);
        see.push_back(cross < 0 ? 1 : 0);
    }
    for (int i = 0; i < n; i++) {
        if (see[(i + n - 1) % n] != see[i]) {
            out.push_back(i);
        }
    }
    return out;
}
```

```rust
fn tangents(hull: &[Vec<f64>], eye: &[f64]) -> Vec<i32> {
    let n = hull.len() as i32;
    let mut see: Vec<i32> = vec![];
    let mut out: Vec<i32> = vec![];
    for i in 0..n {
        let a = hull[i as usize].clone();
        let b = hull[((i + 1) % n) as usize].clone();
        let cross = (b[0] - a[0]) * (eye[1] - a[1]) - (b[1] - a[1]) * (eye[0] - a[0]);
        see.push(if cross < 0.0 { 1 } else { 0 });
    }
    for i in 0..n {
        if see[((i + n - 1) % n) as usize] != see[i as usize] {
            out.push(i);
        }
    }
    out
}
```

```csharp
static List<int> Tangents(List<List<double>> hull, List<double> eye)
{
    int n = hull.Count;
    var see = new List<int>();
    var @out = new List<int>();
    for (int i = 0; i < n; i++)
    {
        List<double> a = hull[i];
        List<double> b = hull[(i + 1) % n];
        double cross = (b[0] - a[0]) * (eye[1] - a[1]) - (b[1] - a[1]) * (eye[0] - a[0]);
        see.Add(cross < 0 ? 1 : 0);
    }
    for (int i = 0; i < n; i++)
    {
        if (see[(i + n - 1) % n] != see[i])
        {
            @out.Add(i);
        }
    }
    return @out;
}
```

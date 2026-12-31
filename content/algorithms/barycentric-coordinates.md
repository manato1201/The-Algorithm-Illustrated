---
name: 重心座標
category: 計算幾何
subcategory: 三角形分割・分割図
complexity: O(1)
summary: 三角形の中の点を、3 つの頂点の「混ぜる割合」で表す。
---

## 概要

三角形の角ごとに色や値があるとき、中の点の色はどう決めるか。点が作る 3 つの小さな三角形の面積の割合を、向かいの頂点の重みにすると、頂点ではその値に、辺の上では 2 つの値の間になめらかにつながる。1827 年にメビウスが考え、いまは 3D の描画で毎秒何億回も使われている。

## 仕組み

1. 点と 2 頂点で作る小さな三角形の面積を 3 つ求める
2. 全体の面積で割ると、合計が 1 の割合になる
3. 3 つとも 0 以上なら中にある。割合で頂点の値を混ぜる

## 特性・トレードオフ

- **計算量**: 外積 3 回
- **使いどころ**: 色や模様の混ぜ方、点の内外判定

## 実装例

`blend([[1,1],[9,2],[4,8]],[10,50,90],[[4,4],[7,3],[8,7],[4,7],[2,2]])` の結果は `[50.7547,52.2642,-1,80.1887,23.5849]`(図と同じ入力)。

```python
def area2(a: list[int], b: list[int], c: list[int]) -> int:
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def blend(t: list[list[int]], val: list[int], asks: list[list[int]]) -> list[float]:
    all = area2(t[0], t[1], t[2])
    out: list[float] = []
    for q in asks:
        a = area2(t[1], t[2], q) / all
        b = area2(t[2], t[0], q) / all
        c = area2(t[0], t[1], q) / all
        inside = a >= 0 and b >= 0 and c >= 0
        out.append(a * val[0] + b * val[1] + c * val[2] if inside else -1.0)
    return out
```

```typescript
function area2(a: number[], b: number[], c: number[]): number {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function blend(t: number[][], val: number[], asks: number[][]): number[] {
  const all = area2(t[0], t[1], t[2]);
  const out: number[] = [];
  for (const q of asks) {
    const a = area2(t[1], t[2], q) / all;
    const b = area2(t[2], t[0], q) / all;
    const c = area2(t[0], t[1], q) / all;
    const inside = a >= 0 && b >= 0 && c >= 0;
    out.push(inside ? a * val[0] + b * val[1] + c * val[2] : -1.0);
  }
  return out;
}
```

```cpp
#include <vector>

int area2(const std::vector<int>& a, const std::vector<int>& b, const std::vector<int>& c) {
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

std::vector<double> blend(const std::vector<std::vector<int>>& t, const std::vector<int>& val, const std::vector<std::vector<int>>& asks) {
    int all = area2(t[0], t[1], t[2]);
    std::vector<double> out;
    for (const std::vector<int>& q : asks) {
        double a = (double)area2(t[1], t[2], q) / all;
        double b = (double)area2(t[2], t[0], q) / all;
        double c = (double)area2(t[0], t[1], q) / all;
        bool inside = a >= 0 && b >= 0 && c >= 0;
        out.push_back(inside ? a * val[0] + b * val[1] + c * val[2] : -1.0);
    }
    return out;
}
```

```rust
fn area2(a: &[i32], b: &[i32], c: &[i32]) -> i32 {
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
}

fn blend(t: &[Vec<i32>], val: &[i32], asks: &[Vec<i32>]) -> Vec<f64> {
    let all = area2(&t[0], &t[1], &t[2]);
    let mut out: Vec<f64> = vec![];
    for q in asks {
        let a = area2(&t[1], &t[2], q) as f64 / all as f64;
        let b = area2(&t[2], &t[0], q) as f64 / all as f64;
        let c = area2(&t[0], &t[1], q) as f64 / all as f64;
        let inside = a >= 0.0 && b >= 0.0 && c >= 0.0;
        out.push(if inside { a * val[0] as f64 + b * val[1] as f64 + c * val[2] as f64 } else { -1.0 });
    }
    out
}
```

```csharp
static int Area2(List<int> a, List<int> b, List<int> c)
{
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

static List<double> Blend(List<List<int>> t, List<int> val, List<List<int>> asks)
{
    int all = Area2(t[0], t[1], t[2]);
    var @out = new List<double>();
    foreach (List<int> q in asks)
    {
        double a = (double)Area2(t[1], t[2], q) / all;
        double b = (double)Area2(t[2], t[0], q) / all;
        double c = (double)Area2(t[0], t[1], q) / all;
        bool inside = a >= 0 && b >= 0 && c >= 0;
        @out.Add(inside ? a * val[0] + b * val[1] + c * val[2] : -1.0);
    }
    return @out;
}
```

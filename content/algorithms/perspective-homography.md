---
name: 射影変換(台形補正)
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(出力の画素数)
summary: 斜めから撮った四角形の 4 すみだけから変換の式を求め、正面から見た形に直す。
---

## 概要

斜めから撮った書類は台形にゆがむ。平行だった線がすぼまるので、回転や拡大だけでは直せない。遠くほど小さくなる割り算を含んだ式なら、4 すみの対応を決めるだけで、すべての点の行き先が 1 通りに定まる。書類を撮るアプリはこれを使う。

## 仕組み

1. 4 すみの対応から、8 つの未知数の連立方程式を作る
2. 方程式を解いて、変換の式を求める
3. 直した画像の画素ごとに、もとの画像のどこを見るかを計算する

## 特性・トレードオフ

- **自由度**: 8。だから 4 点(1 点で 2 つの式)で決まる
- **使いどころ**: 書類の補正、床の広告、パノラマ写真

## 実装例

`homography([[1,1],[7,2],[6,7],[2,5]],5)` の結果は `[[1,1],[2.05,1.175],[3.3333,1.3889],[4.9375,1.6563],[7,2],[1.3196,2.2784],[2.2921,2.5506],[3.4568,2.8765],[4.8767,3.274],[6.6462,3.7692],[1.5849,3.339…`(図と同じ入力)。

```python
def homography(corner: list[list[int]], n: int) -> list[list[float]]:
    # 単位の正方形 (0,0)(1,0)(1,1)(0,1) を、4 すみへ移す式を求める
    x0, y0 = corner[0]
    x1, y1 = corner[1]
    x2, y2 = corner[2]
    x3, y3 = corner[3]
    ax = x1 - x2
    ay = y1 - y2
    bx = x3 - x2
    by = y3 - y2
    cx = x0 - x1 + x2 - x3
    cy = y0 - y1 + y2 - y3
    det = ax * by - bx * ay
    g = (cx * by - bx * cy) / det
    h = (ax * cy - cx * ay) / det
    a = x1 - x0 + g * x1
    b = x3 - x0 + h * x3
    d = y1 - y0 + g * y1
    e = y3 - y0 + h * y3
    out: list[list[float]] = []
    for j in range(n):
        for i in range(n):
            u = i / (n - 1)
            v = j / (n - 1)
            w = g * u + h * v + 1
            out.append([(a * u + b * v + x0) / w, (d * u + e * v + y0) / w])
    return out
```

```typescript
function homography(corner: number[][], n: number): number[][] {
  // 単位の正方形 (0,0)(1,0)(1,1)(0,1) を、4 すみへ移す式を求める
  const [x0, y0] = corner[0];
  const [x1, y1] = corner[1];
  const [x2, y2] = corner[2];
  const [x3, y3] = corner[3];
  const ax = x1 - x2;
  const ay = y1 - y2;
  const bx = x3 - x2;
  const by = y3 - y2;
  const cx = x0 - x1 + x2 - x3;
  const cy = y0 - y1 + y2 - y3;
  const det = ax * by - bx * ay;
  const g = (cx * by - bx * cy) / det;
  const h = (ax * cy - cx * ay) / det;
  const a = x1 - x0 + g * x1;
  const b = x3 - x0 + h * x3;
  const d = y1 - y0 + g * y1;
  const e = y3 - y0 + h * y3;
  const out: number[][] = [];
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const v = j / (n - 1);
      const w = g * u + h * v + 1;
      out.push([(a * u + b * v + x0) / w, (d * u + e * v + y0) / w]);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<double>> homography(const std::vector<std::vector<int>>& corner, int n) {
    // 単位の正方形 (0,0)(1,0)(1,1)(0,1) を、4 すみへ移す式を求める
    std::vector<int> item = corner[0];
    int x0 = item[0], y0_ = item[1];
    std::vector<int> item2 = corner[1];
    int x1 = item2[0], y1_ = item2[1];
    std::vector<int> item3 = corner[2];
    int x2 = item3[0], y2 = item3[1];
    std::vector<int> item4 = corner[3];
    int x3 = item4[0], y3 = item4[1];
    int ax = x1 - x2;
    int ay = y1_ - y2;
    int bx = x3 - x2;
    int by = y3 - y2;
    int cx = x0 - x1 + x2 - x3;
    int cy = y0_ - y1_ + y2 - y3;
    int det = ax * by - bx * ay;
    double g = (double)(cx * by - bx * cy) / det;
    double h = (double)(ax * cy - cx * ay) / det;
    double a = x1 - x0 + g * x1;
    double b = x3 - x0 + h * x3;
    double d = y1_ - y0_ + g * y1_;
    double e = y3 - y0_ + h * y3;
    std::vector<std::vector<double>> out;
    for (int j = 0; j < n; j++) {
        for (int i = 0; i < n; i++) {
            double u = (double)i / (n - 1);
            double v = (double)j / (n - 1);
            double w = g * u + h * v + 1;
            out.push_back(std::vector<double>{(a * u + b * v + x0) / w, (d * u + e * v + y0_) / w});
        }
    }
    return out;
}
```

```rust
fn homography(corner: &[Vec<i32>], n: i32) -> Vec<Vec<f64>> {
    // 単位の正方形 (0,0)(1,0)(1,1)(0,1) を、4 すみへ移す式を求める
    let (x0, y0) = (corner[0][0], corner[0][1]);
    let (x1, y1) = (corner[1][0], corner[1][1]);
    let (x2, y2) = (corner[2][0], corner[2][1]);
    let (x3, y3) = (corner[3][0], corner[3][1]);
    let ax = x1 - x2;
    let ay = y1 - y2;
    let bx = x3 - x2;
    let by = y3 - y2;
    let cx = x0 - x1 + x2 - x3;
    let cy = y0 - y1 + y2 - y3;
    let det = ax * by - bx * ay;
    let g = (cx * by - bx * cy) as f64 / det as f64;
    let h = (ax * cy - cx * ay) as f64 / det as f64;
    let a = (x1 - x0) as f64 + g * x1 as f64;
    let b = (x3 - x0) as f64 + h * x3 as f64;
    let d = (y1 - y0) as f64 + g * y1 as f64;
    let e = (y3 - y0) as f64 + h * y3 as f64;
    let mut out: Vec<Vec<f64>> = vec![];
    for j in 0..n {
        for i in 0..n {
            let u = i as f64 / (n - 1) as f64;
            let v = j as f64 / (n - 1) as f64;
            let w = g * u + h * v + 1.0;
            out.push(vec![(a * u + b * v + x0 as f64) / w, (d * u + e * v + y0 as f64) / w]);
        }
    }
    out
}
```

```csharp
static List<List<double>> Homography(List<List<int>> corner, int n)
{
    // 単位の正方形 (0,0)(1,0)(1,1)(0,1) を、4 すみへ移す式を求める
    var item = corner[0];
    int x0 = item[0], y0 = item[1];
    var item2 = corner[1];
    int x1 = item2[0], y1 = item2[1];
    var item3 = corner[2];
    int x2 = item3[0], y2 = item3[1];
    var item4 = corner[3];
    int x3 = item4[0], y3 = item4[1];
    int ax = x1 - x2;
    int ay = y1 - y2;
    int bx = x3 - x2;
    int by = y3 - y2;
    int cx = x0 - x1 + x2 - x3;
    int cy = y0 - y1 + y2 - y3;
    int det = ax * by - bx * ay;
    double g = (double)(cx * by - bx * cy) / det;
    double h = (double)(ax * cy - cx * ay) / det;
    double a = x1 - x0 + g * x1;
    double b = x3 - x0 + h * x3;
    double d = y1 - y0 + g * y1;
    double e = y3 - y0 + h * y3;
    var @out = new List<List<double>>();
    for (int j = 0; j < n; j++)
    {
        for (int i = 0; i < n; i++)
        {
            double u = (double)i / (n - 1);
            double v = (double)j / (n - 1);
            double w = g * u + h * v + 1;
            @out.Add(new List<double> { (a * u + b * v + x0) / w, (d * u + e * v + y0) / w });
        }
    }
    return @out;
}
```

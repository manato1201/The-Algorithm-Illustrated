---
name: ループ細分割
category: CG・3Dレンダリング
subcategory: ジオメトリ処理
complexity: "1 回で面が 4 倍"
summary: 三角形の辺ごとに新しい点を作り、元の点は近所の平均へ少し寄せて、なめらかな面に近づける。
---

## 概要

四角形の面の細分割は 1978 年に作られたが、三角形だけでできた形には合わなかった。1987 年、ループは修士論文で、三角形をそのまま 4 つに分ける決まりを示した。周りの点の数に合わせた重みを使うと、くり返した先が、折れ目のないなめらかな面になる。

## 仕組み

1. 辺ごとに点を作る。辺の両端に 3/8、向かいの 2 点に 1/8 の重み
2. 元の点は、(1 − nβ) × 自分 + β × となりの合計 へ動かす
3. 三角形を 4 つに分ける
4. くり返す

## 特性・トレードオフ

- **端の辺**: 中点をそのまま使う。端の点は両どなりと 1/8・3/4・1/8 で混ぜる

## 実装例

`loopSubdivide([[4,3.4],[8,3.4],[6,7],[2,7],[0,3.4],[2,0],[6,0]])` の結果は `[[4,3.425],[6,3.425],[5,5.2],[3,5.2],[2,3.425],[3,1.7],[5,1.7],[7,5.2],[4,7],[1,5.2],[1,1.7],[4,0],[7,1.7]]`(図と同じ入力)。

```python
def loop_subdivide(p: list[list[float]]) -> list[list[float]]:
    # 0 番を囲む 6 枚の三角形
    n = 6
    out: list[list[float]] = []
    edge: list[list[float]] = []
    for i in range(n):
        a = p[0]
        b = p[1 + i]
        l = p[1 + (i + 1) % n]
        r = p[1 + (i + n - 1) % n]
        x = (3 * (a[0] + b[0]) + l[0] + r[0]) / 8
        y = (3 * (a[1] + b[1]) + l[1] + r[1]) / 8
        edge.append([x, y])
    for i in range(n):
        a = p[1 + i]
        b = p[1 + (i + 1) % n]
        edge.append([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])
    beta = 1 / 16
    sx = 0.0
    sy = 0.0
    for i in range(1, n + 1):
        sx += p[i][0]
        sy += p[i][1]
    out.append([(1 - n * beta) * p[0][0] + beta * sx, (1 - n * beta) * p[0][1] + beta * sy])
    for e in edge:
        out.append(e)
    return out
```

```typescript
function loopSubdivide(p: number[][]): number[][] {
  // 0 番を囲む 6 枚の三角形
  const n = 6;
  const out: number[][] = [];
  const edge: number[][] = [];
  for (let i = 0; i < n; i++) {
    const a = p[0];
    const b = p[1 + i];
    const l = p[1 + (i + 1) % n];
    const r = p[1 + (i + n - 1) % n];
    const x = (3 * (a[0] + b[0]) + l[0] + r[0]) / 8;
    const y = (3 * (a[1] + b[1]) + l[1] + r[1]) / 8;
    edge.push([x, y]);
  }
  for (let i = 0; i < n; i++) {
    const a = p[1 + i];
    const b = p[1 + (i + 1) % n];
    edge.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
  }
  const beta = 1 / 16;
  let sx = 0.0;
  let sy = 0.0;
  for (let i = 1; i <= n; i++) {
    sx += p[i][0];
    sy += p[i][1];
  }
  out.push([(1 - n * beta) * p[0][0] + beta * sx, (1 - n * beta) * p[0][1] + beta * sy]);
  for (const e of edge) {
    out.push(e);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<double>> loopSubdivide(const std::vector<std::vector<double>>& p) {
    // 0 番を囲む 6 枚の三角形
    int n = 6;
    std::vector<std::vector<double>> out;
    std::vector<std::vector<double>> edge;
    for (int i = 0; i < n; i++) {
        std::vector<double> a = p[0];
        std::vector<double> b = p[1 + i];
        std::vector<double> l = p[1 + (i + 1) % n];
        std::vector<double> r = p[1 + (i + n - 1) % n];
        double x = (3 * (a[0] + b[0]) + l[0] + r[0]) / 8;
        double y = (3 * (a[1] + b[1]) + l[1] + r[1]) / 8;
        edge.push_back(std::vector<double>{x, y});
    }
    for (int i = 0; i < n; i++) {
        std::vector<double> a = p[1 + i];
        std::vector<double> b = p[1 + (i + 1) % n];
        edge.push_back(std::vector<double>{(a[0] + b[0]) / 2, (a[1] + b[1]) / 2});
    }
    double beta = 1 / 16.0;
    double sx = 0.0;
    double sy = 0.0;
    for (int i = 1; i <= n; i++) {
        sx += p[i][0];
        sy += p[i][1];
    }
    out.push_back(std::vector<double>{(1 - n * beta) * p[0][0] + beta * sx, (1 - n * beta) * p[0][1] + beta * sy});
    for (const std::vector<double>& e : edge) {
        out.push_back(e);
    }
    return out;
}
```

```rust
fn loop_subdivide(p: &[Vec<f64>]) -> Vec<Vec<f64>> {
    // 0 番を囲む 6 枚の三角形
    let n = 6;
    let mut out: Vec<Vec<f64>> = vec![];
    let mut edge: Vec<Vec<f64>> = vec![];
    for i in 0..n {
        let a = p[0].clone();
        let b = p[(1 + i) as usize].clone();
        let l = p[(1 + (i + 1) % n) as usize].clone();
        let r = p[(1 + (i + n - 1) % n) as usize].clone();
        let x = (3.0 * (a[0] + b[0]) + l[0] + r[0]) / 8.0;
        let y = (3.0 * (a[1] + b[1]) + l[1] + r[1]) / 8.0;
        edge.push(vec![x, y]);
    }
    for i in 0..n {
        let a = p[(1 + i) as usize].clone();
        let b = p[(1 + (i + 1) % n) as usize].clone();
        edge.push(vec![(a[0] + b[0]) / 2.0, (a[1] + b[1]) / 2.0]);
    }
    let beta = 1.0 / 16.0;
    let mut sx: f64 = 0.0;
    let mut sy: f64 = 0.0;
    for i in 1..=n {
        sx += p[i as usize][0];
        sy += p[i as usize][1];
    }
    out.push(vec![(1.0 - n as f64 * beta) * p[0][0] + beta * sx, (1.0 - n as f64 * beta) * p[0][1] + beta * sy]);
    for e in &edge {
        out.push(e.clone());
    }
    out
}
```

```csharp
static List<List<double>> LoopSubdivide(List<List<double>> p)
{
    // 0 番を囲む 6 枚の三角形
    int n = 6;
    var @out = new List<List<double>>();
    var edge = new List<List<double>>();
    for (int i = 0; i < n; i++)
    {
        List<double> a = p[0];
        List<double> b = p[1 + i];
        List<double> l = p[1 + (i + 1) % n];
        List<double> r = p[1 + (i + n - 1) % n];
        double x = (3 * (a[0] + b[0]) + l[0] + r[0]) / 8;
        double y = (3 * (a[1] + b[1]) + l[1] + r[1]) / 8;
        edge.Add(new List<double> { x, y });
    }
    for (int i = 0; i < n; i++)
    {
        List<double> a = p[1 + i];
        List<double> b = p[1 + (i + 1) % n];
        edge.Add(new List<double> { (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 });
    }
    double beta = 1 / 16.0;
    double sx = 0.0;
    double sy = 0.0;
    for (int i = 1; i <= n; i++)
    {
        sx += p[i][0];
        sy += p[i][1];
    }
    @out.Add(new List<double> { (1 - n * beta) * p[0][0] + beta * sx, (1 - n * beta) * p[0][1] + beta * sy });
    foreach (List<double> e in edge)
    {
        @out.Add(e);
    }
    return @out;
}
```

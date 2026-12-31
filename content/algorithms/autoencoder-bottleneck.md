---
name: オートエンコーダ
category: 機械学習
subcategory: 最適化基礎
complexity: "1 回が O(部品のつながりの数)"
summary: 細い通り道を通してから元に戻す練習をさせ、答えを教えなくても、データの大事な形だけを学ばせる。
---

## 概要

写真を全部の画素で覚える必要はない。本当の違いは、もっと少ない数で表せるはずだ。1980 年代から、入力と同じものを出させ、途中をわざと細くするネットワークが考えられてきた。2006 年、ヒントンらが深くして見せた成果は、深層学習の再出発のきっかけの 1 つになった。

## 仕組み

1. 入力を、少ない数(ここでは 1 つ)に縮める
2. その数だけから、元の入力を作り直す
3. 作り直しのずれを、縮める側と戻す側の両方に伝えて直す

## 特性・トレードオフ

- **まっすぐな計算だけなら**: 主成分分析と同じ向きにたどり着く
- **応用**: 雑音取り、おかしなデータを見つける(戻せない物は変)

## 実装例

`autoencoder(14,60,0.02,5)` の結果は `0.0496`(図と同じ入力)。

```python
def autoencoder(n: int, rounds: int, rate: float, seed: int) -> float:
    x: list[list[float]] = []
    s = seed
    for i in range(n):
        t = (i / (n - 1) * 2 - 1) * 2.4
        s = s * 16807 % 2147483647
        x.append([t * 0.8 + (s / 2147483647 - 0.5) * 0.5, t * 0.6 - (s / 2147483647 - 0.5) * 0.6])
    # 縮める側 e と、戻す側 d
    e = [0.2, -0.3]
    d = [-0.2, 0.4]
    loss = 0.0
    for t in range(rounds + 1):
        ge = [0.0, 0.0]
        gd = [0.0, 0.0]
        loss = 0
        for p in x:
            z = e[0] * p[0] + e[1] * p[1]
            a = d[0] * z - p[0]
            b = d[1] * z - p[1]
            loss += (a * a + b * b) / n
            gd[0] += a * z
            gd[1] += b * z
            ge[0] += (a * d[0] + b * d[1]) * p[0]
            ge[1] += (a * d[0] + b * d[1]) * p[1]
        for k in range(2):
            e[k] -= rate * ge[k]
            d[k] -= rate * gd[k]
    return loss
```

```typescript
function autoencoder(n: number, rounds: number, rate: number, seed: number): number {
  const x: number[][] = [];
  let s = seed;
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1) * 2 - 1) * 2.4;
    s = (s * 16807) % 2147483647;
    x.push([t * 0.8 + (s / 2147483647 - 0.5) * 0.5, t * 0.6 - (s / 2147483647 - 0.5) * 0.6]);
  }
  // 縮める側 e と、戻す側 d
  const e = [0.2, -0.3];
  const d = [-0.2, 0.4];
  let loss = 0.0;
  for (let t = 0; t <= rounds; t++) {
    const ge = [0.0, 0.0];
    const gd = [0.0, 0.0];
    loss = 0;
    for (const p of x) {
      const z = e[0] * p[0] + e[1] * p[1];
      const a = d[0] * z - p[0];
      const b = d[1] * z - p[1];
      loss += (a * a + b * b) / n;
      gd[0] += a * z;
      gd[1] += b * z;
      ge[0] += (a * d[0] + b * d[1]) * p[0];
      ge[1] += (a * d[0] + b * d[1]) * p[1];
    }
    for (let k = 0; k < 2; k++) {
      e[k] -= rate * ge[k];
      d[k] -= rate * gd[k];
    }
  }
  return loss;
}
```

```cpp
#include <vector>

double autoencoder(long long n, long long rounds, double rate, long long seed) {
    std::vector<std::vector<double>> x;
    long long s = seed;
    for (long long i = 0; i < n; i++) {
        double t = ((double)i / (n - 1) * 2 - 1) * 2.4;
        s = s * 16807 % 2147483647;
        x.push_back(std::vector<double>{t * 0.8 + (s / 2147483647.0 - 0.5) * 0.5, t * 0.6 - (s / 2147483647.0 - 0.5) * 0.6});
    }
    // 縮める側 e と、戻す側 d
    std::vector<double> e = {0.2, -0.3};
    std::vector<double> d = {-0.2, 0.4};
    double loss = 0.0;
    for (long long t = 0; t <= rounds; t++) {
        std::vector<double> ge = {0.0, 0.0};
        std::vector<double> gd = {0.0, 0.0};
        loss = 0.0;
        for (const std::vector<double>& p : x) {
            double z = e[0] * p[0] + e[1] * p[1];
            double a = d[0] * z - p[0];
            double b = d[1] * z - p[1];
            loss += (a * a + b * b) / n;
            gd[0] += a * z;
            gd[1] += b * z;
            ge[0] += (a * d[0] + b * d[1]) * p[0];
            ge[1] += (a * d[0] + b * d[1]) * p[1];
        }
        for (long long k = 0; k < 2; k++) {
            e[k] -= rate * ge[k];
            d[k] -= rate * gd[k];
        }
    }
    return loss;
}
```

```rust
fn autoencoder(n: i64, rounds: i64, rate: f64, seed: i64) -> f64 {
    let mut x: Vec<Vec<f64>> = vec![];
    let mut s = seed;
    for i in 0..n {
        let mut t = (i as f64 / (n - 1) as f64 * 2.0 - 1.0) * 2.4;
        s = s * 16807 % 2147483647;
        x.push(vec![t * 0.8 + (s as f64 / 2147483647.0 - 0.5) * 0.5, t * 0.6 - (s as f64 / 2147483647.0 - 0.5) * 0.6]);
    }
    // 縮める側 e と、戻す側 d
    let mut e = vec![0.2, -0.3];
    let mut d = vec![-0.2, 0.4];
    let mut loss: f64 = 0.0;
    for t in 0..=rounds {
        let mut ge = vec![0.0, 0.0];
        let mut gd = vec![0.0, 0.0];
        loss = 0.0;
        for p in &x {
            let z = e[0] * p[0] + e[1] * p[1];
            let a = d[0] * z - p[0];
            let b = d[1] * z - p[1];
            loss += (a * a + b * b) / n as f64;
            gd[0] += a * z;
            gd[1] += b * z;
            ge[0] += (a * d[0] + b * d[1]) * p[0];
            ge[1] += (a * d[0] + b * d[1]) * p[1];
        }
        for k in 0..2 {
            e[k as usize] -= rate * ge[k as usize];
            d[k as usize] -= rate * gd[k as usize];
        }
    }
    loss
}
```

```csharp
static double Autoencoder(long n, long rounds, double rate, long seed)
{
    var x = new List<List<double>>();
    long s = seed;
    for (long i = 0; i < n; i++)
    {
        double t = ((double)i / (n - 1) * 2 - 1) * 2.4;
        s = s * 16807 % 2147483647;
        x.Add(new List<double> { t * 0.8 + (s / 2147483647.0 - 0.5) * 0.5, t * 0.6 - (s / 2147483647.0 - 0.5) * 0.6 });
    }
    // 縮める側 e と、戻す側 d
    var e = new List<double> { 0.2, -0.3 };
    var d = new List<double> { -0.2, 0.4 };
    double loss = 0.0;
    for (long t = 0; t <= rounds; t++)
    {
        var ge = new List<double> { 0.0, 0.0 };
        var gd = new List<double> { 0.0, 0.0 };
        loss = 0.0;
        foreach (List<double> p in x)
        {
            double z = e[0] * p[0] + e[1] * p[1];
            double a = d[0] * z - p[0];
            double b = d[1] * z - p[1];
            loss += (a * a + b * b) / n;
            gd[0] += a * z;
            gd[1] += b * z;
            ge[0] += (a * d[0] + b * d[1]) * p[0];
            ge[1] += (a * d[0] + b * d[1]) * p[1];
        }
        for (long k = 0; k < 2; k++)
        {
            e[(int)k] -= rate * ge[(int)k];
            d[(int)k] -= rate * gd[(int)k];
        }
    }
    return loss;
}
```

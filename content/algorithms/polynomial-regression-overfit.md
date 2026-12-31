---
name: 多項式回帰と過学習
category: 機械学習
subcategory: 教師あり学習
complexity: O(n d² + d³)
summary: 曲線の次数を上げていき、覚えすぎると新しいデータに弱くなることを見る。
---

## 概要

直線では合わないデータに、2 次、3 次と複雑な曲線を当てると、手元のデータとのずれはどんどん減る。ところが複雑すぎると、たまたまのゆらぎまで覚えてしまい、新しいデータでは外れる。機械学習でいちばん大切な落とし穴。

## 仕組み

1. x, x², x³… を新しい変数とみて、最小二乗法で係数を求める
2. 学習に使ったデータと、取っておいたデータの両方でずれを測る
3. 取っておいたデータのずれが増え始めたら、覚えすぎ

## 特性・トレードオフ

- **計算量**: 次数 d の連立方程式を解く
- **対策**: 次数を下げる、データを増やす、正則化する

## 実装例

`overfit([0,1,2,3,4,5,6],[1,3,2,5,4,7,5],[0.5,2.5,4.5,5.5],[1.7,3.5,5.4,5.9],5)` の結果は `[[1.0816,0.0443],[0.9728,0.0571],[0.8776,0.0272],[0.6401,0.227],[0.6333,0.2115]]`(図と同じ入力)。

```python
def fit(x: list[int], y: list[int], d: int) -> list[float]:
    m = [[0.0] * (d + 2) for _ in range(d + 1)]
    for i in range(len(x)):
        p = [1.0]
        for k in range(d):
            p.append(p[k] * x[i])
        for r in range(d + 1):
            for c in range(d + 1):
                m[r][c] += p[r] * p[c]
            m[r][d + 1] += p[r] * y[i]
    for k in range(d + 1):
        for r in range(d + 1):
            if r == k:
                continue
            t = m[r][k] / m[k][k]
            for c in range(k, d + 1 + 1):
                m[r][c] -= t * m[k][c]
    w: list[float] = []
    for k in range(d + 1):
        w.append(m[k][d + 1] / m[k][k])
    return w


def value_at(w: list[float], x: float) -> float:
    v = 0.0
    for k in range(len(w) - 1, -1, -1):
        v = v * x + w[k]
    return v


def overfit(x: list[int], y: list[int], tx: list[float], ty: list[float], top: int) -> list[list[float]]:
    out: list[list[float]] = []
    for d in range(1, top + 1):
        w = fit(x, y, d)
        train = 0.0
        test = 0.0
        for i in range(len(x)):
            train += (value_at(w, x[i]) - y[i]) * (value_at(w, x[i]) - y[i]) / len(x)
        for i in range(len(tx)):
            test += (value_at(w, tx[i]) - ty[i]) * (value_at(w, tx[i]) - ty[i]) / len(tx)
        out.append([train, test])
    return out
```

```typescript
function fit(x: number[], y: number[], d: number): number[] {
  const m: number[][] = Array.from({ length: d + 1 }, () => Array<number>(d + 2).fill(0.0));
  for (let i = 0; i < x.length; i++) {
    const p: number[] = [1.0];
    for (let k = 0; k < d; k++) {
      p.push(p[k] * x[i]);
    }
    for (let r = 0; r <= d; r++) {
      for (let c = 0; c <= d; c++) {
        m[r][c] += p[r] * p[c];
      }
      m[r][d + 1] += p[r] * y[i];
    }
  }
  for (let k = 0; k <= d; k++) {
    for (let r = 0; r <= d; r++) {
      if (r === k) {
        continue;
      }
      const t = m[r][k] / m[k][k];
      for (let c = k; c <= d + 1; c++) {
        m[r][c] -= t * m[k][c];
      }
    }
  }
  const w: number[] = [];
  for (let k = 0; k <= d; k++) {
    w.push(m[k][d + 1] / m[k][k]);
  }
  return w;
}

function valueAt(w: number[], x: number): number {
  let v = 0.0;
  for (let k = w.length - 1; k >= 0; k--) {
    v = v * x + w[k];
  }
  return v;
}

function overfit(x: number[], y: number[], tx: number[], ty: number[], top: number): number[][] {
  const out: number[][] = [];
  for (let d = 1; d <= top; d++) {
    const w = fit(x, y, d);
    let train = 0.0;
    let test = 0.0;
    for (let i = 0; i < x.length; i++) {
      train += (valueAt(w, x[i]) - y[i]) * (valueAt(w, x[i]) - y[i]) / x.length;
    }
    for (let i = 0; i < tx.length; i++) {
      test += (valueAt(w, tx[i]) - ty[i]) * (valueAt(w, tx[i]) - ty[i]) / tx.length;
    }
    out.push([train, test]);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> fit(const std::vector<int>& x, const std::vector<int>& y, int d) {
    std::vector<std::vector<double>> m(d + 1, std::vector<double>(d + 2, 0.0));
    for (int i = 0; i < (int)x.size(); i++) {
        std::vector<double> p = {1.0};
        for (int k = 0; k < d; k++) {
            p.push_back(p[k] * x[i]);
        }
        for (int r = 0; r <= d; r++) {
            for (int c = 0; c <= d; c++) {
                m[r][c] += p[r] * p[c];
            }
            m[r][d + 1] += p[r] * y[i];
        }
    }
    for (int k = 0; k <= d; k++) {
        for (int r = 0; r <= d; r++) {
            if (r == k) {
                continue;
            }
            double t = m[r][k] / m[k][k];
            for (int c = k; c <= d + 1; c++) {
                m[r][c] -= t * m[k][c];
            }
        }
    }
    std::vector<double> w;
    for (int k = 0; k <= d; k++) {
        w.push_back(m[k][d + 1] / m[k][k]);
    }
    return w;
}

double valueAt(const std::vector<double>& w, double x) {
    double v = 0.0;
    for (int k = (int)w.size() - 1; k >= 0; k--) {
        v = v * x + w[k];
    }
    return v;
}

std::vector<std::vector<double>> overfit(const std::vector<int>& x, const std::vector<int>& y, const std::vector<double>& tx, const std::vector<double>& ty, int top) {
    std::vector<std::vector<double>> out;
    for (int d = 1; d <= top; d++) {
        std::vector<double> w = fit(x, y, d);
        double train = 0.0;
        double test = 0.0;
        for (int i = 0; i < (int)x.size(); i++) {
            train += (valueAt(w, x[i]) - y[i]) * (valueAt(w, x[i]) - y[i]) / (int)x.size();
        }
        for (int i = 0; i < (int)tx.size(); i++) {
            test += (valueAt(w, tx[i]) - ty[i]) * (valueAt(w, tx[i]) - ty[i]) / (int)tx.size();
        }
        out.push_back(std::vector<double>{train, test});
    }
    return out;
}
```

```rust
fn fit(x: &[i32], y: &[i32], d: i32) -> Vec<f64> {
    let mut m = vec![vec![0.0_f64; (d + 2) as usize]; (d + 1) as usize];
    for i in 0..x.len() as i32 {
        let mut p = vec![1.0];
        for k in 0..d {
            p.push(p[k as usize] * x[i as usize] as f64);
        }
        for r in 0..=d {
            for c in 0..=d {
                m[r as usize][c as usize] += p[r as usize] * p[c as usize];
            }
            m[r as usize][(d + 1) as usize] += p[r as usize] * y[i as usize] as f64;
        }
    }
    for k in 0..=d {
        for r in 0..=d {
            if r == k {
                continue;
            }
            let t = m[r as usize][k as usize] / m[k as usize][k as usize];
            for c in k..=d + 1 {
                m[r as usize][c as usize] -= t * m[k as usize][c as usize];
            }
        }
    }
    let mut w: Vec<f64> = vec![];
    for k in 0..=d {
        w.push(m[k as usize][(d + 1) as usize] / m[k as usize][k as usize]);
    }
    w
}

fn value_at(w: &[f64], x: f64) -> f64 {
    let mut v: f64 = 0.0;
    for k in (0..=w.len() as i32 - 1).rev() {
        v = v * x + w[k as usize];
    }
    v
}

fn overfit(x: &[i32], y: &[i32], tx: &[f64], ty: &[f64], top: i32) -> Vec<Vec<f64>> {
    let mut out: Vec<Vec<f64>> = vec![];
    for d in 1..=top {
        let w = fit(x, y, d);
        let mut train: f64 = 0.0;
        let mut test: f64 = 0.0;
        for i in 0..x.len() as i32 {
            train += (value_at(&w, x[i as usize] as f64) - y[i as usize] as f64) * (value_at(&w, x[i as usize] as f64) - y[i as usize] as f64) / (x.len() as i32) as f64;
        }
        for i in 0..tx.len() as i32 {
            test += (value_at(&w, tx[i as usize]) - ty[i as usize]) * (value_at(&w, tx[i as usize]) - ty[i as usize]) / (tx.len() as i32) as f64;
        }
        out.push(vec![train, test]);
    }
    out
}
```

```csharp
static List<double> Fit(List<int> x, List<int> y, int d)
{
    List<List<double>> m = Enumerable.Range(0, d + 1).Select(_ => Enumerable.Repeat(0.0, d + 2).ToList()).ToList();
    for (int i = 0; i < x.Count; i++)
    {
        var p = new List<double> { 1.0 };
        for (int k = 0; k < d; k++)
        {
            p.Add(p[k] * x[i]);
        }
        for (int r = 0; r <= d; r++)
        {
            for (int c = 0; c <= d; c++)
            {
                m[r][c] += p[r] * p[c];
            }
            m[r][d + 1] += p[r] * y[i];
        }
    }
    for (int k = 0; k <= d; k++)
    {
        for (int r = 0; r <= d; r++)
        {
            if (r == k)
            {
                continue;
            }
            double t = m[r][k] / m[k][k];
            for (int c = k; c <= d + 1; c++)
            {
                m[r][c] -= t * m[k][c];
            }
        }
    }
    var w = new List<double>();
    for (int k = 0; k <= d; k++)
    {
        w.Add(m[k][d + 1] / m[k][k]);
    }
    return w;
}

static double ValueAt(List<double> w, double x)
{
    double v = 0.0;
    for (int k = w.Count - 1; k >= 0; k--)
    {
        v = v * x + w[k];
    }
    return v;
}

static List<List<double>> Overfit(List<int> x, List<int> y, List<double> tx, List<double> ty, int top)
{
    var @out = new List<List<double>>();
    for (int d = 1; d <= top; d++)
    {
        List<double> w = Fit(x, y, d);
        double train = 0.0;
        double test = 0.0;
        for (int i = 0; i < x.Count; i++)
        {
            train += (ValueAt(w, x[i]) - y[i]) * (ValueAt(w, x[i]) - y[i]) / x.Count;
        }
        for (int i = 0; i < tx.Count; i++)
        {
            test += (ValueAt(w, tx[i]) - ty[i]) * (ValueAt(w, tx[i]) - ty[i]) / tx.Count;
        }
        @out.Add(new List<double> { train, test });
    }
    return @out;
}
```

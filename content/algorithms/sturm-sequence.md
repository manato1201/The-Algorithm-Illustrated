---
name: スツルムの定理
category: 数値計算
subcategory: 求根アルゴリズム
complexity: O(n²)
summary: 根を求めずに、「この範囲に実数の根がいくつあるか」を正確に数える。
---

## 概要

ニュートン法は根を見つけてくれるが、見落としがないかは教えてくれない。1829 年にスツルムが、多項式から割り算で作った列の「符号の変わる回数」が、範囲の両端でどれだけ減るかを見れば、間にある根の数と一致することを示した。

## 仕組み

1. 多項式と、その微分から始める
2. 割った余りに −1 を掛けたものを、次々に列に加える
3. 範囲の左端と右端で符号の変わる回数を数え、引く

## 特性・トレードオフ

- **計算量**: 割り算が n 回
- **使いどころ**: 根を 1 つずつの区間に分ける。固有値の数え上げ

## 実装例

`sturm([1,0,-7,6],-4,4)` の結果は `3`(図と同じ入力)。

```python
def evaluate(p: list[float], x: float) -> float:
    v = 0.0
    for c in p:
        v = v * x + c
    return v


def changes(list_: list[list[float]], x: float) -> int:
    last = 0.0
    count = 0
    for p in list_:
        v = evaluate(p, x)
        if v * last < 0:
            count += 1
        if v != 0:
            last = v
    return count


def sturm(coef: list[int], lo: int, hi: int) -> int:
    n = len(coef)
    list_ = [[], []]
    for i in range(n):
        list_[0].append(coef[i] + 0.0)
    for i in range(n - 1):
        list_[1].append(coef[i] * (n - 1 - i) + 0.0)
    while len(list_[len(list_) - 1]) > 1:
        b = list_[len(list_) - 1]
        r = list_[len(list_) - 2][:]
        while len(r) >= len(b):
            t = r[0] / b[0]
            next_: list[float] = []
            for i in range(1, len(r)):
                next_.append(r[i] - t * b[i] if i < len(b) else r[i])
            r = next_
        neg: list[float] = []
        for v in r:
            neg.append(-v)
        list_.append(neg)
    a = changes(list_, lo)
    b = changes(list_, hi)
    return a - b
```

```typescript
function evaluate(p: number[], x: number): number {
  let v = 0.0;
  for (const c of p) {
    v = v * x + c;
  }
  return v;
}

function changes(list: number[][], x: number): number {
  let last = 0.0;
  let count = 0;
  for (const p of list) {
    const v = evaluate(p, x);
    if (v * last < 0) {
      count++;
    }
    if (v !== 0) {
      last = v;
    }
  }
  return count;
}

function sturm(coef: number[], lo: number, hi: number): number {
  const n = coef.length;
  const list: number[][] = [[], []];
  for (let i = 0; i < n; i++) {
    list[0].push(coef[i] + 0.0);
  }
  for (let i = 0; i < n - 1; i++) {
    list[1].push(coef[i] * (n - 1 - i) + 0.0);
  }
  while (list[list.length - 1].length > 1) {
    const b = list[list.length - 1];
    let r = [...list[list.length - 2]];
    while (r.length >= b.length) {
      const t = r[0] / b[0];
      const next: number[] = [];
      for (let i = 1; i < r.length; i++) {
        next.push(i < b.length ? r[i] - t * b[i] : r[i]);
      }
      r = next;
    }
    const neg: number[] = [];
    for (const v of r) {
      neg.push(-v);
    }
    list.push(neg);
  }
  const a = changes(list, lo);
  const b = changes(list, hi);
  return a - b;
}
```

```cpp
#include <vector>

double evaluate(const std::vector<double>& p, double x) {
    double v = 0.0;
    for (double c : p) {
        v = v * x + c;
    }
    return v;
}

int changes(const std::vector<std::vector<double>>& list, double x) {
    double last = 0.0;
    int count = 0;
    for (const std::vector<double>& p : list) {
        double v = evaluate(p, x);
        if (v * last < 0) {
            count++;
        }
        if (v != 0) {
            last = v;
        }
    }
    return count;
}

int sturm(const std::vector<int>& coef, int lo, int hi) {
    int n = (int)coef.size();
    std::vector<std::vector<double>> list = {std::vector<double>{}, std::vector<double>{}};
    for (int i = 0; i < n; i++) {
        list[0].push_back(coef[i] + 0.0);
    }
    for (int i = 0; i < n - 1; i++) {
        list[1].push_back(coef[i] * (n - 1 - i) + 0.0);
    }
    while ((int)list[(int)list.size() - 1].size() > 1) {
        std::vector<double> b = list[(int)list.size() - 1];
        std::vector<double> r = list[(int)list.size() - 2];
        while ((int)r.size() >= (int)b.size()) {
            double t = r[0] / b[0];
            std::vector<double> next;
            for (int i = 1; i < (int)r.size(); i++) {
                next.push_back(i < (int)b.size() ? r[i] - t * b[i] : r[i]);
            }
            r = next;
        }
        std::vector<double> neg;
        for (double v : r) {
            neg.push_back(-v);
        }
        list.push_back(neg);
    }
    int a = changes(list, lo);
    int b = changes(list, hi);
    return a - b;
}
```

```rust
fn evaluate(p: &[f64], x: f64) -> f64 {
    let mut v: f64 = 0.0;
    for &c in p {
        v = v * x + c;
    }
    v
}

fn changes(list: &[Vec<f64>], x: f64) -> i32 {
    let mut last: f64 = 0.0;
    let mut count: i32 = 0;
    for p in list {
        let v = evaluate(p, x);
        if v * last < 0.0 {
            count += 1;
        }
        if v != 0.0 {
            last = v;
        }
    }
    count
}

fn sturm(coef: &[i32], lo: i32, hi: i32) -> i32 {
    let n = coef.len() as i32;
    let mut list: Vec<Vec<f64>> = vec![vec![], vec![]];
    for i in 0..n {
        list[0].push(coef[i as usize] as f64 + 0.0);
    }
    for i in 0..n - 1 {
        list[1].push((coef[i as usize] * (n - 1 - i)) as f64 + 0.0);
    }
    while list[(list.len() as i32 - 1) as usize].len() as i32 > 1 {
        let b = list[(list.len() as i32 - 1) as usize].clone();
        let mut r = list[(list.len() as i32 - 2) as usize].clone();
        while r.len() as i32 >= b.len() as i32 {
            let t = r[0] / b[0];
            let mut next: Vec<f64> = vec![];
            for i in 1..r.len() as i32 {
                next.push(if i < b.len() as i32 { r[i as usize] - t * b[i as usize] } else { r[i as usize] });
            }
            r = next.clone();
        }
        let mut neg: Vec<f64> = vec![];
        for &v in &r {
            neg.push(-v);
        }
        list.push(neg.clone());
    }
    let a = changes(&list, lo as f64);
    let b = changes(&list, hi as f64);
    a - b
}
```

```csharp
static double Evaluate(List<double> p, double x)
{
    double v = 0.0;
    foreach (double c in p)
    {
        v = v * x + c;
    }
    return v;
}

static int Changes(List<List<double>> list, double x)
{
    double last = 0.0;
    int count = 0;
    foreach (List<double> p in list)
    {
        double v = Evaluate(p, x);
        if (v * last < 0)
        {
            count++;
        }
        if (v != 0)
        {
            last = v;
        }
    }
    return count;
}

static int Sturm(List<int> coef, int lo, int hi)
{
    int n = coef.Count;
    var list = new List<List<double>> { new List<double>(), new List<double>() };
    for (int i = 0; i < n; i++)
    {
        list[0].Add(coef[i] + 0.0);
    }
    for (int i = 0; i < n - 1; i++)
    {
        list[1].Add(coef[i] * (n - 1 - i) + 0.0);
    }
    while (list[list.Count - 1].Count > 1)
    {
        List<double> b2 = list[list.Count - 1];
        var r = new List<double>(list[list.Count - 2]);
        while (r.Count >= b2.Count)
        {
            double t = r[0] / b2[0];
            var next = new List<double>();
            for (int i = 1; i < r.Count; i++)
            {
                next.Add(i < b2.Count ? r[i] - t * b2[i] : r[i]);
            }
            r = next;
        }
        var neg = new List<double>();
        foreach (double v in r)
        {
            neg.Add(-v);
        }
        list.Add(neg);
    }
    int a = Changes(list, lo);
    int b = Changes(list, hi);
    return a - b;
}
```

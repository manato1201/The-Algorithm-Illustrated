---
name: 回帰木(CART)
category: 機械学習
subcategory: 教師あり学習
complexity: O(特徴 × 数 log 数)
summary: 「どこで 2 つに分ければ、両側の値がいちばんそろうか」をくり返し、質問の木で数を予測する。
---

## 概要

1984 年、ブライマンたちは、種類を当てる木と数を当てる木を 1 つの考えでまとめた本(CART)を出した。分けた後の値を平均とのずれで測るだけなので、式の形を決めなくても、折れ曲がった関係や急な段差に合わせられる。勾配ブースティングの部品としても使われる。

## 仕組み

1. 分ける場所を全部試し、両側の「平均とのずれの 2 乗」の合計を比べる
2. いちばん小さい所で分ける
3. 両側で同じことをくり返す
4. 葉では、入った値の平均を答える

## 特性・トレードオフ

- **長所**: 質問の形なので、人が読める
- **弱点**: 深くしすぎると、でたらめな揺れまで覚えてしまう

## 実装例

`regressionTree([2,3,2,3,7,8,7,8,8,4,5,4,1,1,2,1],2)` の結果は `[2.5,2.5,2.5,2.5,6.375,6.375,6.375,6.375,6.375,6.375,6.375,6.375,1,1,1.5,1.5]`(図と同じ入力)。

```python
def spread(y: list[int], a: int, b: int) -> float:
    total = 0
    square = 0
    for i in range(a, b):
        total += y[i]
        square += y[i] * y[i]
    return square - total * total / (b - a)


def regression_tree(y: list[int], depth: int) -> list[float]:
    n = len(y)
    part = [[0, n]]
    for d in range(depth):
        next_: list[list[int]] = []
        for a, b in part:
            best = 1e9
            at = a
            for k in range(a + 1, b):
                v = spread(y, a, k) + spread(y, k, b)
                if v < best - 1e-9:
                    best = v
                    at = k
            next_.append([a, at])
            next_.append([at, b])
        part = next_
    out: list[float] = []
    for a, b in part:
        total = 0
        for i in range(a, b):
            total += y[i]
        for i in range(a, b):
            out.append(total / (b - a))
    return out
```

```typescript
function spread(y: number[], a: number, b: number): number {
  let total = 0;
  let square = 0;
  for (let i = a; i < b; i++) {
    total += y[i];
    square += y[i] * y[i];
  }
  return square - total * total / (b - a);
}

function regressionTree(y: number[], depth: number): number[] {
  const n = y.length;
  let part = [[0, n]];
  for (let d = 0; d < depth; d++) {
    const next: number[][] = [];
    for (const [a, b] of part) {
      let best = 1e9;
      let at = a;
      for (let k = a + 1; k < b; k++) {
        const v = spread(y, a, k) + spread(y, k, b);
        if (v < best - 1e-9) {
          best = v;
          at = k;
        }
      }
      next.push([a, at]);
      next.push([at, b]);
    }
    part = next;
  }
  const out: number[] = [];
  for (const [a, b] of part) {
    let total = 0;
    for (let i = a; i < b; i++) {
      total += y[i];
    }
    for (let i = a; i < b; i++) {
      out.push(total / (b - a));
    }
  }
  return out;
}
```

```cpp
#include <vector>

double spread(const std::vector<int>& y, int a, int b) {
    int total = 0;
    int square = 0;
    for (int i = a; i < b; i++) {
        total += y[i];
        square += y[i] * y[i];
    }
    return square - (double)(total * total) / (b - a);
}

std::vector<double> regressionTree(const std::vector<int>& y, int depth) {
    int n = (int)y.size();
    std::vector<std::vector<int>> part = {std::vector<int>{0, n}};
    for (int d = 0; d < depth; d++) {
        std::vector<std::vector<int>> next;
        for (const auto& item : part) {
            int a = item[0], b = item[1];
            double best = 1e9;
            int at = a;
            for (int k = a + 1; k < b; k++) {
                double v = spread(y, a, k) + spread(y, k, b);
                if (v < best - 1e-9) {
                    best = v;
                    at = k;
                }
            }
            next.push_back(std::vector<int>{a, at});
            next.push_back(std::vector<int>{at, b});
        }
        part = next;
    }
    std::vector<double> out;
    for (const auto& item2 : part) {
        int a = item2[0], b = item2[1];
        int total = 0;
        for (int i = a; i < b; i++) {
            total += y[i];
        }
        for (int i = a; i < b; i++) {
            out.push_back((double)total / (b - a));
        }
    }
    return out;
}
```

```rust
fn spread(y: &[i32], a: i32, b: i32) -> f64 {
    let mut total: i32 = 0;
    let mut square: i32 = 0;
    for i in a..b {
        total += y[i as usize];
        square += y[i as usize] * y[i as usize];
    }
    square as f64 - (total * total) as f64 / (b - a) as f64
}

fn regression_tree(y: &[i32], depth: i32) -> Vec<f64> {
    let n = y.len() as i32;
    let mut part = vec![vec![0, n]];
    for d in 0..depth {
        let mut next: Vec<Vec<i32>> = vec![];
        for item in &part {
            let (a, b) = (item[0], item[1]);
            let mut best: f64 = 1e9;
            let mut at = a;
            for k in a + 1..b {
                let v = spread(y, a, k) + spread(y, k, b);
                if v < best - 1e-9 {
                    best = v;
                    at = k;
                }
            }
            next.push(vec![a, at]);
            next.push(vec![at, b]);
        }
        part = next.clone();
    }
    let mut out: Vec<f64> = vec![];
    for item in &part {
        let (a, b) = (item[0], item[1]);
        let mut total: i32 = 0;
        for i in a..b {
            total += y[i as usize];
        }
        for i in a..b {
            out.push(total as f64 / (b - a) as f64);
        }
    }
    out
}
```

```csharp
static double Spread(List<int> y, int a, int b)
{
    int total = 0;
    int square = 0;
    for (int i = a; i < b; i++)
    {
        total += y[i];
        square += y[i] * y[i];
    }
    return square - (double)(total * total) / (b - a);
}

static List<double> RegressionTree(List<int> y, int depth)
{
    int n = y.Count;
    var part = new List<List<int>> { new List<int> { 0, n } };
    for (int d = 0; d < depth; d++)
    {
        var next = new List<List<int>>();
        foreach (var item in part)
        {
            int a = item[0], b = item[1];
            double best = 1e9;
            int at = a;
            for (int k = a + 1; k < b; k++)
            {
                double v = Spread(y, a, k) + Spread(y, k, b);
                if (v < best - 1e-9)
                {
                    best = v;
                    at = k;
                }
            }
            next.Add(new List<int> { a, at });
            next.Add(new List<int> { at, b });
        }
        part = next;
    }
    var @out = new List<double>();
    foreach (var item2 in part)
    {
        int a = item2[0], b = item2[1];
        int total = 0;
        for (int i = a; i < b; i++)
        {
            total += y[i];
        }
        for (int i = a; i < b; i++)
        {
            @out.Add((double)total / (b - a));
        }
    }
    return @out;
}
```

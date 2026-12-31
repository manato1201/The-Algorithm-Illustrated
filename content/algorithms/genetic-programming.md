---
name: 遺伝的プログラミング
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: O(世代 × 個体 × 木の大きさ)
summary: 式そのものを木の形で持ち、枝を取りかえたり変えたりして、データに合う式を育てる。
---

## 概要

数の並びを育てる方法では、式の形は人が決めておかなければならない。1992 年、コーザは、式やプログラムを木として扱い、枝ごと取りかえれば、いつでも正しい形のまま育てられることを広く示した。電気の回路など、人の特許と同じ物を自分で見つけた例もある。

## 仕組み

1. でたらめな式の木を作る
2. データとのずれが小さい木を選ぶ
3. 枝を別の木の枝と取りかえるか、節を 1 つ変える
4. ずれが小さくなった木を残す

## 特性・トレードオフ

- **弱点**: 式がどんどん長くなりやすい。長さに罰を付けて防ぐ
- **長所**: 見つかった式を、人が読める

## 実装例

`evolve([[-2,1],[-1,-1],[0,-1],[1,1],[2,5]],1500,29)` の結果は `0`(図と同じ入力)。

```python
def eval_tree(op: list[int], v: int, x: float) -> float:
    # 0: x, 1: 定数 1, 2: 足す, 3: 掛ける, 4: 引く。子は 2v + 1 と 2v + 2
    if op[v] == 0:
        return x
    if op[v] == 1:
        return 1.0
    a = eval_tree(op, 2 * v + 1, x)
    b = eval_tree(op, 2 * v + 2, x)
    if op[v] == 2:
        return a + b
    if op[v] == 3:
        return a * b
    return a - b


def evolve(data: list[list[float]], tries: int, seed: int) -> float:
    best = [2, 0, 1, 0, 0, 0, 0]
    miss = 1.0e9
    s = seed
    for t in range(tries):
        kid: list[int] = []
        for v in best:
            kid.append(v)
        s = s * 16807 % 2147483647
        at = s // 64 % 7
        s = s * 16807 % 2147483647
        kid[at] = s // 64 % 5
        if t % 3 == 0:
            s = s * 16807 % 2147483647
            at2 = s // 64 % 7
            s = s * 16807 % 2147483647
            kid[at2] = s // 64 % 5
        # いちばん下の段は、x か 1 だけ
        for v in range(3, 7):
            kid[v] = kid[v] % 2
        e = 0.0
        for x, y in data:
            d = eval_tree(kid, 0, x) - y
            e += d * d
        if e <= miss:
            best = kid
            miss = e
        if miss < 0.0001:
            break
    return miss
```

```typescript
function evalTree(op: number[], v: number, x: number): number {
  // 0: x, 1: 定数 1, 2: 足す, 3: 掛ける, 4: 引く。子は 2v + 1 と 2v + 2
  if (op[v] === 0) {
    return x;
  }
  if (op[v] === 1) {
    return 1.0;
  }
  const a = evalTree(op, 2 * v + 1, x);
  const b = evalTree(op, 2 * v + 2, x);
  if (op[v] === 2) {
    return a + b;
  }
  if (op[v] === 3) {
    return a * b;
  }
  return a - b;
}

function evolve(data: number[][], tries: number, seed: number): number {
  let best = [2, 0, 1, 0, 0, 0, 0];
  let miss = 1.0e9;
  let s = seed;
  for (let t = 0; t < tries; t++) {
    const kid: number[] = [];
    for (const v of best) {
      kid.push(v);
    }
    s = (s * 16807) % 2147483647;
    const at = Math.floor(s / 64) % 7;
    s = (s * 16807) % 2147483647;
    kid[at] = Math.floor(s / 64) % 5;
    if (t % 3 === 0) {
      s = (s * 16807) % 2147483647;
      const at2 = Math.floor(s / 64) % 7;
      s = (s * 16807) % 2147483647;
      kid[at2] = Math.floor(s / 64) % 5;
    }
    // いちばん下の段は、x か 1 だけ
    for (let v = 3; v < 7; v++) {
      kid[v] = kid[v] % 2;
    }
    let e = 0.0;
    for (const [x, y] of data) {
      const d = evalTree(kid, 0, x) - y;
      e += d * d;
    }
    if (e <= miss) {
      best = kid;
      miss = e;
    }
    if (miss < 0.0001) {
      break;
    }
  }
  return miss;
}
```

```cpp
#include <vector>

double evalTree(const std::vector<long long>& op, long long v, double x) {
    // 0: x, 1: 定数 1, 2: 足す, 3: 掛ける, 4: 引く。子は 2v + 1 と 2v + 2
    if (op[v] == 0) {
        return x;
    }
    if (op[v] == 1) {
        return 1.0;
    }
    double a = evalTree(op, 2 * v + 1, x);
    double b = evalTree(op, 2 * v + 2, x);
    if (op[v] == 2) {
        return a + b;
    }
    if (op[v] == 3) {
        return a * b;
    }
    return a - b;
}

double evolve(const std::vector<std::vector<double>>& data, long long tries, long long seed) {
    std::vector<long long> best = {2, 0, 1, 0, 0, 0, 0};
    double miss = 1.0e9;
    long long s = seed;
    for (long long t = 0; t < tries; t++) {
        std::vector<long long> kid;
        for (long long v : best) {
            kid.push_back(v);
        }
        s = s * 16807 % 2147483647;
        long long at = s / 64 % 7;
        s = s * 16807 % 2147483647;
        kid[at] = s / 64 % 5;
        if (t % 3 == 0) {
            s = s * 16807 % 2147483647;
            long long at2 = s / 64 % 7;
            s = s * 16807 % 2147483647;
            kid[at2] = s / 64 % 5;
        }
        // いちばん下の段は、x か 1 だけ
        for (long long v = 3; v < 7; v++) {
            kid[v] = kid[v] % 2;
        }
        double e = 0.0;
        for (const auto& item : data) {
            double x = item[0], y = item[1];
            double d = evalTree(kid, 0, x) - y;
            e += d * d;
        }
        if (e <= miss) {
            best = kid;
            miss = e;
        }
        if (miss < 0.0001) {
            break;
        }
    }
    return miss;
}
```

```rust
fn eval_tree(op: &[i64], v: i64, x: f64) -> f64 {
    // 0: x, 1: 定数 1, 2: 足す, 3: 掛ける, 4: 引く。子は 2v + 1 と 2v + 2
    if op[v as usize] == 0 {
        return x;
    }
    if op[v as usize] == 1 {
        return 1.0;
    }
    let a = eval_tree(op, 2 * v + 1, x);
    let b = eval_tree(op, 2 * v + 2, x);
    if op[v as usize] == 2 {
        return a + b;
    }
    if op[v as usize] == 3 {
        return a * b;
    }
    a - b
}

fn evolve(data: &[Vec<f64>], tries: i64, seed: i64) -> f64 {
    let mut best = vec![2, 0, 1, 0, 0, 0, 0];
    let mut miss: f64 = 1.0e9;
    let mut s = seed;
    for t in 0..tries {
        let mut kid: Vec<i64> = vec![];
        for &v in &best {
            kid.push(v);
        }
        s = s * 16807 % 2147483647;
        let at = s / 64 % 7;
        s = s * 16807 % 2147483647;
        kid[at as usize] = s / 64 % 5;
        if t % 3 == 0 {
            s = s * 16807 % 2147483647;
            let at2 = s / 64 % 7;
            s = s * 16807 % 2147483647;
            kid[at2 as usize] = s / 64 % 5;
        }
        // いちばん下の段は、x か 1 だけ
        for v in 3..7 {
            kid[v as usize] = kid[v as usize] % 2;
        }
        let mut e: f64 = 0.0;
        for item in data {
            let (x, y) = (item[0], item[1]);
            let d = eval_tree(&kid, 0, x) - y;
            e += d * d;
        }
        if e <= miss {
            best = kid.clone();
            miss = e;
        }
        if miss < 0.0001 {
            break;
        }
    }
    miss
}
```

```csharp
static double EvalTree(List<long> op, long v, double x)
{
    // 0: x, 1: 定数 1, 2: 足す, 3: 掛ける, 4: 引く。子は 2v + 1 と 2v + 2
    if (op[(int)v] == 0)
    {
        return x;
    }
    if (op[(int)v] == 1)
    {
        return 1.0;
    }
    double a = EvalTree(op, 2 * v + 1, x);
    double b = EvalTree(op, 2 * v + 2, x);
    if (op[(int)v] == 2)
    {
        return a + b;
    }
    if (op[(int)v] == 3)
    {
        return a * b;
    }
    return a - b;
}

static double Evolve(List<List<double>> data, long tries, long seed)
{
    var best = new List<long> { 2, 0, 1, 0, 0, 0, 0 };
    double miss = 1.0e9;
    long s = seed;
    for (long t = 0; t < tries; t++)
    {
        var kid = new List<long>();
        foreach (long v in best)
        {
            kid.Add(v);
        }
        s = s * 16807 % 2147483647;
        long at = s / 64 % 7;
        s = s * 16807 % 2147483647;
        kid[(int)at] = s / 64 % 5;
        if (t % 3 == 0)
        {
            s = s * 16807 % 2147483647;
            long at2 = s / 64 % 7;
            s = s * 16807 % 2147483647;
            kid[(int)at2] = s / 64 % 5;
        }
        // いちばん下の段は、x か 1 だけ
        for (long v = 3; v < 7; v++)
        {
            kid[(int)v] = kid[(int)v] % 2;
        }
        double e = 0.0;
        foreach (var item in data)
        {
            double x = item[0], y = item[1];
            double d = EvalTree(kid, 0, x) - y;
            e += d * d;
        }
        if (e <= miss)
        {
            best = kid;
            miss = e;
        }
        if (miss < 0.0001)
        {
            break;
        }
    }
    return miss;
}
```

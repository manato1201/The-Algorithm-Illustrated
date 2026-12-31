---
name: 真になる括弧の付け方
category: 動的計画法
subcategory: 区間分割DP
complexity: O(n³)
summary: 真偽の式に括弧を付けて、結果が真になる付け方の数を数える。
---

## 概要

「最後に計算する演算子」を選ぶと、左右が独立した小さい式になる。真になる数だけでなく偽になる数も持っておかないと、「または」や「排他的または」の数が計算できない。必要な情報を両方持つのがこつ。

## 仕組み

1. 区間ごとに、真になる数と偽になる数を持つ
2. 最後に計算する演算子を全部試す
3. 演算子の決まりに合わせて、左右の数を掛けて足す

## 特性・トレードオフ

- **計算量**: 演算子の数の 3 乗
- **持つ情報**: 片方だけでは足りない。両方持てばどの演算子でも計算できる
- **同じ形**: 数の式に括弧を付けて、最大の値を求める問題

## 実装例

`countTrue("TFTT","&^|")` の結果は `5`(図と同じ入力)。

```python
def count_true(v: str, op: str) -> int:
    n = len(v)
    yes = [[0] * n for _ in range(n)]
    no = [[0] * n for _ in range(n)]
    for i in range(n):
        yes[i][i] = 1 if v[i] == "T" else 0
        no[i][i] = 1 - yes[i][i]
    for len_ in range(2, n + 1):
        for i in range(n - len_ + 1):
            j = i + len_ - 1
            for k in range(i, j):
                a = yes[i][k]
                b = no[i][k]
                c = yes[k + 1][j]
                d = no[k + 1][j]
                all = (a + b) * (c + d)
                t = a * c
                if op[k] == "|":
                    t = all - b * d
                if op[k] == "^":
                    t = a * d + b * c
                yes[i][j] += t
                no[i][j] += all - t
    return yes[0][n - 1]
```

```typescript
function countTrue(v: string, op: string): number {
  const n = v.length;
  const yes = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const no = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let i = 0; i < n; i++) {
    yes[i][i] = v[i] === "T" ? 1 : 0;
    no[i][i] = 1 - yes[i][i];
  }
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i <= n - len; i++) {
      const j = i + len - 1;
      for (let k = i; k < j; k++) {
        const a = yes[i][k];
        const b = no[i][k];
        const c = yes[k + 1][j];
        const d = no[k + 1][j];
        const all = (a + b) * (c + d);
        let t = a * c;
        if (op[k] === "|") {
          t = all - b * d;
        }
        if (op[k] === "^") {
          t = a * d + b * c;
        }
        yes[i][j] += t;
        no[i][j] += all - t;
      }
    }
  }
  return yes[0][n - 1];
}
```

```cpp
#include <string>
#include <vector>

int countTrue(const std::string& v, const std::string& op) {
    int n = (int)v.size();
    std::vector<std::vector<int>> yes(n, std::vector<int>(n, 0));
    std::vector<std::vector<int>> no(n, std::vector<int>(n, 0));
    for (int i = 0; i < n; i++) {
        yes[i][i] = v[i] == 'T' ? 1 : 0;
        no[i][i] = 1 - yes[i][i];
    }
    for (int len = 2; len <= n; len++) {
        for (int i = 0; i <= n - len; i++) {
            int j = i + len - 1;
            for (int k = i; k < j; k++) {
                int a = yes[i][k];
                int b = no[i][k];
                int c = yes[k + 1][j];
                int d = no[k + 1][j];
                int all = (a + b) * (c + d);
                int t = a * c;
                if (op[k] == '|') {
                    t = all - b * d;
                }
                if (op[k] == '^') {
                    t = a * d + b * c;
                }
                yes[i][j] += t;
                no[i][j] += all - t;
            }
        }
    }
    return yes[0][n - 1];
}
```

```rust
fn count_true(v: &str, op: &str) -> i32 {
    let n = v.len() as i32;
    let mut yes = vec![vec![0; n as usize]; n as usize];
    let mut no = vec![vec![0; n as usize]; n as usize];
    for i in 0..n {
        yes[i as usize][i as usize] = if v.as_bytes()[i as usize] as char == 'T' { 1 } else { 0 };
        no[i as usize][i as usize] = 1 - yes[i as usize][i as usize];
    }
    for len in 2..=n {
        for i in 0..=n - len {
            let j = i + len - 1;
            for k in i..j {
                let a = yes[i as usize][k as usize];
                let b = no[i as usize][k as usize];
                let c = yes[(k + 1) as usize][j as usize];
                let d = no[(k + 1) as usize][j as usize];
                let all = (a + b) * (c + d);
                let mut t = a * c;
                if op.as_bytes()[k as usize] as char == '|' {
                    t = all - b * d;
                }
                if op.as_bytes()[k as usize] as char == '^' {
                    t = a * d + b * c;
                }
                yes[i as usize][j as usize] += t;
                no[i as usize][j as usize] += all - t;
            }
        }
    }
    yes[0][(n - 1) as usize]
}
```

```csharp
static int CountTrue(string v, string op)
{
    int n = v.Length;
    List<List<int>> yes = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    List<List<int>> no = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    for (int i = 0; i < n; i++)
    {
        yes[i][i] = v[i] == 'T' ? 1 : 0;
        no[i][i] = 1 - yes[i][i];
    }
    for (int len = 2; len <= n; len++)
    {
        for (int i = 0; i <= n - len; i++)
        {
            int j = i + len - 1;
            for (int k = i; k < j; k++)
            {
                int a = yes[i][k];
                int b = no[i][k];
                int c = yes[k + 1][j];
                int d = no[k + 1][j];
                int all = (a + b) * (c + d);
                int t = a * c;
                if (op[k] == '|')
                {
                    t = all - b * d;
                }
                if (op[k] == '^')
                {
                    t = a * d + b * c;
                }
                yes[i][j] += t;
                no[i][j] += all - t;
            }
        }
    }
    return yes[0][n - 1];
}
```

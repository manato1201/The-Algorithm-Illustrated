---
name: 行列時計
category: 分散システム
subcategory: データ分散・整合性
complexity: 知らせ 1 つに O(台数²)
summary: 「相手が何を知っているか」まで表にして配り、全員が知った出来事を見分けて、古い記録を安心して捨てる。
---

## 概要

ベクトル時計は「自分が何を知っているか」までしか分からない。記録を捨てるには、全員が受け取ったことを知る必要がある。1984 年ごろ、ウーとバーンスタインたちは、時計を行列に広げて「あの人は、ここまで知っている」を追いかけ、いらない記録を片付けられるようにした。

## 仕組み

1. i 番目の台は、台数 × 台数 の表を持つ
2. 自分の行は自分の知識、ほかの行は「相手の知識」の見積もり
3. 知らせを受けたら、表ごとに大きい方を採る
4. 列の最小値までの出来事は、全員が知っている

## 特性・トレードオフ

- **長所**: 全員に届いたことを、追加の知らせなしに確かめられる
- **弱点**: 表が大きく、台数が多いと重い

## 実装例

`matrixClock(3,[[0,0],[0,1],[1,1],[1,2],[2,2],[2,0],[0,1],[1,0]])` の結果は `[1,1,1]`(図と同じ入力)。

```python
def matrix_clock(n: int, events: list[list[int]]) -> list[int]:
    # [a, a] = 台 a で出来事、[a, b] = a から b への知らせ
    m = [[0] * n for _ in range(n * n)]
    for a, b in events:
        if a == b:
            m[a * n + a][a] += 1
            continue
        for i in range(n):
            for j in range(n):
                v = max(m[b * n + i][j], m[a * n + i][j])
                if v > m[b * n + i][j]:
                    m[b * n + i][j] = v
        # 自分の行には、送り主の知識も加わる
        for j in range(n):
            if m[a * n + a][j] > m[b * n + b][j]:
                m[b * n + b][j] = m[a * n + a][j]
    out: list[int] = []
    for j in range(n):
        low = m[0][j]
        for i in range(1, n):
            low = min(low, m[i][j])
        out.append(low)
    return out
```

```typescript
function matrixClock(n: number, events: number[][]): number[] {
  // [a, a] = 台 a で出来事、[a, b] = a から b への知らせ
  const m = Array.from({ length: n * n }, () => Array<number>(n).fill(0));
  for (const [a, b] of events) {
    if (a === b) {
      m[a * n + a][a]++;
      continue;
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const v = Math.max(m[b * n + i][j], m[a * n + i][j]);
        if (v > m[b * n + i][j]) {
          m[b * n + i][j] = v;
        }
      }
    }
    // 自分の行には、送り主の知識も加わる
    for (let j = 0; j < n; j++) {
      if (m[a * n + a][j] > m[b * n + b][j]) {
        m[b * n + b][j] = m[a * n + a][j];
      }
    }
  }
  const out: number[] = [];
  for (let j = 0; j < n; j++) {
    let low = m[0][j];
    for (let i = 1; i < n; i++) {
      low = Math.min(low, m[i][j]);
    }
    out.push(low);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> matrixClock(int n, const std::vector<std::vector<int>>& events) {
    // [a, a] = 台 a で出来事、[a, b] = a から b への知らせ
    std::vector<std::vector<int>> m(n * n, std::vector<int>(n, 0));
    for (const auto& item : events) {
        int a = item[0], b = item[1];
        if (a == b) {
            m[a * n + a][a]++;
            continue;
        }
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                int v = std::max(m[b * n + i][j], m[a * n + i][j]);
                if (v > m[b * n + i][j]) {
                    m[b * n + i][j] = v;
                }
            }
        }
        // 自分の行には、送り主の知識も加わる
        for (int j = 0; j < n; j++) {
            if (m[a * n + a][j] > m[b * n + b][j]) {
                m[b * n + b][j] = m[a * n + a][j];
            }
        }
    }
    std::vector<int> out;
    for (int j = 0; j < n; j++) {
        int low = m[0][j];
        for (int i = 1; i < n; i++) {
            low = std::min(low, m[i][j]);
        }
        out.push_back(low);
    }
    return out;
}
```

```rust
fn matrix_clock(n: i32, events: &[Vec<i32>]) -> Vec<i32> {
    // [a, a] = 台 a で出来事、[a, b] = a から b への知らせ
    let mut m = vec![vec![0; n as usize]; (n * n) as usize];
    for item in events {
        let (a, b) = (item[0], item[1]);
        if a == b {
            m[(a * n + a) as usize][a as usize] += 1;
            continue;
        }
        for i in 0..n {
            for j in 0..n {
                let v = m[(b * n + i) as usize][j as usize].max(m[(a * n + i) as usize][j as usize]);
                if v > m[(b * n + i) as usize][j as usize] {
                    m[(b * n + i) as usize][j as usize] = v;
                }
            }
        }
        // 自分の行には、送り主の知識も加わる
        for j in 0..n {
            if m[(a * n + a) as usize][j as usize] > m[(b * n + b) as usize][j as usize] {
                m[(b * n + b) as usize][j as usize] = m[(a * n + a) as usize][j as usize];
            }
        }
    }
    let mut out: Vec<i32> = vec![];
    for j in 0..n {
        let mut low = m[0][j as usize];
        for i in 1..n {
            low = low.min(m[i as usize][j as usize]);
        }
        out.push(low);
    }
    out
}
```

```csharp
static List<int> MatrixClock(int n, List<List<int>> events)
{
    // [a, a] = 台 a で出来事、[a, b] = a から b への知らせ
    List<List<int>> m = Enumerable.Range(0, n * n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    foreach (var item in events)
    {
        int a = item[0], b = item[1];
        if (a == b)
        {
            m[a * n + a][a]++;
            continue;
        }
        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < n; j++)
            {
                int v = Math.Max(m[b * n + i][j], m[a * n + i][j]);
                if (v > m[b * n + i][j])
                {
                    m[b * n + i][j] = v;
                }
            }
        }
        // 自分の行には、送り主の知識も加わる
        for (int j = 0; j < n; j++)
        {
            if (m[a * n + a][j] > m[b * n + b][j])
            {
                m[b * n + b][j] = m[a * n + a][j];
            }
        }
    }
    var @out = new List<int>();
    for (int j = 0; j < n; j++)
    {
        int low = m[0][j];
        for (int i = 1; i < n; i++)
        {
            low = Math.Min(low, m[i][j]);
        }
        @out.Add(low);
    }
    return @out;
}
```

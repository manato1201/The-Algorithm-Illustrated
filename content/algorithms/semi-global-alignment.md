---
name: 準大域アラインメント
category: バイオインフォマティクス
subcategory: 配列アラインメント
complexity: O(n × m)
summary: 短い配列を、長い配列のどこかにまるごと当てはめる。両端の余りには罰を与えない。
---

## 概要

短く読んだ DNA の断片が、長いゲノムのどこから来たかを知りたい。全体どうしを並べる方法では、両端の余りに大きな罰がついてしまう。端のすき間だけを無料にすれば、いちばんよく合う場所が見つかる。断片を元の場所に戻す計算の基本。

## 仕組み

1. 表のいちばん上の行を、すべて 0 にする(どこから始めてもよい)
2. 合えば +1、違えば −1、すき間は −1 で表を埋める
3. 最後の行でいちばん高い所を選ぶ(どこで終わってもよい)

## 特性・トレードオフ

- **計算量**: n × m
- **違い**: 一部どうしでよいのがスミス・ウォーターマン法

## 実装例

`semiGlobal("TACG","GGATTACCGAG",1)` の結果は `3`(図と同じ入力)。

```python
def semi_global(read: str, genome: str, gap: int) -> int:
    a = list(read)
    b = list(genome)
    n = len(a)
    m = len(b)
    d = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        d[i][0] = -i * gap
        for j in range(1, m + 1):
            same = d[i - 1][j - 1] + (1 if a[i - 1] == b[j - 1] else -1)
            d[i][j] = max(same, max(d[i - 1][j], d[i][j - 1]) - gap)
    end = 0
    for j in range(1, m + 1):
        if d[n][j] > d[n][end]:
            end = j
    i = n
    j = end
    while i > 0:
        if j > 0 and d[i][j] == d[i - 1][j - 1] + (1 if a[i - 1] == b[j - 1] else -1):
            i -= 1
            j -= 1
        elif d[i][j] == d[i - 1][j] - gap:
            i -= 1
        else:
            j -= 1
    return d[n][end]
```

```typescript
function semiGlobal(read: string, genome: string, gap: number): number {
  const a = [...read];
  const b = [...genome];
  const n = a.length;
  const m = b.length;
  const d = Array.from({ length: n + 1 }, () => Array<number>(m + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    d[i][0] = -i * gap;
    for (let j = 1; j <= m; j++) {
      const same = d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 1 : -1);
      d[i][j] = Math.max(same, Math.max(d[i - 1][j], d[i][j - 1]) - gap);
    }
  }
  let end = 0;
  for (let j = 1; j <= m; j++) {
    if (d[n][j] > d[n][end]) {
      end = j;
    }
  }
  let i = n;
  let j = end;
  while (i > 0) {
    if (j > 0 && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 1 : -1)) {
      i--;
      j--;
    } else if (d[i][j] === d[i - 1][j] - gap) {
      i--;
    } else {
      j--;
    }
  }
  return d[n][end];
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

int semiGlobal(const std::string& read, const std::string& genome, int gap) {
    std::vector<char> a = std::vector<char>(read.begin(), read.end());
    std::vector<char> b = std::vector<char>(genome.begin(), genome.end());
    int n = (int)a.size();
    int m = (int)b.size();
    std::vector<std::vector<int>> d(n + 1, std::vector<int>(m + 1, 0));
    for (int i = 1; i <= n; i++) {
        d[i][0] = -i * gap;
        for (int j = 1; j <= m; j++) {
            int same = d[i - 1][j - 1] + (a[i - 1] == b[j - 1] ? 1 : -1);
            d[i][j] = std::max(same, std::max(d[i - 1][j], d[i][j - 1]) - gap);
        }
    }
    int end = 0;
    for (int j = 1; j <= m; j++) {
        if (d[n][j] > d[n][end]) {
            end = j;
        }
    }
    int i = n;
    int j = end;
    while (i > 0) {
        if (j > 0 && d[i][j] == d[i - 1][j - 1] + (a[i - 1] == b[j - 1] ? 1 : -1)) {
            i--;
            j--;
        } else if (d[i][j] == d[i - 1][j] - gap) {
            i--;
        } else {
            j--;
        }
    }
    return d[n][end];
}
```

```rust
fn semi_global(read: &str, genome: &str, gap: i32) -> i32 {
    let a = read.chars().collect::<Vec<char>>();
    let b = genome.chars().collect::<Vec<char>>();
    let n = a.len() as i32;
    let m = b.len() as i32;
    let mut d = vec![vec![0; (m + 1) as usize]; (n + 1) as usize];
    for i in 1..=n {
        d[i as usize][0] = -i * gap;
        for j in 1..=m {
            let same = d[(i - 1) as usize][(j - 1) as usize] + (if a[(i - 1) as usize] == b[(j - 1) as usize] { 1 } else { -1 });
            d[i as usize][j as usize] = same.max(d[(i - 1) as usize][j as usize].max(d[i as usize][(j - 1) as usize]) - gap);
        }
    }
    let mut end: i32 = 0;
    for j in 1..=m {
        if d[n as usize][j as usize] > d[n as usize][end as usize] {
            end = j;
        }
    }
    let mut i = n;
    let mut j = end;
    while i > 0 {
        if j > 0 && d[i as usize][j as usize] == d[(i - 1) as usize][(j - 1) as usize] + (if a[(i - 1) as usize] == b[(j - 1) as usize] { 1 } else { -1 }) {
            i -= 1;
            j -= 1;
        } else if d[i as usize][j as usize] == d[(i - 1) as usize][j as usize] - gap {
            i -= 1;
        } else {
            j -= 1;
        }
    }
    d[n as usize][end as usize]
}
```

```csharp
static int SemiGlobal(string read, string genome, int gap)
{
    List<char> a = read.ToList();
    List<char> b = genome.ToList();
    int n = a.Count;
    int m = b.Count;
    List<List<int>> d = Enumerable.Range(0, n + 1).Select(_ => Enumerable.Repeat(0, m + 1).ToList()).ToList();
    for (int i2 = 1; i2 <= n; i2++)
    {
        d[i2][0] = -i2 * gap;
        for (int j2 = 1; j2 <= m; j2++)
        {
            int same = d[i2 - 1][j2 - 1] + (a[i2 - 1] == b[j2 - 1] ? 1 : -1);
            d[i2][j2] = Math.Max(same, Math.Max(d[i2 - 1][j2], d[i2][j2 - 1]) - gap);
        }
    }
    int end = 0;
    for (int j2 = 1; j2 <= m; j2++)
    {
        if (d[n][j2] > d[n][end])
        {
            end = j2;
        }
    }
    int i = n;
    int j = end;
    while (i > 0)
    {
        if (j > 0 && d[i][j] == d[i - 1][j - 1] + (a[i - 1] == b[j - 1] ? 1 : -1))
        {
            i--;
            j--;
        }
        else if (d[i][j] == d[i - 1][j] - gap)
        {
            i--;
        }
        else
        {
            j--;
        }
    }
    return d[n][end];
}
```

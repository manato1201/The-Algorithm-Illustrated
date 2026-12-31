---
name: 疎行列の CSR 形式
category: 数値計算
subcategory: 線形代数計算
complexity: O(0 でない数)
summary: "0 でない値だけを詰めて覚え、行列とベクトルの掛け算を速くする。"
---

## 概要

街の道路網や部品のつながりを行列にすると、99.9% が 0 になる。0 も覚えて掛けるのは、場所も時間も無駄。0 でない値と列の番号を詰めて並べ、行ごとの始まりの場所だけを別に書けば、必要な分だけを読んで計算できる。

## 仕組み

1. 0 でない値を、行の順に詰めて並べる
2. それぞれの列の番号と、行の始まりの場所を書いておく
3. 掛け算は、行ごとに詰めた所だけを読む

## 特性・トレードオフ

- **計算量**: 0 でない数に比例
- **弱点**: 途中に値を足すのが苦手。作るときは別の形を使う

## 実装例

`csrMultiply([[5,0,0,2,0],[0,0,3,0,0],[0,1,0,0,4],[0,0,0,6,0]],[1,2,3,4,5])` の結果は `[13,9,22,24]`(図と同じ入力)。

```python
def csr_multiply(a: list[list[int]], x: list[int]) -> list[int]:
    value: list[int] = []
    col: list[int] = []
    start = [0]
    out: list[int] = []
    for i in range(len(a)):
        for j in range(len(a[i])):
            if a[i][j] == 0:
                continue
            value.append(a[i][j])
            col.append(j)
        start.append(len(value))
    for i in range(len(a)):
        s = 0
        for k in range(start[i], start[i + 1]):
            s += value[k] * x[col[k]]
        out.append(s)
    return out
```

```typescript
function csrMultiply(a: number[][], x: number[]): number[] {
  const value: number[] = [];
  const col: number[] = [];
  const start: number[] = [0];
  const out: number[] = [];
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < a[i].length; j++) {
      if (a[i][j] === 0) {
        continue;
      }
      value.push(a[i][j]);
      col.push(j);
    }
    start.push(value.length);
  }
  for (let i = 0; i < a.length; i++) {
    let s = 0;
    for (let k = start[i]; k < start[i + 1]; k++) {
      s += value[k] * x[col[k]];
    }
    out.push(s);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> csrMultiply(const std::vector<std::vector<int>>& a, const std::vector<int>& x) {
    std::vector<int> value;
    std::vector<int> col;
    std::vector<int> start = {0};
    std::vector<int> out;
    for (int i = 0; i < (int)a.size(); i++) {
        for (int j = 0; j < (int)a[i].size(); j++) {
            if (a[i][j] == 0) {
                continue;
            }
            value.push_back(a[i][j]);
            col.push_back(j);
        }
        start.push_back((int)value.size());
    }
    for (int i = 0; i < (int)a.size(); i++) {
        int s = 0;
        for (int k = start[i]; k < start[i + 1]; k++) {
            s += value[k] * x[col[k]];
        }
        out.push_back(s);
    }
    return out;
}
```

```rust
fn csr_multiply(a: &[Vec<i32>], x: &[i32]) -> Vec<i32> {
    let mut value: Vec<i32> = vec![];
    let mut col: Vec<i32> = vec![];
    let mut start = vec![0];
    let mut out: Vec<i32> = vec![];
    for i in 0..a.len() as i32 {
        for j in 0..a[i as usize].len() as i32 {
            if a[i as usize][j as usize] == 0 {
                continue;
            }
            value.push(a[i as usize][j as usize]);
            col.push(j);
        }
        start.push(value.len() as i32);
    }
    for i in 0..a.len() as i32 {
        let mut s: i32 = 0;
        for k in start[i as usize]..start[(i + 1) as usize] {
            s += value[k as usize] * x[col[k as usize] as usize];
        }
        out.push(s);
    }
    out
}
```

```csharp
static List<int> CsrMultiply(List<List<int>> a, List<int> x)
{
    var value = new List<int>();
    var col = new List<int>();
    var start = new List<int> { 0 };
    var @out = new List<int>();
    for (int i = 0; i < a.Count; i++)
    {
        for (int j = 0; j < a[i].Count; j++)
        {
            if (a[i][j] == 0)
            {
                continue;
            }
            value.Add(a[i][j]);
            col.Add(j);
        }
        start.Add(value.Count);
    }
    for (int i = 0; i < a.Count; i++)
    {
        int s = 0;
        for (int k = start[i]; k < start[i + 1]; k++)
        {
            s += value[k] * x[col[k]];
        }
        @out.Add(s);
    }
    return @out;
}
```

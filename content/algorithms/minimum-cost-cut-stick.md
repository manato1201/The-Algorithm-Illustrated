---
name: 棒の切り分け
category: 動的計画法
subcategory: 区間分割DP
complexity: O(切る場所の数³)
summary: 決まった場所で棒を切るとき、切る順番を選んで費用の合計を最小にする。
---

## 概要

切る費用は、そのときの棒の長さ。先に真ん中を切るほどよさそうだが、場所が偏っているとそうとも限らない。「最初にどこを切るか」で左右に分かれるので、区間の動的計画法になる。後ろから見れば、山の合併と同じ。

## 仕組み

1. 切る場所の両端に、棒の両端を加えて並べる
2. 区間 (i, j) を最初に切る場所 k を全部試す
3. 費用は 区間の長さ + 左の答え + 右の答え

## 特性・トレードオフ

- **計算量**: 切る場所が m 個なら O(m³)
- **棒の長さには関係しない**: 場所の数だけで決まる
- **同じ形**: 石の山の合併を逆向きに見たもの

## 実装例

`cutStick(10,[2,4,5,8])` の結果は `23`(図と同じ入力)。

```python
def cut_stick(length: int, cuts: list[int]) -> int:
    p = cuts[:]
    p.append(0)
    p.append(length)
    p.sort()
    n = len(p)
    cost = [[0] * n for _ in range(n)]
    for len_ in range(2, n):
        for i in range(n - len_):
            j = i + len_
            cost[i][j] = 10**9
            at = i
            for k in range(i + 1, j):
                c = cost[i][k] + cost[k][j] + p[j] - p[i]
                if c < cost[i][j]:
                    cost[i][j] = c
                    at = k
    return cost[0][n - 1]
```

```typescript
function cutStick(length: number, cuts: number[]): number {
  const p: number[] = [...cuts];
  p.push(0);
  p.push(length);
  p.sort((x, y) => x - y);
  const n = p.length;
  const cost = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let len = 2; len < n; len++) {
    for (let i = 0; i < n - len; i++) {
      const j = i + len;
      cost[i][j] = 1e9;
      let at = i;
      for (let k = i + 1; k < j; k++) {
        const c = cost[i][k] + cost[k][j] + p[j] - p[i];
        if (c < cost[i][j]) {
          cost[i][j] = c;
          at = k;
        }
      }
    }
  }
  return cost[0][n - 1];
}
```

```cpp
#include <algorithm>
#include <vector>

int cutStick(int length, const std::vector<int>& cuts) {
    std::vector<int> p = cuts;
    p.push_back(0);
    p.push_back(length);
    std::sort(p.begin(), p.end());
    int n = (int)p.size();
    std::vector<std::vector<int>> cost(n, std::vector<int>(n, 0));
    for (int len = 2; len < n; len++) {
        for (int i = 0; i < n - len; i++) {
            int j = i + len;
            cost[i][j] = 1000000000;
            int at = i;
            for (int k = i + 1; k < j; k++) {
                int c = cost[i][k] + cost[k][j] + p[j] - p[i];
                if (c < cost[i][j]) {
                    cost[i][j] = c;
                    at = k;
                }
            }
        }
    }
    return cost[0][n - 1];
}
```

```rust
fn cut_stick(length: i32, cuts: &[i32]) -> i32 {
    let mut p = cuts.to_vec();
    p.push(0);
    p.push(length);
    p.sort();
    let n = p.len() as i32;
    let mut cost = vec![vec![0; n as usize]; n as usize];
    for len in 2..n {
        for i in 0..n - len {
            let j = i + len;
            cost[i as usize][j as usize] = 1_000_000_000;
            let mut at = i;
            for k in i + 1..j {
                let c = cost[i as usize][k as usize] + cost[k as usize][j as usize] + p[j as usize] - p[i as usize];
                if c < cost[i as usize][j as usize] {
                    cost[i as usize][j as usize] = c;
                    at = k;
                }
            }
        }
    }
    cost[0][(n - 1) as usize]
}
```

```csharp
static int CutStick(int length, List<int> cuts)
{
    var p = new List<int>(cuts);
    p.Add(0);
    p.Add(length);
    p.Sort();
    int n = p.Count;
    List<List<int>> cost = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    for (int len = 2; len < n; len++)
    {
        for (int i = 0; i < n - len; i++)
        {
            int j = i + len;
            cost[i][j] = 1_000_000_000;
            int at = i;
            for (int k = i + 1; k < j; k++)
            {
                int c = cost[i][k] + cost[k][j] + p[j] - p[i];
                if (c < cost[i][j])
                {
                    cost[i][j] = c;
                    at = k;
                }
            }
        }
    }
    return cost[0][n - 1];
}
```

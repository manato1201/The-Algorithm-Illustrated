---
name: マス目でいちばん長い上り坂
category: 動的計画法
subcategory: 数列・部分列
complexity: O(行 × 列)
summary: となりのより大きい数へだけ進むとき、いちばん長い道を、マスごとの答えを 1 度だけ計算して覚えながら求める。
---

## 概要

それぞれのマスから全部の道をたどると、同じマスを何度も通って、とても終わらない。大きい方へしか進めないので、同じ所へは戻らない。だから「このマスから先の最長」は 1 度求めれば変わらず、覚えておけば使い回せる。メモ化という考えの、分かりやすい例になる。

## 仕組み

1. マスを数の大きい順に並べる
2. そのマスから先の最長 = 1 + 自分より大きいとなりの最長
3. 全部のマスの最大が答え

## 特性・トレードオフ

- **大きい順に見る理由**: となりの答えが、必ず先に決まっている
- **再帰で書くと**: 深さ優先探索 + メモ になる

## 実装例

`longestPath([[9,9,4,2],[6,6,8,3],[2,1,1,5],[7,0,3,4]])` の結果は `5`(図と同じ入力)。

```python
def longest_path(a: list[list[int]]) -> int:
    h = len(a)
    w = len(a[0])
    len_ = [[0] * w for _ in range(h)]
    order: list[int] = []
    for v in range(h * w):
        order.append(v)
    order.sort(key=lambda v: -a[v // w][v % w] * 100 + v)
    best = 0
    for v in order:
        y = v // w
        x = v % w
        far = 0
        for dy, dx in [[0, 1], [1, 0], [0, -1], [-1, 0]]:
            p = y + dy
            q = x + dx
            if p < 0 or q < 0 or p >= h or q >= w:
                continue
            if a[p][q] > a[y][x] and len_[p][q] > far:
                far = len_[p][q]
        len_[y][x] = far + 1
        if len_[y][x] > best:
            best = len_[y][x]
    return best
```

```typescript
function longestPath(a: number[][]): number {
  const h = a.length;
  const w = a[0].length;
  const len = Array.from({ length: h }, () => Array<number>(w).fill(0));
  const order: number[] = [];
  for (let v = 0; v < h * w; v++) {
    order.push(v);
  }
  order.sort((x, y) => -a[Math.floor(x / w)][x % w] * 100 + x - (-a[Math.floor(y / w)][y % w] * 100 + y));
  let best = 0;
  for (const v of order) {
    const y = Math.floor(v / w);
    const x = v % w;
    let far = 0;
    for (const [dy, dx] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const p = y + dy;
      const q = x + dx;
      if (p < 0 || q < 0 || p >= h || q >= w) {
        continue;
      }
      if (a[p][q] > a[y][x] && len[p][q] > far) {
        far = len[p][q];
      }
    }
    len[y][x] = far + 1;
    if (len[y][x] > best) {
      best = len[y][x];
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <vector>

int longestPath(const std::vector<std::vector<int>>& a) {
    int h = (int)a.size();
    int w = (int)a[0].size();
    std::vector<std::vector<int>> len(h, std::vector<int>(w, 0));
    std::vector<int> order;
    for (int v = 0; v < h * w; v++) {
        order.push_back(v);
    }
    std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return -a[x / w][x % w] * 100 + x < -a[y / w][y % w] * 100 + y; });
    int best = 0;
    for (int v : order) {
        int y = v / w;
        int x = v % w;
        int far_ = 0;
        for (const auto& item : std::vector<std::vector<int>>{std::vector<int>{0, 1}, std::vector<int>{1, 0}, std::vector<int>{0, -1}, std::vector<int>{-1, 0}}) {
            int dy = item[0], dx = item[1];
            int p = y + dy;
            int q = x + dx;
            if (p < 0 || q < 0 || p >= h || q >= w) {
                continue;
            }
            if (a[p][q] > a[y][x] && len[p][q] > far_) {
                far_ = len[p][q];
            }
        }
        len[y][x] = far_ + 1;
        if (len[y][x] > best) {
            best = len[y][x];
        }
    }
    return best;
}
```

```rust
fn longest_path(a: &[Vec<i32>]) -> i32 {
    let h = a.len() as i32;
    let w = a[0].len() as i32;
    let mut len = vec![vec![0; w as usize]; h as usize];
    let mut order: Vec<i32> = vec![];
    for v in 0..h * w {
        order.push(v);
    }
    order.sort_by_key(|&v| -a[(v / w) as usize][(v % w) as usize] * 100 + v);
    let mut best: i32 = 0;
    for &v in &order {
        let y = v / w;
        let x = v % w;
        let mut far: i32 = 0;
        for item in vec![vec![0, 1], vec![1, 0], vec![0, -1], vec![-1, 0]] {
            let (dy, dx) = (item[0], item[1]);
            let p = y + dy;
            let q = x + dx;
            if p < 0 || q < 0 || p >= h || q >= w {
                continue;
            }
            if a[p as usize][q as usize] > a[y as usize][x as usize] && len[p as usize][q as usize] > far {
                far = len[p as usize][q as usize];
            }
        }
        len[y as usize][x as usize] = far + 1;
        if len[y as usize][x as usize] > best {
            best = len[y as usize][x as usize];
        }
    }
    best
}
```

```csharp
static int LongestPath(List<List<int>> a)
{
    int h = a.Count;
    int w = a[0].Count;
    List<List<int>> len = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0, w).ToList()).ToList();
    var order = new List<int>();
    for (int v = 0; v < h * w; v++)
    {
        order.Add(v);
    }
    order = order.OrderBy(v => -a[v / w][v % w] * 100 + v).ToList();
    int best = 0;
    foreach (int v in order)
    {
        int y = v / w;
        int x = v % w;
        int far = 0;
        foreach (var item in new List<List<int>> { new List<int> { 0, 1 }, new List<int> { 1, 0 }, new List<int> { 0, -1 }, new List<int> { -1, 0 } }) {
            int dy = item[0], dx = item[1];
            int p = y + dy;
            int q = x + dx;
            if (p < 0 || q < 0 || p >= h || q >= w)
            {
                continue;
            }
            if (a[p][q] > a[y][x] && len[p][q] > far)
            {
                far = len[p][q];
            }
        }
        len[y][x] = far + 1;
        if (len[y][x] > best)
        {
            best = len[y][x];
        }
    }
    return best;
}
```

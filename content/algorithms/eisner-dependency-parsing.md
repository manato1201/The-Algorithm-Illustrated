---
name: アイスナー法
category: 自然言語処理
subcategory: 系列ラベリング・構文解析
complexity: O(n³)
summary: 矢印が交わらないという条件のもとで、文の係り受けの最もよい組み合わせを求める。
---

## 概要

「どの言葉がどの言葉を説明するか」を矢印で表すのが係り受け。ふつうに組み合わせを調べると O(n⁵) かかる。1996 年、アイスナーは文を「矢印を引いた直後の形」と「片側が完成した形」の 2 種類に分けてつなぐことで、O(n³) に減らした。

## 仕組み

1. 短い区間から順に、最もよい点数を表に書く
2. 区間の両端を矢印でつなぐ「未完成」の形を作る
3. 未完成の形に、完成した形をつなげて「完成」の形にする

## 特性・トレードオフ

- **計算量**: O(n³)
- **条件**: 矢印が交わらないこと。日本語や英語の文の大部分で成り立つ

## 実装例

`eisner([[0,5,9,2],[0,0,3,1],[0,8,0,7],[0,1,2,0]])` の結果は `[-1,2,0,2]`(図と同じ入力)。

```python
def eisner(score: list[list[int]]) -> list[int]:
    # score[h][m] は h から m への矢印の点数。0 番は文の根
    n = len(score)
    done = [[[0] * n for _ in range(n)], [[0] * n for _ in range(n)]]
    open = [[[-10**9] * n for _ in range(n)], [[-10**9] * n for _ in range(n)]]
    cut_done = [[[-1] * n for _ in range(n)], [[-1] * n for _ in range(n)]]
    cut_open = [[[-1] * n for _ in range(n)], [[-1] * n for _ in range(n)]]
    for len_ in range(1, n):
        i = 0
        while i + len_ < n:
            j = i + len_
            for k in range(i, j):
                v = done[0][i][k] + done[1][k + 1][j]
                if v + score[i][j] > open[0][i][j]:
                    open[0][i][j] = v + score[i][j]
                    cut_open[0][i][j] = k
                if i > 0 and v + score[j][i] > open[1][i][j]:
                    open[1][i][j] = v + score[j][i]
                    cut_open[1][i][j] = k
            a = -10**9
            b = -10**9
            for k in range(i + 1, j + 1):
                if open[0][i][k] + done[0][k][j] > a:
                    a = open[0][i][k] + done[0][k][j]
                    cut_done[0][i][j] = k
            for k in range(i, j):
                if done[1][i][k] + open[1][k][j] > b:
                    b = done[1][i][k] + open[1][k][j]
                    cut_done[1][i][j] = k
            done[0][i][j] = a
            done[1][i][j] = b
            i += 1
    head = [-1] * n
    todo = [[0, 0, n - 1, 1]]
    while len(todo) > 0:
        side, i, j, full = todo.pop()
        if i == j:
            continue
        if full == 1:
            k = cut_done[side][i][j]
            if side == 0:
                todo.append([0, k, j, 1])
                todo.append([0, i, k, 0])
            else:
                todo.append([1, i, k, 1])
                todo.append([1, k, j, 0])
        else:
            k = cut_open[side][i][j]
            if side == 0:
                head[j] = i
            else:
                head[i] = j
            todo.append([0, i, k, 1])
            todo.append([1, k + 1, j, 1])
    return head
```

```typescript
function eisner(score: number[][]): number[] {
  // score[h][m] は h から m への矢印の点数。0 番は文の根
  const n = score.length;
  const done: number[][][] = [Array.from({ length: n }, () => Array<number>(n).fill(0)), Array.from({ length: n }, () => Array<number>(n).fill(0))];
  const open: number[][][] = [Array.from({ length: n }, () => Array<number>(n).fill(-1e9)), Array.from({ length: n }, () => Array<number>(n).fill(-1e9))];
  const cutDone: number[][][] = [Array.from({ length: n }, () => Array<number>(n).fill(-1)), Array.from({ length: n }, () => Array<number>(n).fill(-1))];
  const cutOpen: number[][][] = [Array.from({ length: n }, () => Array<number>(n).fill(-1)), Array.from({ length: n }, () => Array<number>(n).fill(-1))];
  for (let len = 1; len < n; len++) {
    for (let i = 0; i + len < n; i++) {
      const j = i + len;
      for (let k = i; k < j; k++) {
        const v = done[0][i][k] + done[1][k + 1][j];
        if (v + score[i][j] > open[0][i][j]) {
          open[0][i][j] = v + score[i][j];
          cutOpen[0][i][j] = k;
        }
        if (i > 0 && v + score[j][i] > open[1][i][j]) {
          open[1][i][j] = v + score[j][i];
          cutOpen[1][i][j] = k;
        }
      }
      let a = -1e9;
      let b = -1e9;
      for (let k = i + 1; k <= j; k++) {
        if (open[0][i][k] + done[0][k][j] > a) {
          a = open[0][i][k] + done[0][k][j];
          cutDone[0][i][j] = k;
        }
      }
      for (let k = i; k < j; k++) {
        if (done[1][i][k] + open[1][k][j] > b) {
          b = done[1][i][k] + open[1][k][j];
          cutDone[1][i][j] = k;
        }
      }
      done[0][i][j] = a;
      done[1][i][j] = b;
    }
  }
  const head = Array<number>(n).fill(-1);
  const todo: number[][] = [[0, 0, n - 1, 1]];
  while (todo.length > 0) {
    const [side, i, j, full] = todo.pop()!;
    if (i === j) {
      continue;
    }
    if (full === 1) {
      const k = cutDone[side][i][j];
      if (side === 0) {
        todo.push([0, k, j, 1]);
        todo.push([0, i, k, 0]);
      } else {
        todo.push([1, i, k, 1]);
        todo.push([1, k, j, 0]);
      }
    } else {
      const k = cutOpen[side][i][j];
      if (side === 0) {
        head[j] = i;
      } else {
        head[i] = j;
      }
      todo.push([0, i, k, 1]);
      todo.push([1, k + 1, j, 1]);
    }
  }
  return head;
}
```

```cpp
#include <vector>

std::vector<int> eisner(const std::vector<std::vector<int>>& score) {
    // score[h][m] は h から m への矢印の点数。0 番は文の根
    int n = (int)score.size();
    std::vector<std::vector<std::vector<int>>> done = {std::vector<std::vector<int>>(n, std::vector<int>(n, 0)), std::vector<std::vector<int>>(n, std::vector<int>(n, 0))};
    std::vector<std::vector<std::vector<int>>> open = {std::vector<std::vector<int>>(n, std::vector<int>(n, -1000000000)), std::vector<std::vector<int>>(n, std::vector<int>(n, -1000000000))};
    std::vector<std::vector<std::vector<int>>> cutDone = {std::vector<std::vector<int>>(n, std::vector<int>(n, -1)), std::vector<std::vector<int>>(n, std::vector<int>(n, -1))};
    std::vector<std::vector<std::vector<int>>> cutOpen = {std::vector<std::vector<int>>(n, std::vector<int>(n, -1)), std::vector<std::vector<int>>(n, std::vector<int>(n, -1))};
    for (int len = 1; len < n; len++) {
        for (int i = 0; i + len < n; i++) {
            int j = i + len;
            for (int k = i; k < j; k++) {
                int v = done[0][i][k] + done[1][k + 1][j];
                if (v + score[i][j] > open[0][i][j]) {
                    open[0][i][j] = v + score[i][j];
                    cutOpen[0][i][j] = k;
                }
                if (i > 0 && v + score[j][i] > open[1][i][j]) {
                    open[1][i][j] = v + score[j][i];
                    cutOpen[1][i][j] = k;
                }
            }
            int a = -1000000000;
            int b = -1000000000;
            for (int k = i + 1; k <= j; k++) {
                if (open[0][i][k] + done[0][k][j] > a) {
                    a = open[0][i][k] + done[0][k][j];
                    cutDone[0][i][j] = k;
                }
            }
            for (int k = i; k < j; k++) {
                if (done[1][i][k] + open[1][k][j] > b) {
                    b = done[1][i][k] + open[1][k][j];
                    cutDone[1][i][j] = k;
                }
            }
            done[0][i][j] = a;
            done[1][i][j] = b;
        }
    }
    std::vector<int> head(n, -1);
    std::vector<std::vector<int>> todo = {std::vector<int>{0, 0, n - 1, 1}};
    while ((int)todo.size() > 0) {
        std::vector<int> item = todo.back();
        todo.pop_back();
        int side = item[0], i = item[1], j = item[2], full = item[3];
        if (i == j) {
            continue;
        }
        if (full == 1) {
            int k = cutDone[side][i][j];
            if (side == 0) {
                todo.push_back(std::vector<int>{0, k, j, 1});
                todo.push_back(std::vector<int>{0, i, k, 0});
            } else {
                todo.push_back(std::vector<int>{1, i, k, 1});
                todo.push_back(std::vector<int>{1, k, j, 0});
            }
        } else {
            int k = cutOpen[side][i][j];
            if (side == 0) {
                head[j] = i;
            } else {
                head[i] = j;
            }
            todo.push_back(std::vector<int>{0, i, k, 1});
            todo.push_back(std::vector<int>{1, k + 1, j, 1});
        }
    }
    return head;
}
```

```rust
fn eisner(score: &[Vec<i32>]) -> Vec<i32> {
    // score[h][m] は h から m への矢印の点数。0 番は文の根
    let n = score.len() as i32;
    let mut done = vec![vec![vec![0; n as usize]; n as usize], vec![vec![0; n as usize]; n as usize]];
    let mut open = vec![vec![vec![-1_000_000_000; n as usize]; n as usize], vec![vec![-1_000_000_000; n as usize]; n as usize]];
    let mut cut_done = vec![vec![vec![-1; n as usize]; n as usize], vec![vec![-1; n as usize]; n as usize]];
    let mut cut_open = vec![vec![vec![-1; n as usize]; n as usize], vec![vec![-1; n as usize]; n as usize]];
    for len in 1..n {
        let mut i: i32 = 0;
        while i + len < n {
            let j = i + len;
            for k in i..j {
                let v = done[0][i as usize][k as usize] + done[1][(k + 1) as usize][j as usize];
                if v + score[i as usize][j as usize] > open[0][i as usize][j as usize] {
                    open[0][i as usize][j as usize] = v + score[i as usize][j as usize];
                    cut_open[0][i as usize][j as usize] = k;
                }
                if i > 0 && v + score[j as usize][i as usize] > open[1][i as usize][j as usize] {
                    open[1][i as usize][j as usize] = v + score[j as usize][i as usize];
                    cut_open[1][i as usize][j as usize] = k;
                }
            }
            let mut a = -1_000_000_000;
            let mut b = -1_000_000_000;
            for k in i + 1..=j {
                if open[0][i as usize][k as usize] + done[0][k as usize][j as usize] > a {
                    a = open[0][i as usize][k as usize] + done[0][k as usize][j as usize];
                    cut_done[0][i as usize][j as usize] = k;
                }
            }
            for k in i..j {
                if done[1][i as usize][k as usize] + open[1][k as usize][j as usize] > b {
                    b = done[1][i as usize][k as usize] + open[1][k as usize][j as usize];
                    cut_done[1][i as usize][j as usize] = k;
                }
            }
            done[0][i as usize][j as usize] = a;
            done[1][i as usize][j as usize] = b;
            i += 1;
        }
    }
    let mut head = vec![-1; n as usize];
    let mut todo = vec![vec![0, 0, n - 1, 1]];
    while todo.len() as i32 > 0 {
        let item = todo.pop().unwrap();
        let (side, mut i, j, full) = (item[0], item[1], item[2], item[3]);
        if i == j {
            continue;
        }
        if full == 1 {
            let mut k = cut_done[side as usize][i as usize][j as usize];
            if side == 0 {
                todo.push(vec![0, k, j, 1]);
                todo.push(vec![0, i, k, 0]);
            } else {
                todo.push(vec![1, i, k, 1]);
                todo.push(vec![1, k, j, 0]);
            }
        } else {
            let mut k = cut_open[side as usize][i as usize][j as usize];
            if side == 0 {
                head[j as usize] = i;
            } else {
                head[i as usize] = j;
            }
            todo.push(vec![0, i, k, 1]);
            todo.push(vec![1, k + 1, j, 1]);
        }
    }
    head
}
```

```csharp
static List<int> Eisner(List<List<int>> score)
{
    // score[h][m] は h から m への矢印の点数。0 番は文の根
    int n = score.Count;
    var done = new List<List<List<int>>> { Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList(), Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList() };
    var open = new List<List<List<int>>> { Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(-1_000_000_000, n).ToList()).ToList(), Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(-1_000_000_000, n).ToList()).ToList() };
    var cutDone = new List<List<List<int>>> { Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(-1, n).ToList()).ToList(), Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(-1, n).ToList()).ToList() };
    var cutOpen = new List<List<List<int>>> { Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(-1, n).ToList()).ToList(), Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(-1, n).ToList()).ToList() };
    for (int len = 1; len < n; len++)
    {
        for (int i = 0; i + len < n; i++)
        {
            int j = i + len;
            for (int k = i; k < j; k++)
            {
                int v = done[0][i][k] + done[1][k + 1][j];
                if (v + score[i][j] > open[0][i][j])
                {
                    open[0][i][j] = v + score[i][j];
                    cutOpen[0][i][j] = k;
                }
                if (i > 0 && v + score[j][i] > open[1][i][j])
                {
                    open[1][i][j] = v + score[j][i];
                    cutOpen[1][i][j] = k;
                }
            }
            int a = -1_000_000_000;
            int b = -1_000_000_000;
            for (int k = i + 1; k <= j; k++)
            {
                if (open[0][i][k] + done[0][k][j] > a)
                {
                    a = open[0][i][k] + done[0][k][j];
                    cutDone[0][i][j] = k;
                }
            }
            for (int k = i; k < j; k++)
            {
                if (done[1][i][k] + open[1][k][j] > b)
                {
                    b = done[1][i][k] + open[1][k][j];
                    cutDone[1][i][j] = k;
                }
            }
            done[0][i][j] = a;
            done[1][i][j] = b;
        }
    }
    List<int> head = Enumerable.Repeat(-1, n).ToList();
    var todo = new List<List<int>> { new List<int> { 0, 0, n - 1, 1 } };
    while (todo.Count > 0)
    {
        var item = todo[^1];
        todo.RemoveAt(todo.Count - 1);
        int side = item[0], i = item[1], j = item[2], full = item[3];
        if (i == j)
        {
            continue;
        }
        if (full == 1)
        {
            int k = cutDone[side][i][j];
            if (side == 0)
            {
                todo.Add(new List<int> { 0, k, j, 1 });
                todo.Add(new List<int> { 0, i, k, 0 });
            }
            else
            {
                todo.Add(new List<int> { 1, i, k, 1 });
                todo.Add(new List<int> { 1, k, j, 0 });
            }
        }
        else
        {
            int k = cutOpen[side][i][j];
            if (side == 0)
            {
                head[j] = i;
            }
            else
            {
                head[i] = j;
            }
            todo.Add(new List<int> { 0, i, k, 1 });
            todo.Add(new List<int> { 1, k + 1, j, 1 });
        }
    }
    return head;
}
```

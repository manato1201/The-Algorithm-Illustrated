---
name: 巻き戻せる素集合
category: グラフ
subcategory: 連結性・順序
complexity: "1 回が O(log 点)"
summary: つなぐたびに「どこを書きかえたか」を積んでおき、最後のつなぎから順に、元の状態へ戻せるようにした素集合。
---

## 概要

ふつうの素集合は、道を縮める工夫で速いが、書きかえた所が多く、元に戻せない。縮めるのをやめて「小さい方を大きい方へつなぐ」だけにすれば、書きかえは 1 回に 2 か所で済む。それを積んでおけば、いつでも取り消せる。辺が増えたり減ったりする問題を解く部品になる。

## 仕組み

1. 根までたどる(道は縮めない)
2. 小さい木の根を、大きい木の根につなぐ
3. つないだ根を積んでおく
4. 取り消すときは、積んだ物を 1 つ取り出し、元の根に戻す

## 特性・トレードオフ

- **計算量**: 木の高さは log 以下なので、1 回が O(log 点)
- **使い道**: 時間の区間で分割統治する「消せる連結判定」

## 実装例

`rollback(7,[[0,1],[2,3],[0,2],[-1,0],[4,5],[3,4],[-1,0],[-1,0],[1,3]])` の結果は `[6,5,4,5,4,3,4,5,4]`(図と同じ入力)。

```python
def find(root: list[int], v: int) -> int:
    x = v
    while root[x] != x:
        x = root[x]
    return x


def rollback(n: int, ops: list[list[int]]) -> list[int]:
    root = list(range(n))
    size = [1] * n
    log: list[int] = []
    out: list[int] = []
    groups = n
    for a, b in ops:
        if a < 0:
            v = log.pop()
            p = root[v]
            size[p] -= size[v]
            root[v] = v
            groups += 1
        else:
            x = find(root, a)
            y = find(root, b)
            if size[x] > size[y]:
                t = x
                x = y
                y = t
            root[x] = y
            size[y] += size[x]
            log.append(x)
            groups -= 1
        out.append(groups)
    return out
```

```typescript
function find(root: number[], v: number): number {
  let x = v;
  while (root[x] !== x) {
    x = root[x];
  }
  return x;
}

function rollback(n: number, ops: number[][]): number[] {
  const root = Array.from({ length: n }, (_, i) => i);
  const size = Array<number>(n).fill(1);
  const log: number[] = [];
  const out: number[] = [];
  let groups = n;
  for (const [a, b] of ops) {
    if (a < 0) {
      const v = log.pop()!;
      const p = root[v];
      size[p] -= size[v];
      root[v] = v;
      groups++;
    } else {
      let x = find(root, a);
      let y = find(root, b);
      if (size[x] > size[y]) {
        const t = x;
        x = y;
        y = t;
      }
      root[x] = y;
      size[y] += size[x];
      log.push(x);
      groups--;
    }
    out.push(groups);
  }
  return out;
}
```

```cpp
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

int find(const std::vector<int>& root, int v) {
    int x = v;
    while (root[x] != x) {
        x = root[x];
    }
    return x;
}

std::vector<int> rollback(int n, const std::vector<std::vector<int>>& ops) {
    std::vector<int> root = range(n);
    std::vector<int> size(n, 1);
    std::vector<int> log_;
    std::vector<int> out;
    int groups = n;
    for (const auto& item : ops) {
        int a = item[0], b = item[1];
        if (a < 0) {
            int v = log_.back();
            log_.pop_back();
            int p = root[v];
            size[p] -= size[v];
            root[v] = v;
            groups++;
        } else {
            int x = find(root, a);
            int y = find(root, b);
            if (size[x] > size[y]) {
                int t = x;
                x = y;
                y = t;
            }
            root[x] = y;
            size[y] += size[x];
            log_.push_back(x);
            groups--;
        }
        out.push_back(groups);
    }
    return out;
}
```

```rust
fn find(root: &[i32], v: i32) -> i32 {
    let mut x = v;
    while root[x as usize] != x {
        x = root[x as usize];
    }
    x
}

fn rollback(n: i32, ops: &[Vec<i32>]) -> Vec<i32> {
    let mut root = (0..n).collect::<Vec<i32>>();
    let mut size = vec![1; n as usize];
    let mut log: Vec<i32> = vec![];
    let mut out: Vec<i32> = vec![];
    let mut groups = n;
    for item in ops {
        let (a, b) = (item[0], item[1]);
        if a < 0 {
            let v = log.pop().unwrap();
            let p = root[v as usize];
            size[p as usize] -= size[v as usize];
            root[v as usize] = v;
            groups += 1;
        } else {
            let mut x = find(&root, a);
            let mut y = find(&root, b);
            if size[x as usize] > size[y as usize] {
                let t = x;
                x = y;
                y = t;
            }
            root[x as usize] = y;
            size[y as usize] += size[x as usize];
            log.push(x);
            groups -= 1;
        }
        out.push(groups);
    }
    out
}
```

```csharp
static int Find(List<int> root, int v)
{
    int x = v;
    while (root[x] != x)
    {
        x = root[x];
    }
    return x;
}

static List<int> Rollback(int n, List<List<int>> ops)
{
    List<int> root = Enumerable.Range(0, n).ToList();
    List<int> size = Enumerable.Repeat(1, n).ToList();
    var log = new List<int>();
    var @out = new List<int>();
    int groups = n;
    foreach (var item in ops)
    {
        int a = item[0], b = item[1];
        if (a < 0)
        {
            int v = log[^1];
            log.RemoveAt(log.Count - 1);
            int p = root[v];
            size[p] -= size[v];
            root[v] = v;
            groups++;
        }
        else
        {
            int x = Find(root, a);
            int y = Find(root, b);
            if (size[x] > size[y])
            {
                int t = x;
                x = y;
                y = t;
            }
            root[x] = y;
            size[y] += size[x];
            log.Add(x);
            groups--;
        }
        @out.Add(groups);
    }
    return @out;
}
```

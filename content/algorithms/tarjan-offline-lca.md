---
name: タージャンのオフライン LCA
category: グラフ
subcategory: 連結性・順序
complexity: ほぼ O(V + Q)
summary: "1 回の深さ優先探索と素集合で、たくさんの「最も近い共通の祖先」をまとめて答える。"
---

## 概要

質問が先に全部分かっているなら、1 つずつ答える必要はない。深さ優先探索で戻るたびに子の組を親に合わせていくと、もう見終えた点の組の代表が、いま見ている点との共通の祖先になっている。

## 仕組み

1. 点に入り、子を順に見終える
2. 子から戻るたびに、子の組を自分に合わせ、代表を自分にする
3. 自分が関わる質問で、相手が見終わっていれば、相手の組の代表が答え

## 特性・トレードオフ

- **計算量**: 素集合の手間だけなので、ほぼ直線
- **条件**: 質問が先にそろっていること(オフライン)
- **その場で答えるなら**: ダブリングや、区間の最小値を使う方法

## 実装例

`offlineLca(8,[-1,0,0,1,1,2,4,4],[[3,7],[6,7],[5,3],[4,6]])` の結果は `[1,4,0,4]`(図と同じ入力)。

```python
def root(up: list[int], v: int) -> int:
    while up[v] != v:
        v = up[v]
    return v


def explore(v: int, parent: list[int], asks: list[list[int]], up: list[int], done: list[int], out: list[int]) -> None:
    for c in range(len(parent)):
        if parent[c] == v:
            explore(c, parent, asks, up, done, out)
            up[c] = v
    done[v] = 1
    for q in range(len(asks)):
        other = asks[q][1] if asks[q][0] == v else asks[q][0] if asks[q][1] == v else -1
        if other >= 0 and done[other] == 1 and out[q] < 0:
            out[q] = root(up, other)


def offline_lca(n: int, parent: list[int], asks: list[list[int]]) -> list[int]:
    up = list(range(n))
    done = [0] * n
    out = [-1] * len(asks)
    explore(0, parent, asks, up, done, out)
    return out
```

```typescript
function root(up: number[], v: number): number {
  while (up[v] !== v) {
    v = up[v];
  }
  return v;
}

function explore(v: number, parent: number[], asks: number[][], up: number[], done: number[], out: number[]): void {
  for (let c = 0; c < parent.length; c++) {
    if (parent[c] === v) {
      explore(c, parent, asks, up, done, out);
      up[c] = v;
    }
  }
  done[v] = 1;
  for (let q = 0; q < asks.length; q++) {
    const other = asks[q][0] === v ? asks[q][1] : asks[q][1] === v ? asks[q][0] : -1;
    if (other >= 0 && done[other] === 1 && out[q] < 0) {
      out[q] = root(up, other);
    }
  }
}

function offlineLca(n: number, parent: number[], asks: number[][]): number[] {
  const up = Array.from({ length: n }, (_, i) => i);
  const done = Array<number>(n).fill(0);
  const out = Array<number>(asks.length).fill(-1);
  explore(0, parent, asks, up, done, out);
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

int root(const std::vector<int>& up, int v) {
    while (up[v] != v) {
        v = up[v];
    }
    return v;
}

void explore(int v, const std::vector<int>& parent, const std::vector<std::vector<int>>& asks, std::vector<int>& up, std::vector<int>& done, std::vector<int>& out) {
    for (int c = 0; c < (int)parent.size(); c++) {
        if (parent[c] == v) {
            explore(c, parent, asks, up, done, out);
            up[c] = v;
        }
    }
    done[v] = 1;
    for (int q = 0; q < (int)asks.size(); q++) {
        int other = asks[q][0] == v ? asks[q][1] : asks[q][1] == v ? asks[q][0] : -1;
        if (other >= 0 && done[other] == 1 && out[q] < 0) {
            out[q] = root(up, other);
        }
    }
}

std::vector<int> offlineLca(int n, const std::vector<int>& parent, const std::vector<std::vector<int>>& asks) {
    std::vector<int> up = range(n);
    std::vector<int> done(n, 0);
    std::vector<int> out((int)asks.size(), -1);
    explore(0, parent, asks, up, done, out);
    return out;
}
```

```rust
fn root(up: &[i32], mut v: i32) -> i32 {
    while up[v as usize] != v {
        v = up[v as usize];
    }
    v
}

fn explore(v: i32, parent: &[i32], asks: &[Vec<i32>], up: &mut Vec<i32>, done: &mut Vec<i32>, out: &mut Vec<i32>) {
    for c in 0..parent.len() as i32 {
        if parent[c as usize] == v {
            explore(c, parent, asks, up, done, out);
            up[c as usize] = v;
        }
    }
    done[v as usize] = 1;
    for q in 0..asks.len() as i32 {
        let other = if asks[q as usize][0] == v { asks[q as usize][1] } else { if asks[q as usize][1] == v { asks[q as usize][0] } else { -1 } };
        if other >= 0 && done[other as usize] == 1 && out[q as usize] < 0 {
            out[q as usize] = root(up, other);
        }
    }
}

fn offline_lca(n: i32, parent: &[i32], asks: &[Vec<i32>]) -> Vec<i32> {
    let mut up = (0..n).collect::<Vec<i32>>();
    let mut done = vec![0; n as usize];
    let mut out = vec![-1; (asks.len() as i32) as usize];
    explore(0, parent, asks, &mut up, &mut done, &mut out);
    out
}
```

```csharp
static int Root(List<int> up, int v)
{
    while (up[v] != v)
    {
        v = up[v];
    }
    return v;
}

static void Explore(int v, List<int> parent, List<List<int>> asks, List<int> up, List<int> done, List<int> @out)
{
    for (int c = 0; c < parent.Count; c++)
    {
        if (parent[c] == v)
        {
            Explore(c, parent, asks, up, done, @out);
            up[c] = v;
        }
    }
    done[v] = 1;
    for (int q = 0; q < asks.Count; q++)
    {
        int other = asks[q][0] == v ? asks[q][1] : asks[q][1] == v ? asks[q][0] : -1;
        if (other >= 0 && done[other] == 1 && @out[q] < 0)
        {
            @out[q] = Root(up, other);
        }
    }
}

static List<int> OfflineLca(int n, List<int> parent, List<List<int>> asks)
{
    List<int> up = Enumerable.Range(0, n).ToList();
    List<int> done = Enumerable.Repeat(0, n).ToList();
    List<int> @out = Enumerable.Repeat(-1, asks.Count).ToList();
    Explore(0, parent, asks, up, done, @out);
    return @out;
}
```

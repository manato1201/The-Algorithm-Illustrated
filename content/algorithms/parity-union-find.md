---
name: パリティつき素集合
category: グラフ
subcategory: 連結性・順序
complexity: ほぼ O(1)
summary: 「同じ組」「反対の組」という関係を足していき、矛盾が出たらその場で見つける。
---

## 概要

「A と B は敵」「B と C は敵」と分かれば、A と C は味方になる。素集合に「代表と同じか反対か」の 1 ビットを持たせると、新しい情報が来るたびに、二部グラフのままかどうかをすぐ答えられる。

## 仕組み

1. 代表までの道で、反対の回数の偶奇を足す
2. 別の組なら、関係が合うように偶奇を決めて合わせる
3. 同じ組なら、偶奇が合うかを確かめる。合わなければ矛盾

## 特性・トレードオフ

- **二部グラフの判定との差**: 辺が 1 本ずつ増えても、作り直さなくてよい
- **一般化**: 偶奇を「差」にすると、重みつき素集合(ポテンシャルつき)になる
- **計算量**: 道を縮めれば、ほぼ定数

## 実装例

`firstConflict(6,[[0,1],[1,2],[3,4],[2,3],[4,5],[0,4],[0,2]])` の結果は `5`(図と同じ入力)。

```python
def find_parity(up: list[int], odd: list[int], v: int) -> list[int]:
    r = v
    p = 0
    while up[r] != r:
        p ^= odd[r]
        r = up[r]
    return [r, p]


def first_conflict(n: int, enemy: list[list[int]]) -> int:
    up = list(range(n))
    odd = [0] * n
    for i in range(len(enemy)):
        a, b = enemy[i]
        ra, pa = find_parity(up, odd, a)
        rb, pb = find_parity(up, odd, b)
        if ra == rb and pa == pb:
            return i
        if ra != rb:
            up[rb] = ra
            odd[rb] = pa ^ pb ^ 1
    return -1
```

```typescript
function findParity(up: number[], odd: number[], v: number): number[] {
  let r = v;
  let p = 0;
  while (up[r] !== r) {
    p ^= odd[r];
    r = up[r];
  }
  return [r, p];
}

function firstConflict(n: number, enemy: number[][]): number {
  const up = Array.from({ length: n }, (_, i) => i);
  const odd = Array<number>(n).fill(0);
  for (let i = 0; i < enemy.length; i++) {
    const [a, b] = enemy[i];
    const [ra, pa] = findParity(up, odd, a);
    const [rb, pb] = findParity(up, odd, b);
    if (ra === rb && pa === pb) {
      return i;
    }
    if (ra !== rb) {
      up[rb] = ra;
      odd[rb] = pa ^ pb ^ 1;
    }
  }
  return -1;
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

std::vector<int> findParity(const std::vector<int>& up, const std::vector<int>& odd, int v) {
    int r = v;
    int p = 0;
    while (up[r] != r) {
        p ^= odd[r];
        r = up[r];
    }
    return std::vector<int>{r, p};
}

int firstConflict(int n, const std::vector<std::vector<int>>& enemy) {
    std::vector<int> up = range(n);
    std::vector<int> odd(n, 0);
    for (int i = 0; i < (int)enemy.size(); i++) {
        std::vector<int> item = enemy[i];
        int a = item[0], b = item[1];
        std::vector<int> item2 = findParity(up, odd, a);
        int ra = item2[0], pa = item2[1];
        std::vector<int> item3 = findParity(up, odd, b);
        int rb = item3[0], pb = item3[1];
        if (ra == rb && pa == pb) {
            return i;
        }
        if (ra != rb) {
            up[rb] = ra;
            odd[rb] = pa ^ pb ^ 1;
        }
    }
    return -1;
}
```

```rust
fn find_parity(up: &[i32], odd: &[i32], v: i32) -> Vec<i32> {
    let mut r = v;
    let mut p: i32 = 0;
    while up[r as usize] != r {
        p ^= odd[r as usize];
        r = up[r as usize];
    }
    vec![r, p]
}

fn first_conflict(n: i32, enemy: &[Vec<i32>]) -> i32 {
    let mut up = (0..n).collect::<Vec<i32>>();
    let mut odd = vec![0; n as usize];
    for i in 0..enemy.len() as i32 {
        let (a, b) = (enemy[i as usize][0], enemy[i as usize][1]);
        let item = find_parity(&up, &odd, a);
        let (ra, pa) = (item[0], item[1]);
        let item = find_parity(&up, &odd, b);
        let (rb, pb) = (item[0], item[1]);
        if ra == rb && pa == pb {
            return i;
        }
        if ra != rb {
            up[rb as usize] = ra;
            odd[rb as usize] = pa ^ pb ^ 1;
        }
    }
    -1
}
```

```csharp
static List<int> FindParity(List<int> up, List<int> odd, int v)
{
    int r = v;
    int p = 0;
    while (up[r] != r)
    {
        p ^= odd[r];
        r = up[r];
    }
    return new List<int> { r, p };
}

static int FirstConflict(int n, List<List<int>> enemy)
{
    List<int> up = Enumerable.Range(0, n).ToList();
    List<int> odd = Enumerable.Repeat(0, n).ToList();
    for (int i = 0; i < enemy.Count; i++)
    {
        var item = enemy[i];
        int a = item[0], b = item[1];
        var item2 = FindParity(up, odd, a);
        int ra = item2[0], pa = item2[1];
        var item3 = FindParity(up, odd, b);
        int rb = item3[0], pb = item3[1];
        if (ra == rb && pa == pb)
        {
            return i;
        }
        if (ra != rb)
        {
            up[rb] = ra;
            odd[rb] = pa ^ pb ^ 1;
        }
    }
    return -1;
}
```

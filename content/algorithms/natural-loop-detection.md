---
name: 自然ループの検出
category: コンパイラ・構文解析
subcategory: コード生成・最適化
complexity: O(点の数 + 矢印の数)
summary: 後ろへ戻る矢印を見つけ、その間にある命令を逆向きにたどって、ループの範囲を決める。
---

## 概要

機械の命令には while も for もなく、飛び先があるだけ。最適化の多くはループの中を速くするものなので、まず「どこがループか」を見つけ直す必要がある。入り口を必ず通る点へ戻る矢印があれば、そこがループの印になる。

## 仕組み

1. 前から順にたどり、いまの道の上にある点へ戻る矢印を探す
2. 戻る矢印の出発点から、入り口に着くまで逆向きにたどる
3. たどった点の集まりが、ループの中身

## 特性・トレードオフ

- **計算量**: グラフを数回たどるだけ
- **使いどころ**: 不変式の移動、展開、レジスタの割り当ての重み付け

## 実装例

`naturalLoop(8,[[0,1],[1,2],[2,3],[2,4],[3,5],[4,5],[5,2],[5,6],[6,7]])` の結果は `[2,3,4,5]`(図と同じ入力)。

```python
def natural_loop(n: int, edges: list[list[int]]) -> list[int]:
    state = [0] * n
    st = [0]
    head = -1
    tail = -1
    while len(st) > 0:
        u = st[len(st) - 1]
        if state[u] == 0:
            state[u] = 1
        next_ = -1
        for e in edges:
            if e[0] != u:
                continue
            if state[e[1]] == 1:
                head = e[1]
                tail = u
            elif state[e[1]] == 0 and next_ < 0:
                next_ = e[1]
        if next_ >= 0:
            st.append(next_)
        else:
            state[u] = 2
            st.pop()
    inside = [False] * n
    q = [tail]
    out: list[int] = []
    inside[head] = True
    inside[tail] = True
    while len(q) > 0:
        u = q.pop(0)
        for e in edges:
            if e[1] == u and not inside[e[0]]:
                inside[e[0]] = True
                q.append(e[0])
    for i in range(n):
        if inside[i]:
            out.append(i)
    return out
```

```typescript
function naturalLoop(n: number, edges: number[][]): number[] {
  const state = Array<number>(n).fill(0);
  const st = [0];
  let head = -1;
  let tail = -1;
  while (st.length > 0) {
    const u = st[st.length - 1];
    if (state[u] === 0) {
      state[u] = 1;
    }
    let next = -1;
    for (const e of edges) {
      if (e[0] !== u) {
        continue;
      }
      if (state[e[1]] === 1) {
        head = e[1];
        tail = u;
      } else if (state[e[1]] === 0 && next < 0) {
        next = e[1];
      }
    }
    if (next >= 0) {
      st.push(next);
    } else {
      state[u] = 2;
      st.pop()!;
    }
  }
  const inside = Array<boolean>(n).fill(false);
  const q = [tail];
  const out: number[] = [];
  inside[head] = true;
  inside[tail] = true;
  while (q.length > 0) {
    const u = q.shift()!;
    for (const e of edges) {
      if (e[1] === u && !inside[e[0]]) {
        inside[e[0]] = true;
        q.push(e[0]);
      }
    }
  }
  for (let i = 0; i < n; i++) {
    if (inside[i]) {
      out.push(i);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> naturalLoop(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> state(n, 0);
    std::vector<int> st = {0};
    int head = -1;
    int tail = -1;
    while ((int)st.size() > 0) {
        int u = st[(int)st.size() - 1];
        if (state[u] == 0) {
            state[u] = 1;
        }
        int next = -1;
        for (const std::vector<int>& e : edges) {
            if (e[0] != u) {
                continue;
            }
            if (state[e[1]] == 1) {
                head = e[1];
                tail = u;
            } else if (state[e[1]] == 0 && next < 0) {
                next = e[1];
            }
        }
        if (next >= 0) {
            st.push_back(next);
        } else {
            state[u] = 2;
            st.pop_back();
        }
    }
    std::vector<bool> inside(n, false);
    std::vector<int> q = {tail};
    std::vector<int> out;
    inside[head] = true;
    inside[tail] = true;
    while ((int)q.size() > 0) {
        int u = q.front();
        q.erase(q.begin());
        for (const std::vector<int>& e : edges) {
            if (e[1] == u && !inside[e[0]]) {
                inside[e[0]] = true;
                q.push_back(e[0]);
            }
        }
    }
    for (int i = 0; i < n; i++) {
        if (inside[i]) {
            out.push_back(i);
        }
    }
    return out;
}
```

```rust
fn natural_loop(n: i32, edges: &[Vec<i32>]) -> Vec<i32> {
    let mut state = vec![0; n as usize];
    let mut st = vec![0];
    let mut head: i32 = -1;
    let mut tail: i32 = -1;
    while st.len() as i32 > 0 {
        let u = st[(st.len() as i32 - 1) as usize];
        if state[u as usize] == 0 {
            state[u as usize] = 1;
        }
        let mut next: i32 = -1;
        for e in edges {
            if e[0] != u {
                continue;
            }
            if state[e[1] as usize] == 1 {
                head = e[1];
                tail = u;
            } else if state[e[1] as usize] == 0 && next < 0 {
                next = e[1];
            }
        }
        if next >= 0 {
            st.push(next);
        } else {
            state[u as usize] = 2;
            st.pop().unwrap();
        }
    }
    let mut inside = vec![false; n as usize];
    let mut q = vec![tail];
    let mut out: Vec<i32> = vec![];
    inside[head as usize] = true;
    inside[tail as usize] = true;
    while q.len() as i32 > 0 {
        let u = q.remove(0);
        for e in edges {
            if e[1] == u && !inside[e[0] as usize] {
                inside[e[0] as usize] = true;
                q.push(e[0]);
            }
        }
    }
    for i in 0..n {
        if inside[i as usize] {
            out.push(i);
        }
    }
    out
}
```

```csharp
static List<int> NaturalLoop(int n, List<List<int>> edges)
{
    List<int> state = Enumerable.Repeat(0, n).ToList();
    var st = new List<int> { 0 };
    int head = -1;
    int tail = -1;
    while (st.Count > 0)
    {
        int u = st[st.Count - 1];
        if (state[u] == 0)
        {
            state[u] = 1;
        }
        int next = -1;
        foreach (List<int> e in edges)
        {
            if (e[0] != u)
            {
                continue;
            }
            if (state[e[1]] == 1)
            {
                head = e[1];
                tail = u;
            }
            else if (state[e[1]] == 0 && next < 0)
            {
                next = e[1];
            }
        }
        if (next >= 0)
        {
            st.Add(next);
        }
        else
        {
            state[u] = 2;
            st.RemoveAt(st.Count - 1);
        }
    }
    List<bool> inside = Enumerable.Repeat(false, n).ToList();
    var q = new List<int> { tail };
    var @out = new List<int>();
    inside[head] = true;
    inside[tail] = true;
    while (q.Count > 0)
    {
        int u = q[0];
        q.RemoveAt(0);
        foreach (List<int> e in edges)
        {
            if (e[1] == u && !inside[e[0]])
            {
                inside[e[0]] = true;
                q.Add(e[0]);
            }
        }
    }
    for (int i = 0; i < n; i++)
    {
        if (inside[i])
        {
            @out.Add(i);
        }
    }
    return @out;
}
```

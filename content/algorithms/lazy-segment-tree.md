---
name: 遅延セグメント木
category: データ構造
subcategory: 区間・累積クエリ構造
complexity: O(log n)
summary: 区間への足し算を途中の点にためておき、必要になったときだけ下へ伝える。
---

## 概要

セグメント木で区間全体に足すと、葉を全部直すことになって遅い。区間をちょうど覆う点に「ここから下は全部 +3」とメモだけ残し、下を見る用事ができたときに 2 つの子へ渡せばよい。後回しにできる仕事は後回しにする、という考え。

## 仕組み

1. 区間をちょうど覆う点で止まり、値を直してメモを残す
2. その下を見るときは、先にメモを子へ渡す
3. 質問も、同じようにメモを渡しながら下りる

## 特性・トレードオフ

- **計算量**: 更新も質問も O(log n)
- **応用**: 足し算・上書き・掛け算など、まとめられる操作なら使える
- **メモの順番**: 複数の操作をためるときは、合わせ方の順に注意する

## 実装例

`rangeAddMax([2,1,3,4,0,5,1,2],[[0,5,3],[2,7,1]],[3,6])` の結果は `8`(図と同じ入力)。

```python
def push(top: list[int], memo: list[int], v: int) -> None:
    for c in range(2 * v, 2 * v + 1 + 1):
        top[c] += memo[v]
        memo[c] += memo[v]
    memo[v] = 0


def add(top: list[int], memo: list[int], v: int, lo: int, hi: int, l: int, r: int, x: int) -> None:
    if r <= lo or hi <= l:
        return
    if l <= lo and hi <= r:
        top[v] += x
        memo[v] += x
        return
    push(top, memo, v)
    mid = (lo + hi) // 2
    add(top, memo, 2 * v, lo, mid, l, r, x)
    add(top, memo, 2 * v + 1, mid, hi, l, r, x)
    top[v] = max(top[2 * v], top[2 * v + 1])


def query(top: list[int], memo: list[int], v: int, lo: int, hi: int, l: int, r: int) -> int:
    if r <= lo or hi <= l:
        return -10**9
    if l <= lo and hi <= r:
        return top[v]
    push(top, memo, v)
    mid = (lo + hi) // 2
    return max(query(top, memo, 2 * v, lo, mid, l, r), query(top, memo, 2 * v + 1, mid, hi, l, r))


def range_add_max(a: list[int], adds: list[list[int]], ask: list[int]) -> int:
    n = len(a)
    top = [0] * (2 * n)
    memo = [0] * (2 * n)
    for i in range(n):
        top[n + i] = a[i]
    for v in range(n - 1, 0, -1):
        top[v] = max(top[2 * v], top[2 * v + 1])
    for l, r, x in adds:
        add(top, memo, 1, 0, n, l, r, x)
    return query(top, memo, 1, 0, n, ask[0], ask[1])
```

```typescript
function push(top: number[], memo: number[], v: number): void {
  for (let c = 2 * v; c <= 2 * v + 1; c++) {
    top[c] += memo[v];
    memo[c] += memo[v];
  }
  memo[v] = 0;
}

function add(top: number[], memo: number[], v: number, lo: number, hi: number, l: number, r: number, x: number): void {
  if (r <= lo || hi <= l) {
    return;
  }
  if (l <= lo && hi <= r) {
    top[v] += x;
    memo[v] += x;
    return;
  }
  push(top, memo, v);
  const mid = Math.floor((lo + hi) / 2);
  add(top, memo, 2 * v, lo, mid, l, r, x);
  add(top, memo, 2 * v + 1, mid, hi, l, r, x);
  top[v] = Math.max(top[2 * v], top[2 * v + 1]);
}

function query(top: number[], memo: number[], v: number, lo: number, hi: number, l: number, r: number): number {
  if (r <= lo || hi <= l) {
    return -1e9;
  }
  if (l <= lo && hi <= r) {
    return top[v];
  }
  push(top, memo, v);
  const mid = Math.floor((lo + hi) / 2);
  return Math.max(query(top, memo, 2 * v, lo, mid, l, r), query(top, memo, 2 * v + 1, mid, hi, l, r));
}

function rangeAddMax(a: number[], adds: number[][], ask: number[]): number {
  const n = a.length;
  const top = Array<number>(2 * n).fill(0);
  const memo = Array<number>(2 * n).fill(0);
  for (let i = 0; i < n; i++) {
    top[n + i] = a[i];
  }
  for (let v = n - 1; v > 0; v--) {
    top[v] = Math.max(top[2 * v], top[2 * v + 1]);
  }
  for (const [l, r, x] of adds) {
    add(top, memo, 1, 0, n, l, r, x);
  }
  return query(top, memo, 1, 0, n, ask[0], ask[1]);
}
```

```cpp
#include <algorithm>
#include <vector>

void push(std::vector<int>& top, std::vector<int>& memo, int v) {
    for (int c = 2 * v; c <= 2 * v + 1; c++) {
        top[c] += memo[v];
        memo[c] += memo[v];
    }
    memo[v] = 0;
}

void add(std::vector<int>& top, std::vector<int>& memo, int v, int lo, int hi, int l, int r, int x) {
    if (r <= lo || hi <= l) {
        return;
    }
    if (l <= lo && hi <= r) {
        top[v] += x;
        memo[v] += x;
        return;
    }
    push(top, memo, v);
    int mid = (lo + hi) / 2;
    add(top, memo, 2 * v, lo, mid, l, r, x);
    add(top, memo, 2 * v + 1, mid, hi, l, r, x);
    top[v] = std::max(top[2 * v], top[2 * v + 1]);
}

int query(std::vector<int>& top, std::vector<int>& memo, int v, int lo, int hi, int l, int r) {
    if (r <= lo || hi <= l) {
        return -1000000000;
    }
    if (l <= lo && hi <= r) {
        return top[v];
    }
    push(top, memo, v);
    int mid = (lo + hi) / 2;
    return std::max(query(top, memo, 2 * v, lo, mid, l, r), query(top, memo, 2 * v + 1, mid, hi, l, r));
}

int rangeAddMax(const std::vector<int>& a, const std::vector<std::vector<int>>& adds, const std::vector<int>& ask) {
    int n = (int)a.size();
    std::vector<int> top(2 * n, 0);
    std::vector<int> memo(2 * n, 0);
    for (int i = 0; i < n; i++) {
        top[n + i] = a[i];
    }
    for (int v = n - 1; v > 0; v--) {
        top[v] = std::max(top[2 * v], top[2 * v + 1]);
    }
    for (const auto& item : adds) {
        int l = item[0], r = item[1], x = item[2];
        add(top, memo, 1, 0, n, l, r, x);
    }
    return query(top, memo, 1, 0, n, ask[0], ask[1]);
}
```

```rust
fn push(top: &mut Vec<i32>, memo: &mut Vec<i32>, v: i32) {
    for c in 2 * v..=2 * v + 1 {
        top[c as usize] += memo[v as usize];
        memo[c as usize] += memo[v as usize];
    }
    memo[v as usize] = 0;
}

fn add(top: &mut Vec<i32>, memo: &mut Vec<i32>, v: i32, lo: i32, hi: i32, l: i32, r: i32, x: i32) {
    if r <= lo || hi <= l {
        return;
    }
    if l <= lo && hi <= r {
        top[v as usize] += x;
        memo[v as usize] += x;
        return;
    }
    push(top, memo, v);
    let mid = (lo + hi) / 2;
    add(top, memo, 2 * v, lo, mid, l, r, x);
    add(top, memo, 2 * v + 1, mid, hi, l, r, x);
    top[v as usize] = top[(2 * v) as usize].max(top[(2 * v + 1) as usize]);
}

fn query(top: &mut Vec<i32>, memo: &mut Vec<i32>, v: i32, lo: i32, hi: i32, l: i32, r: i32) -> i32 {
    if r <= lo || hi <= l {
        return -1_000_000_000;
    }
    if l <= lo && hi <= r {
        return top[v as usize];
    }
    push(top, memo, v);
    let mid = (lo + hi) / 2;
    query(top, memo, 2 * v, lo, mid, l, r).max(query(top, memo, 2 * v + 1, mid, hi, l, r))
}

fn range_add_max(a: &[i32], adds: &[Vec<i32>], ask: &[i32]) -> i32 {
    let n = a.len() as i32;
    let mut top = vec![0; (2 * n) as usize];
    let mut memo = vec![0; (2 * n) as usize];
    for i in 0..n {
        top[(n + i) as usize] = a[i as usize];
    }
    for v in (1..=n - 1).rev() {
        top[v as usize] = top[(2 * v) as usize].max(top[(2 * v + 1) as usize]);
    }
    for item in adds {
        let (l, r, x) = (item[0], item[1], item[2]);
        add(&mut top, &mut memo, 1, 0, n, l, r, x);
    }
    query(&mut top, &mut memo, 1, 0, n, ask[0], ask[1])
}
```

```csharp
static void Push(List<int> top, List<int> memo, int v)
{
    for (int c = 2 * v; c <= 2 * v + 1; c++)
    {
        top[c] += memo[v];
        memo[c] += memo[v];
    }
    memo[v] = 0;
}

static void Add(List<int> top, List<int> memo, int v, int lo, int hi, int l, int r, int x)
{
    if (r <= lo || hi <= l)
    {
        return;
    }
    if (l <= lo && hi <= r)
    {
        top[v] += x;
        memo[v] += x;
        return;
    }
    Push(top, memo, v);
    int mid = (lo + hi) / 2;
    Add(top, memo, 2 * v, lo, mid, l, r, x);
    Add(top, memo, 2 * v + 1, mid, hi, l, r, x);
    top[v] = Math.Max(top[2 * v], top[2 * v + 1]);
}

static int Query(List<int> top, List<int> memo, int v, int lo, int hi, int l, int r)
{
    if (r <= lo || hi <= l)
    {
        return -1_000_000_000;
    }
    if (l <= lo && hi <= r)
    {
        return top[v];
    }
    Push(top, memo, v);
    int mid = (lo + hi) / 2;
    return Math.Max(Query(top, memo, 2 * v, lo, mid, l, r), Query(top, memo, 2 * v + 1, mid, hi, l, r));
}

static int RangeAddMax(List<int> a, List<List<int>> adds, List<int> ask)
{
    int n = a.Count;
    List<int> top = Enumerable.Repeat(0, 2 * n).ToList();
    List<int> memo = Enumerable.Repeat(0, 2 * n).ToList();
    for (int i = 0; i < n; i++)
    {
        top[n + i] = a[i];
    }
    for (int v = n - 1; v > 0; v--)
    {
        top[v] = Math.Max(top[2 * v], top[2 * v + 1]);
    }
    foreach (var item in adds)
    {
        int l = item[0], r = item[1], x = item[2];
        Add(top, memo, 1, 0, n, l, r, x);
    }
    return Query(top, memo, 1, 0, n, ask[0], ask[1]);
}
```

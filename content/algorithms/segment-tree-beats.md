---
name: セグメント木ビーツ
category: データ構造
subcategory: 区間・累積クエリ構造
complexity: O(log² n)(ならし)
summary: 「この範囲を、x より大きければ x にする」という命令を、節ごとに最大と 2 番目の大きさを覚えて速く行うセグメント木。
---

## 概要

範囲を x 以下に切りそろえる命令は、どの数が変わるかが値によるので、まとめて行えないと思われていた。2016 年、中国の競技者の吉如一は、2 番目に大きい値より x が大きければ、変わるのは最大の数だけだと気づいた。合計も「個数 × 差」で直せる。名前は日本のアニメから付けられた。

## 仕組み

1. 節ごとに、最大・2 番目・最大の個数・合計を覚える
2. x が最大以上なら、何もしない
3. x が 2 番目より大きければ、合計から (最大 − x) × 個数 を引くだけ
4. そうでなければ、子へ進む

## 特性・トレードオフ

- **速い理由**: 子へ進むたびに、値の種類が減っていく

## 実装例

`beats([5,2,7,4,9,1,6,8],[[0,8,7],[2,6,4],[0,4,5],[4,8,6],[0,8,3]])` の結果は `[39,33,33,32,21]`(図と同じ入力)。

```python
def pull(v: int, top: list[int], next_: list[int], many: list[int], all: list[int]) -> None:
    a = 2 * v
    b = 2 * v + 1
    all[v] = all[a] + all[b]
    top[v] = max(top[a], top[b])
    many[v] = 0
    next_[v] = max(next_[a], next_[b])
    if top[a] == top[v]:
        many[v] += many[a]
    else:
        next_[v] = max(next_[v], top[a])
    if top[b] == top[v]:
        many[v] += many[b]
    else:
        next_[v] = max(next_[v], top[b])


def cap(v: int, x: int, top: list[int], many: list[int], all: list[int]) -> None:
    if x >= top[v]:
        return
    all[v] -= (top[v] - x) * many[v]
    top[v] = x


def chmin(v: int, lo: int, hi: int, l: int, r: int, x: int, top: list[int], next_: list[int], many: list[int], all: list[int], hit: list[int], seen: list[int]) -> None:
    if hi <= l or r <= lo or top[v] <= x:
        return
    seen.append(v)
    if l <= lo and hi <= r and next_[v] < x:
        cap(v, x, top, many, all)
        hit.append(v)
        return
    # 上でまとめて直した分を、子へ伝える
    cap(2 * v, top[v], top, many, all)
    cap(2 * v + 1, top[v], top, many, all)
    mid = (lo + hi) // 2
    chmin(2 * v, lo, mid, l, r, x, top, next_, many, all, hit, seen)
    chmin(2 * v + 1, mid, hi, l, r, x, top, next_, many, all, hit, seen)
    pull(v, top, next_, many, all)


def beats(a: list[int], ops: list[list[int]]) -> list[int]:
    n = len(a)
    top = [0] * (2 * n)
    next_ = [-1] * (2 * n)
    many = [1] * (2 * n)
    all = [0] * (2 * n)
    out: list[int] = []
    for i in range(n):
        top[i + n] = a[i]
        all[i + n] = a[i]
    for v in range(n - 1, 0, -1):
        pull(v, top, next_, many, all)
    for l, r, x in ops:
        hit: list[int] = []
        seen: list[int] = []
        chmin(1, 0, n, l, r, x, top, next_, many, all, hit, seen)
        out.append(all[1])
    return out
```

```typescript
function pull(v: number, top: number[], next: number[], many: number[], all: number[]): void {
  const a = 2 * v;
  const b = 2 * v + 1;
  all[v] = all[a] + all[b];
  top[v] = Math.max(top[a], top[b]);
  many[v] = 0;
  next[v] = Math.max(next[a], next[b]);
  if (top[a] === top[v]) {
    many[v] += many[a];
  } else {
    next[v] = Math.max(next[v], top[a]);
  }
  if (top[b] === top[v]) {
    many[v] += many[b];
  } else {
    next[v] = Math.max(next[v], top[b]);
  }
}

function cap(v: number, x: number, top: number[], many: number[], all: number[]): void {
  if (x >= top[v]) {
    return;
  }
  all[v] -= (top[v] - x) * many[v];
  top[v] = x;
}

function chmin(v: number, lo: number, hi: number, l: number, r: number, x: number, top: number[], next: number[], many: number[], all: number[], hit: number[], seen: number[]): void {
  if (hi <= l || r <= lo || top[v] <= x) {
    return;
  }
  seen.push(v);
  if (l <= lo && hi <= r && next[v] < x) {
    cap(v, x, top, many, all);
    hit.push(v);
    return;
  }
  // 上でまとめて直した分を、子へ伝える
  cap(2 * v, top[v], top, many, all);
  cap(2 * v + 1, top[v], top, many, all);
  const mid = Math.floor((lo + hi) / 2);
  chmin(2 * v, lo, mid, l, r, x, top, next, many, all, hit, seen);
  chmin(2 * v + 1, mid, hi, l, r, x, top, next, many, all, hit, seen);
  pull(v, top, next, many, all);
}

function beats(a: number[], ops: number[][]): number[] {
  const n = a.length;
  const top = Array<number>(2 * n).fill(0);
  const next = Array<number>(2 * n).fill(-1);
  const many = Array<number>(2 * n).fill(1);
  const all = Array<number>(2 * n).fill(0);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    top[i + n] = a[i];
    all[i + n] = a[i];
  }
  for (let v = n - 1; v > 0; v--) {
    pull(v, top, next, many, all);
  }
  for (const [l, r, x] of ops) {
    const hit: number[] = [];
    const seen: number[] = [];
    chmin(1, 0, n, l, r, x, top, next, many, all, hit, seen);
    out.push(all[1]);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

void pull(int v, std::vector<int>& top, std::vector<int>& next, std::vector<int>& many, std::vector<int>& all) {
    int a = 2 * v;
    int b = 2 * v + 1;
    all[v] = all[a] + all[b];
    top[v] = std::max(top[a], top[b]);
    many[v] = 0;
    next[v] = std::max(next[a], next[b]);
    if (top[a] == top[v]) {
        many[v] += many[a];
    } else {
        next[v] = std::max(next[v], top[a]);
    }
    if (top[b] == top[v]) {
        many[v] += many[b];
    } else {
        next[v] = std::max(next[v], top[b]);
    }
}

void cap(int v, int x, std::vector<int>& top, const std::vector<int>& many, std::vector<int>& all) {
    if (x >= top[v]) {
        return;
    }
    all[v] -= (top[v] - x) * many[v];
    top[v] = x;
}

void chmin(int v, int lo, int hi, int l, int r, int x, std::vector<int>& top, std::vector<int>& next, std::vector<int>& many, std::vector<int>& all, std::vector<int>& hit, std::vector<int>& seen) {
    if (hi <= l || r <= lo || top[v] <= x) {
        return;
    }
    seen.push_back(v);
    if (l <= lo && hi <= r && next[v] < x) {
        cap(v, x, top, many, all);
        hit.push_back(v);
        return;
    }
    // 上でまとめて直した分を、子へ伝える
    cap(2 * v, top[v], top, many, all);
    cap(2 * v + 1, top[v], top, many, all);
    int mid = (lo + hi) / 2;
    chmin(2 * v, lo, mid, l, r, x, top, next, many, all, hit, seen);
    chmin(2 * v + 1, mid, hi, l, r, x, top, next, many, all, hit, seen);
    pull(v, top, next, many, all);
}

std::vector<int> beats(const std::vector<int>& a, const std::vector<std::vector<int>>& ops) {
    int n = (int)a.size();
    std::vector<int> top(2 * n, 0);
    std::vector<int> next(2 * n, -1);
    std::vector<int> many(2 * n, 1);
    std::vector<int> all(2 * n, 0);
    std::vector<int> out;
    for (int i = 0; i < n; i++) {
        top[i + n] = a[i];
        all[i + n] = a[i];
    }
    for (int v = n - 1; v > 0; v--) {
        pull(v, top, next, many, all);
    }
    for (const auto& item : ops) {
        int l = item[0], r = item[1], x = item[2];
        std::vector<int> hit;
        std::vector<int> seen;
        chmin(1, 0, n, l, r, x, top, next, many, all, hit, seen);
        out.push_back(all[1]);
    }
    return out;
}
```

```rust
fn pull(v: i32, top: &mut Vec<i32>, next: &mut Vec<i32>, many: &mut Vec<i32>, all: &mut Vec<i32>) {
    let a = 2 * v;
    let b = 2 * v + 1;
    all[v as usize] = all[a as usize] + all[b as usize];
    top[v as usize] = top[a as usize].max(top[b as usize]);
    many[v as usize] = 0;
    next[v as usize] = next[a as usize].max(next[b as usize]);
    if top[a as usize] == top[v as usize] {
        many[v as usize] += many[a as usize];
    } else {
        next[v as usize] = next[v as usize].max(top[a as usize]);
    }
    if top[b as usize] == top[v as usize] {
        many[v as usize] += many[b as usize];
    } else {
        next[v as usize] = next[v as usize].max(top[b as usize]);
    }
}

fn cap(v: i32, x: i32, top: &mut Vec<i32>, many: &[i32], all: &mut Vec<i32>) {
    if x >= top[v as usize] {
        return;
    }
    all[v as usize] -= (top[v as usize] - x) * many[v as usize];
    top[v as usize] = x;
}

fn chmin(v: i32, lo: i32, hi: i32, l: i32, r: i32, x: i32, top: &mut Vec<i32>, next: &mut Vec<i32>, many: &mut Vec<i32>, all: &mut Vec<i32>, hit: &mut Vec<i32>, seen: &mut Vec<i32>) {
    if hi <= l || r <= lo || top[v as usize] <= x {
        return;
    }
    seen.push(v);
    if l <= lo && hi <= r && next[v as usize] < x {
        cap(v, x, top, many, all);
        hit.push(v);
        return;
    }
    // 上でまとめて直した分を、子へ伝える
    let x_now = top[v as usize];
    cap(2 * v, x_now, top, many, all);
    let x_now = top[v as usize];
    cap(2 * v + 1, x_now, top, many, all);
    let mid = (lo + hi) / 2;
    chmin(2 * v, lo, mid, l, r, x, top, next, many, all, hit, seen);
    chmin(2 * v + 1, mid, hi, l, r, x, top, next, many, all, hit, seen);
    pull(v, top, next, many, all);
}

fn beats(a: &[i32], ops: &[Vec<i32>]) -> Vec<i32> {
    let n = a.len() as i32;
    let mut top = vec![0; (2 * n) as usize];
    let mut next = vec![-1; (2 * n) as usize];
    let mut many = vec![1; (2 * n) as usize];
    let mut all = vec![0; (2 * n) as usize];
    let mut out: Vec<i32> = vec![];
    for i in 0..n {
        top[(i + n) as usize] = a[i as usize];
        all[(i + n) as usize] = a[i as usize];
    }
    for v in (1..=n - 1).rev() {
        pull(v, &mut top, &mut next, &mut many, &mut all);
    }
    for item in ops {
        let (l, r, x) = (item[0], item[1], item[2]);
        let mut hit: Vec<i32> = vec![];
        let mut seen: Vec<i32> = vec![];
        chmin(1, 0, n, l, r, x, &mut top, &mut next, &mut many, &mut all, &mut hit, &mut seen);
        out.push(all[1]);
    }
    out
}
```

```csharp
static void Pull(int v, List<int> top, List<int> next, List<int> many, List<int> all)
{
    int a = 2 * v;
    int b = 2 * v + 1;
    all[v] = all[a] + all[b];
    top[v] = Math.Max(top[a], top[b]);
    many[v] = 0;
    next[v] = Math.Max(next[a], next[b]);
    if (top[a] == top[v])
    {
        many[v] += many[a];
    }
    else
    {
        next[v] = Math.Max(next[v], top[a]);
    }
    if (top[b] == top[v])
    {
        many[v] += many[b];
    }
    else
    {
        next[v] = Math.Max(next[v], top[b]);
    }
}

static void Cap(int v, int x, List<int> top, List<int> many, List<int> all)
{
    if (x >= top[v])
    {
        return;
    }
    all[v] -= (top[v] - x) * many[v];
    top[v] = x;
}

static void Chmin(int v, int lo, int hi, int l, int r, int x, List<int> top, List<int> next, List<int> many, List<int> all, List<int> hit, List<int> seen)
{
    if (hi <= l || r <= lo || top[v] <= x)
    {
        return;
    }
    seen.Add(v);
    if (l <= lo && hi <= r && next[v] < x)
    {
        Cap(v, x, top, many, all);
        hit.Add(v);
        return;
    }
    // 上でまとめて直した分を、子へ伝える
    Cap(2 * v, top[v], top, many, all);
    Cap(2 * v + 1, top[v], top, many, all);
    int mid = (lo + hi) / 2;
    Chmin(2 * v, lo, mid, l, r, x, top, next, many, all, hit, seen);
    Chmin(2 * v + 1, mid, hi, l, r, x, top, next, many, all, hit, seen);
    Pull(v, top, next, many, all);
}

static List<int> Beats(List<int> a, List<List<int>> ops)
{
    int n = a.Count;
    List<int> top = Enumerable.Repeat(0, 2 * n).ToList();
    List<int> next = Enumerable.Repeat(-1, 2 * n).ToList();
    List<int> many = Enumerable.Repeat(1, 2 * n).ToList();
    List<int> all = Enumerable.Repeat(0, 2 * n).ToList();
    var @out = new List<int>();
    for (int i = 0; i < n; i++)
    {
        top[i + n] = a[i];
        all[i + n] = a[i];
    }
    for (int v = n - 1; v > 0; v--)
    {
        Pull(v, top, next, many, all);
    }
    foreach (var item in ops)
    {
        int l = item[0], r = item[1], x = item[2];
        var hit = new List<int>();
        var seen = new List<int>();
        Chmin(1, 0, n, l, r, x, top, next, many, all, hit, seen);
        @out.Add(all[1]);
    }
    return @out;
}
```

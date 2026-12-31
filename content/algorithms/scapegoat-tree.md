---
name: スケープゴート木
category: データ構造
subcategory: 木構造
complexity: ならし O(log n)
summary: 偏りすぎたら、原因の部分木だけを丸ごと作り直す二分探索木。
---

## 概要

赤黒木のように点ごとの色や高さを持たず、深くなりすぎたときだけ「身代わりのヤギ」を 1 つ選んで作り直す。1 回は重くても、作り直しはめったに起きないので、ならせば速い。1989 年と 1993 年に独立に考えられた。

## 仕組み

1. ふつうの二分探索木として追加する
2. 深さが決まりを超えたら、下から上へ「子が重すぎる点」を探す
3. 見つけた部分木を、中央を根にして作り直す

## 特性・トレードオフ

- **計算量**: 追加・削除がならして O(log n)
- **長所**: 点に余分な情報を持たない
- **重すぎるの目安**: 子の大きさが、親の大きさの 2/3 を超える

## 実装例

`scapegoat([1,2,3,4,5,6,7,8,9])` の結果は `6`(図と同じ入力)。

```python
def size(left: list[int], right: list[int], v: int) -> int:
    return 0 if v < 0 else 1 + size(left, right, left[v]) + size(left, right, right[v])


def flatten(left: list[int], right: list[int], v: int, out: list[int]) -> None:
    if v < 0:
        return
    flatten(left, right, left[v], out)
    out.append(v)
    flatten(left, right, right[v], out)


def rebuild(left: list[int], right: list[int], row: list[int], lo: int, hi: int) -> int:
    if lo > hi:
        return -1
    mid = (lo + hi) // 2
    left[row[mid]] = rebuild(left, right, row, lo, mid - 1)
    right[row[mid]] = rebuild(left, right, row, mid + 1, hi)
    return row[mid]


def scapegoat(a: list[int]) -> int:
    n = len(a)
    left = [-1] * n
    right = [-1] * n
    root = 0
    deepest = 1
    for i in range(1, n):
        path: list[int] = []
        v = root
        while v >= 0:
            path.append(v)
            v = left[v] if a[i] < a[v] else right[v]
        last = path[len(path) - 1]
        if a[i] < a[last]:
            left[last] = i
        else:
            right[last] = i
        path.append(i)
        # 深さの決まり: 大きさ × (2/3)^(深さ-1) が 1 より小さいなら深すぎる
        room = i + 1.0
        for k in range(1, len(path)):
            room = room * 2 / 3
        if room < 1:
            k = len(path) - 2
            while k > 0 and 3 * size(left, right, path[k + 1]) <= 2 * size(left, right, path[k]):
                k -= 1
            row: list[int] = []
            flatten(left, right, path[k], row)
            top = rebuild(left, right, row, 0, len(row) - 1)
            if k == 0:
                root = top
            elif left[path[k - 1]] == path[k]:
                left[path[k - 1]] = top
            else:
                right[path[k - 1]] = top
    for x in a:
        v = root
        d = 1
        while a[v] != x:
            v = left[v] if x < a[v] else right[v]
            d += 1
        deepest = max(deepest, d)
    return deepest
```

```typescript
function size(left: number[], right: number[], v: number): number {
  return v < 0 ? 0 : 1 + size(left, right, left[v]) + size(left, right, right[v]);
}

function flatten(left: number[], right: number[], v: number, out: number[]): void {
  if (v < 0) {
    return;
  }
  flatten(left, right, left[v], out);
  out.push(v);
  flatten(left, right, right[v], out);
}

function rebuild(left: number[], right: number[], row: number[], lo: number, hi: number): number {
  if (lo > hi) {
    return -1;
  }
  const mid = Math.floor((lo + hi) / 2);
  left[row[mid]] = rebuild(left, right, row, lo, mid - 1);
  right[row[mid]] = rebuild(left, right, row, mid + 1, hi);
  return row[mid];
}

function scapegoat(a: number[]): number {
  const n = a.length;
  const left = Array<number>(n).fill(-1);
  const right = Array<number>(n).fill(-1);
  let root = 0;
  let deepest = 1;
  for (let i = 1; i < n; i++) {
    const path: number[] = [];
    let v = root;
    while (v >= 0) {
      path.push(v);
      v = a[i] < a[v] ? left[v] : right[v];
    }
    const last = path[path.length - 1];
    if (a[i] < a[last]) {
      left[last] = i;
    } else {
      right[last] = i;
    }
    path.push(i);
    // 深さの決まり: 大きさ × (2/3)^(深さ-1) が 1 より小さいなら深すぎる
    let room = i + 1.0;
    for (let k = 1; k < path.length; k++) {
      room = room * 2 / 3;
    }
    if (room < 1) {
      let k = path.length - 2;
      while (k > 0 && 3 * size(left, right, path[k + 1]) <= 2 * size(left, right, path[k])) {
        k--;
      }
      const row: number[] = [];
      flatten(left, right, path[k], row);
      const top = rebuild(left, right, row, 0, row.length - 1);
      if (k === 0) {
        root = top;
      } else if (left[path[k - 1]] === path[k]) {
        left[path[k - 1]] = top;
      } else {
        right[path[k - 1]] = top;
      }
    }
  }
  for (const x of a) {
    let v = root;
    let d = 1;
    while (a[v] !== x) {
      v = x < a[v] ? left[v] : right[v];
      d++;
    }
    deepest = Math.max(deepest, d);
  }
  return deepest;
}
```

```cpp
#include <algorithm>
#include <vector>

int size(const std::vector<int>& left, const std::vector<int>& right, int v) {
    return v < 0 ? 0 : 1 + size(left, right, left[v]) + size(left, right, right[v]);
}

void flatten(const std::vector<int>& left, const std::vector<int>& right, int v, std::vector<int>& out) {
    if (v < 0) {
        return;
    }
    flatten(left, right, left[v], out);
    out.push_back(v);
    flatten(left, right, right[v], out);
}

int rebuild(std::vector<int>& left, std::vector<int>& right, const std::vector<int>& row, int lo, int hi) {
    if (lo > hi) {
        return -1;
    }
    int mid = (lo + hi) / 2;
    left[row[mid]] = rebuild(left, right, row, lo, mid - 1);
    right[row[mid]] = rebuild(left, right, row, mid + 1, hi);
    return row[mid];
}

int scapegoat(const std::vector<int>& a) {
    int n = (int)a.size();
    std::vector<int> left(n, -1);
    std::vector<int> right(n, -1);
    int root = 0;
    int deepest = 1;
    for (int i = 1; i < n; i++) {
        std::vector<int> path;
        int v = root;
        while (v >= 0) {
            path.push_back(v);
            v = a[i] < a[v] ? left[v] : right[v];
        }
        int last = path[(int)path.size() - 1];
        if (a[i] < a[last]) {
            left[last] = i;
        } else {
            right[last] = i;
        }
        path.push_back(i);
        // 深さの決まり: 大きさ × (2/3)^(深さ-1) が 1 より小さいなら深すぎる
        double room = i + 1.0;
        for (int k = 1; k < (int)path.size(); k++) {
            room = room * 2 / 3;
        }
        if (room < 1) {
            int k = (int)path.size() - 2;
            while (k > 0 && 3 * size(left, right, path[k + 1]) <= 2 * size(left, right, path[k])) {
                k--;
            }
            std::vector<int> row;
            flatten(left, right, path[k], row);
            int top = rebuild(left, right, row, 0, (int)row.size() - 1);
            if (k == 0) {
                root = top;
            } else if (left[path[k - 1]] == path[k]) {
                left[path[k - 1]] = top;
            } else {
                right[path[k - 1]] = top;
            }
        }
    }
    for (int x : a) {
        int v = root;
        int d = 1;
        while (a[v] != x) {
            v = x < a[v] ? left[v] : right[v];
            d++;
        }
        deepest = std::max(deepest, d);
    }
    return deepest;
}
```

```rust
fn size(left: &[i32], right: &[i32], v: i32) -> i32 {
    if v < 0 { 0 } else { 1 + size(left, right, left[v as usize]) + size(left, right, right[v as usize]) }
}

fn flatten(left: &[i32], right: &[i32], v: i32, out: &mut Vec<i32>) {
    if v < 0 {
        return;
    }
    flatten(left, right, left[v as usize], out);
    out.push(v);
    flatten(left, right, right[v as usize], out);
}

fn rebuild(left: &mut Vec<i32>, right: &mut Vec<i32>, row: &[i32], lo: i32, hi: i32) -> i32 {
    if lo > hi {
        return -1;
    }
    let mid = (lo + hi) / 2;
    left[row[mid as usize] as usize] = rebuild(left, right, row, lo, mid - 1);
    right[row[mid as usize] as usize] = rebuild(left, right, row, mid + 1, hi);
    row[mid as usize]
}

fn scapegoat(a: &[i32]) -> i32 {
    let n = a.len() as i32;
    let mut left = vec![-1; n as usize];
    let mut right = vec![-1; n as usize];
    let mut root: i32 = 0;
    let mut deepest: i32 = 1;
    for i in 1..n {
        let mut path: Vec<i32> = vec![];
        let mut v = root;
        while v >= 0 {
            path.push(v);
            v = if a[i as usize] < a[v as usize] { left[v as usize] } else { right[v as usize] };
        }
        let last = path[(path.len() as i32 - 1) as usize];
        if a[i as usize] < a[last as usize] {
            left[last as usize] = i;
        } else {
            right[last as usize] = i;
        }
        path.push(i);
        // 深さの決まり: 大きさ × (2/3)^(深さ-1) が 1 より小さいなら深すぎる
        let mut room = i as f64 + 1.0;
        for k in 1..path.len() as i32 {
            room = room * 2.0 / 3.0;
        }
        if room < 1.0 {
            let mut k = path.len() as i32 - 2;
            while k > 0 && 3 * size(&left, &right, path[(k + 1) as usize]) <= 2 * size(&left, &right, path[k as usize]) {
                k -= 1;
            }
            let mut row: Vec<i32> = vec![];
            flatten(&left, &right, path[k as usize], &mut row);
            let top = rebuild(&mut left, &mut right, &row, 0, row.len() as i32 - 1);
            if k == 0 {
                root = top;
            } else if left[path[(k - 1) as usize] as usize] == path[k as usize] {
                left[path[(k - 1) as usize] as usize] = top;
            } else {
                right[path[(k - 1) as usize] as usize] = top;
            }
        }
    }
    for &x in a {
        let mut v = root;
        let mut d: i32 = 1;
        while a[v as usize] != x {
            v = if x < a[v as usize] { left[v as usize] } else { right[v as usize] };
            d += 1;
        }
        deepest = deepest.max(d);
    }
    deepest
}
```

```csharp
static int Size(List<int> left, List<int> right, int v)
{
    return v < 0 ? 0 : 1 + Size(left, right, left[v]) + Size(left, right, right[v]);
}

static void Flatten(List<int> left, List<int> right, int v, List<int> @out)
{
    if (v < 0)
    {
        return;
    }
    Flatten(left, right, left[v], @out);
    @out.Add(v);
    Flatten(left, right, right[v], @out);
}

static int Rebuild(List<int> left, List<int> right, List<int> row, int lo, int hi)
{
    if (lo > hi)
    {
        return -1;
    }
    int mid = (lo + hi) / 2;
    left[row[mid]] = Rebuild(left, right, row, lo, mid - 1);
    right[row[mid]] = Rebuild(left, right, row, mid + 1, hi);
    return row[mid];
}

static int Scapegoat(List<int> a)
{
    int n = a.Count;
    List<int> left = Enumerable.Repeat(-1, n).ToList();
    List<int> right = Enumerable.Repeat(-1, n).ToList();
    int root = 0;
    int deepest = 1;
    for (int i = 1; i < n; i++)
    {
        var path = new List<int>();
        int v = root;
        while (v >= 0)
        {
            path.Add(v);
            v = a[i] < a[v] ? left[v] : right[v];
        }
        int last = path[path.Count - 1];
        if (a[i] < a[last])
        {
            left[last] = i;
        }
        else
        {
            right[last] = i;
        }
        path.Add(i);
        // 深さの決まり: 大きさ × (2/3)^(深さ-1) が 1 より小さいなら深すぎる
        double room = i + 1.0;
        for (int k = 1; k < path.Count; k++)
        {
            room = room * 2 / 3;
        }
        if (room < 1)
        {
            int k = path.Count - 2;
            while (k > 0 && 3 * Size(left, right, path[k + 1]) <= 2 * Size(left, right, path[k]))
            {
                k--;
            }
            var row = new List<int>();
            Flatten(left, right, path[k], row);
            int top = Rebuild(left, right, row, 0, row.Count - 1);
            if (k == 0)
            {
                root = top;
            }
            else if (left[path[k - 1]] == path[k])
            {
                left[path[k - 1]] = top;
            }
            else
            {
                right[path[k - 1]] = top;
            }
        }
    }
    foreach (int x in a)
    {
        int v = root;
        int d = 1;
        while (a[v] != x)
        {
            v = x < a[v] ? left[v] : right[v];
            d++;
        }
        deepest = Math.Max(deepest, d);
    }
    return deepest;
}
```

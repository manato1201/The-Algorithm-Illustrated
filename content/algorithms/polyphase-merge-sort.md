---
name: 多相マージソート
category: ソート
subcategory: 比較ベース
complexity: O(n log n)
summary: テープ 3 本で、空きテープを作らずに混ぜ続けるソート。列の数をフィボナッチ数にする。
---

## 概要

磁気テープの時代、混ぜた結果をまた分けて戻す手間が大きかった。列の本数を 2 本のテープにフィボナッチ数で配ると、片方が空になるたびに役割を回すだけで混ぜ続けられ、分け直しが要らない。

## 仕組み

1. 列の本数が隣り合うフィボナッチ数になるように、2 本のテープに配る
2. 両方のテープから 1 列ずつ取って混ぜ、空のテープに書く
3. 片方が空になったら、そこを次の書き先にする
4. 列が 1 本になるまで続ける

## 特性・トレードオフ

- **なぜフィボナッチ数か**: 5 と 3 を混ぜると 3 と 2 が残り、いつも 1 本だけが先に空になる
- **足りないとき**: 空の列(ダミー)を足して数を合わせる
- **いま**: テープは減ったが、並列の読み書きの割り当てに考え方が残る

## 実装例

`polyphaseMerge([[3,8],[1,9],[2,7],[5,6],[4,10]])` の結果は `[1,2,3,4,5,6,7,8,9,10]`(図と同じ入力)。

```python
def merge_two(x: list[int], y: list[int]) -> list[int]:
    out: list[int] = []
    i = 0
    j = 0
    while i < len(x) or j < len(y):
        if j >= len(y) or i < len(x) and x[i] <= y[j]:
            out.append(x[i])
            i += 1
        else:
            out.append(y[j])
            j += 1
    return out


def polyphase_merge(runs: list[list[int]]) -> list[int]:
    # 本数に合う、隣り合うフィボナッチ数 big, small を探す
    big = 1
    small = 0
    while big + small < len(runs):
        next_ = big + small
        small = big
        big = next_
    a: list[list[int]] = []
    b: list[list[int]] = []
    c: list[list[int]] = []
    for i in range(len(runs)):
        if i < big:
            a.append(runs[i])
        else:
            b.append(runs[i])
    while len(a) + len(b) < big + small:
        b.append([])
    while len(a) + len(b) > 1:
        x = a.pop(0)
        y = b.pop(0)
        c.append(merge_two(x, y))
        if len(b) == 0:
            # 空になったテープを、次の書き先にする
            b = a
            a = c
            c = []
            if len(a) < len(b):
                t = a
                a = b
                b = t
    return a[0] if len(a) > 0 else b[0]
```

```typescript
function mergeTwo(x: number[], y: number[]): number[] {
  const out: number[] = [];
  let i = 0;
  let j = 0;
  while (i < x.length || j < y.length) {
    if (j >= y.length || i < x.length && x[i] <= y[j]) {
      out.push(x[i]);
      i++;
    } else {
      out.push(y[j]);
      j++;
    }
  }
  return out;
}

function polyphaseMerge(runs: number[][]): number[] {
  // 本数に合う、隣り合うフィボナッチ数 big, small を探す
  let big = 1;
  let small = 0;
  while (big + small < runs.length) {
    const next = big + small;
    small = big;
    big = next;
  }
  let a: number[][] = [];
  let b: number[][] = [];
  let c: number[][] = [];
  for (let i = 0; i < runs.length; i++) {
    if (i < big) {
      a.push(runs[i]);
    } else {
      b.push(runs[i]);
    }
  }
  while (a.length + b.length < big + small) {
    b.push([]);
  }
  while (a.length + b.length > 1) {
    const x = a.shift()!;
    const y = b.shift()!;
    c.push(mergeTwo(x, y));
    if (b.length === 0) {
      // 空になったテープを、次の書き先にする
      b = a;
      a = c;
      c = [];
      if (a.length < b.length) {
        const t = a;
        a = b;
        b = t;
      }
    }
  }
  return a.length > 0 ? a[0] : b[0];
}
```

```cpp
#include <vector>

std::vector<int> mergeTwo(const std::vector<int>& x, const std::vector<int>& y) {
    std::vector<int> out;
    int i = 0;
    int j = 0;
    while (i < (int)x.size() || j < (int)y.size()) {
        if (j >= (int)y.size() || i < (int)x.size() && x[i] <= y[j]) {
            out.push_back(x[i]);
            i++;
        } else {
            out.push_back(y[j]);
            j++;
        }
    }
    return out;
}

std::vector<int> polyphaseMerge(const std::vector<std::vector<int>>& runs) {
    // 本数に合う、隣り合うフィボナッチ数 big, small を探す
    int big = 1;
    int small_ = 0;
    while (big + small_ < (int)runs.size()) {
        int next = big + small_;
        small_ = big;
        big = next;
    }
    std::vector<std::vector<int>> a;
    std::vector<std::vector<int>> b;
    std::vector<std::vector<int>> c;
    for (int i = 0; i < (int)runs.size(); i++) {
        if (i < big) {
            a.push_back(runs[i]);
        } else {
            b.push_back(runs[i]);
        }
    }
    while ((int)a.size() + (int)b.size() < big + small_) {
        b.push_back(std::vector<int>{});
    }
    while ((int)a.size() + (int)b.size() > 1) {
        std::vector<int> x = a.front();
        a.erase(a.begin());
        std::vector<int> y = b.front();
        b.erase(b.begin());
        c.push_back(mergeTwo(x, y));
        if ((int)b.size() == 0) {
            // 空になったテープを、次の書き先にする
            b = a;
            a = c;
            c = std::vector<std::vector<int>>{};
            if ((int)a.size() < (int)b.size()) {
                std::vector<std::vector<int>> t = a;
                a = b;
                b = t;
            }
        }
    }
    return (int)a.size() > 0 ? a[0] : b[0];
}
```

```rust
fn merge_two(x: &[i32], y: &[i32]) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let mut i: i32 = 0;
    let mut j: i32 = 0;
    while i < x.len() as i32 || j < y.len() as i32 {
        if j >= y.len() as i32 || i < x.len() as i32 && x[i as usize] <= y[j as usize] {
            out.push(x[i as usize]);
            i += 1;
        } else {
            out.push(y[j as usize]);
            j += 1;
        }
    }
    out
}

fn polyphase_merge(runs: &[Vec<i32>]) -> Vec<i32> {
    // 本数に合う、隣り合うフィボナッチ数 big, small を探す
    let mut big: i32 = 1;
    let mut small: i32 = 0;
    while big + small < runs.len() as i32 {
        let next = big + small;
        small = big;
        big = next;
    }
    let mut a: Vec<Vec<i32>> = vec![];
    let mut b: Vec<Vec<i32>> = vec![];
    let mut c: Vec<Vec<i32>> = vec![];
    for i in 0..runs.len() as i32 {
        if i < big {
            a.push(runs[i as usize].clone());
        } else {
            b.push(runs[i as usize].clone());
        }
    }
    while (a.len() as i32 + b.len() as i32) < big + small {
        b.push(vec![]);
    }
    while a.len() as i32 + b.len() as i32 > 1 {
        let x = a.remove(0);
        let y = b.remove(0);
        c.push(merge_two(&x, &y));
        if b.len() as i32 == 0 {
            // 空になったテープを、次の書き先にする
            b = a.clone();
            a = c.clone();
            c = vec![];
            if (a.len() as i32) < b.len() as i32 {
                let t = a.clone();
                a = b.clone();
                b = t.clone();
            }
        }
    }
    if a.len() as i32 > 0 { a[0].clone() } else { b[0].clone() }
}
```

```csharp
static List<int> MergeTwo(List<int> x, List<int> y)
{
    var @out = new List<int>();
    int i = 0;
    int j = 0;
    while (i < x.Count || j < y.Count)
    {
        if (j >= y.Count || i < x.Count && x[i] <= y[j])
        {
            @out.Add(x[i]);
            i++;
        }
        else
        {
            @out.Add(y[j]);
            j++;
        }
    }
    return @out;
}

static List<int> PolyphaseMerge(List<List<int>> runs)
{
    // 本数に合う、隣り合うフィボナッチ数 big, small を探す
    int big = 1;
    int small = 0;
    while (big + small < runs.Count)
    {
        int next = big + small;
        small = big;
        big = next;
    }
    var a = new List<List<int>>();
    var b = new List<List<int>>();
    var c = new List<List<int>>();
    for (int i = 0; i < runs.Count; i++)
    {
        if (i < big)
        {
            a.Add(runs[i]);
        }
        else
        {
            b.Add(runs[i]);
        }
    }
    while (a.Count + b.Count < big + small)
    {
        b.Add(new List<int>());
    }
    while (a.Count + b.Count > 1)
    {
        List<int> x = a[0];
        a.RemoveAt(0);
        List<int> y = b[0];
        b.RemoveAt(0);
        c.Add(MergeTwo(x, y));
        if (b.Count == 0)
        {
            // 空になったテープを、次の書き先にする
            b = a;
            a = c;
            c = new List<List<int>>();
            if (a.Count < b.Count)
            {
                List<List<int>> t = a;
                a = b;
                b = t;
            }
        }
    }
    return a.Count > 0 ? a[0] : b[0];
}
```

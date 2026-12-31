---
name: ユークリッドリズム
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(n)
summary: 決まった数の音を、できるだけ等しい間隔で並べる。互除法と同じ手順で、世界中のリズムが現れる。
---

## 概要

2003 年、ビョルクルンドは、実験装置の中で信号をできるだけ均等に配る方法を考えた。2005 年、トゥーサンは、この手順がユークリッドの互除法と同じ形をしていて、しかもキューバのトレシージョ(3 と 8)など、世界の伝統のリズムを次々に生み出すことを見つけた。

## 仕組み

1. 音の数だけの「1」の組と、残りの「0」の組を作る
2. 少ない方の組を、多い方の後ろに 1 つずつ付ける
3. 余りの組が 1 つ以下になるまでくり返す

## 特性・トレードオフ

- **例**: E(3, 8) はトレシージョ、E(5, 8) はシンキージョ
- **使いどころ**: シーケンサーのリズム作り

## 実装例

`bjorklund(5,13)` の結果は `[1,0,0,1,0,1,0,0,1,0,1,0,0]`(図と同じ入力)。

```python
def bjorklund(hits: int, steps: int) -> list[int]:
    a: list[list[int]] = []
    b: list[list[int]] = []
    for i in range(steps):
        if i < hits:
            a.append([1])
        else:
            b.append([0])
    while len(b) > 1:
        n = min(len(a), len(b))
        next_: list[list[int]] = []
        rest: list[list[int]] = []
        for i in range(n):
            g = a[i][:]
            for v in b[i]:
                g.append(v)
            next_.append(g)
        for i in range(n, len(a)):
            rest.append(a[i])
        for i in range(n, len(b)):
            rest.append(b[i])
        a = next_
        b = rest
    out: list[int] = []
    for g in a:
        for v in g:
            out.append(v)
    for g in b:
        for v in g:
            out.append(v)
    return out
```

```typescript
function bjorklund(hits: number, steps: number): number[] {
  let a: number[][] = [];
  let b: number[][] = [];
  for (let i = 0; i < steps; i++) {
    if (i < hits) {
      a.push([1]);
    } else {
      b.push([0]);
    }
  }
  while (b.length > 1) {
    const n = Math.min(a.length, b.length);
    const next: number[][] = [];
    const rest: number[][] = [];
    for (let i = 0; i < n; i++) {
      const g = [...a[i]];
      for (const v of b[i]) {
        g.push(v);
      }
      next.push(g);
    }
    for (let i = n; i < a.length; i++) {
      rest.push(a[i]);
    }
    for (let i = n; i < b.length; i++) {
      rest.push(b[i]);
    }
    a = next;
    b = rest;
  }
  const out: number[] = [];
  for (const g of a) {
    for (const v of g) {
      out.push(v);
    }
  }
  for (const g of b) {
    for (const v of g) {
      out.push(v);
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> bjorklund(int hits, int steps) {
    std::vector<std::vector<int>> a;
    std::vector<std::vector<int>> b;
    for (int i = 0; i < steps; i++) {
        if (i < hits) {
            a.push_back(std::vector<int>{1});
        } else {
            b.push_back(std::vector<int>{0});
        }
    }
    while ((int)b.size() > 1) {
        int n = std::min((int)a.size(), (int)b.size());
        std::vector<std::vector<int>> next;
        std::vector<std::vector<int>> rest;
        for (int i = 0; i < n; i++) {
            std::vector<int> g = a[i];
            for (int v : b[i]) {
                g.push_back(v);
            }
            next.push_back(g);
        }
        for (int i = n; i < (int)a.size(); i++) {
            rest.push_back(a[i]);
        }
        for (int i = n; i < (int)b.size(); i++) {
            rest.push_back(b[i]);
        }
        a = next;
        b = rest;
    }
    std::vector<int> out;
    for (const std::vector<int>& g : a) {
        for (int v : g) {
            out.push_back(v);
        }
    }
    for (const std::vector<int>& g : b) {
        for (int v : g) {
            out.push_back(v);
        }
    }
    return out;
}
```

```rust
fn bjorklund(hits: i32, steps: i32) -> Vec<i32> {
    let mut a: Vec<Vec<i32>> = vec![];
    let mut b: Vec<Vec<i32>> = vec![];
    for i in 0..steps {
        if i < hits {
            a.push(vec![1]);
        } else {
            b.push(vec![0]);
        }
    }
    while b.len() as i32 > 1 {
        let n = (a.len() as i32).min(b.len() as i32);
        let mut next: Vec<Vec<i32>> = vec![];
        let mut rest: Vec<Vec<i32>> = vec![];
        for i in 0..n {
            let mut g = a[i as usize].clone();
            for &v in &b[i as usize] {
                g.push(v);
            }
            next.push(g.clone());
        }
        for i in n..a.len() as i32 {
            rest.push(a[i as usize].clone());
        }
        for i in n..b.len() as i32 {
            rest.push(b[i as usize].clone());
        }
        a = next.clone();
        b = rest.clone();
    }
    let mut out: Vec<i32> = vec![];
    for g in &a {
        for &v in g {
            out.push(v);
        }
    }
    for g in &b {
        for &v in g {
            out.push(v);
        }
    }
    out
}
```

```csharp
static List<int> Bjorklund(int hits, int steps)
{
    var a = new List<List<int>>();
    var b = new List<List<int>>();
    for (int i = 0; i < steps; i++)
    {
        if (i < hits)
        {
            a.Add(new List<int> { 1 });
        }
        else
        {
            b.Add(new List<int> { 0 });
        }
    }
    while (b.Count > 1)
    {
        int n = Math.Min(a.Count, b.Count);
        var next = new List<List<int>>();
        var rest = new List<List<int>>();
        for (int i = 0; i < n; i++)
        {
            var g = new List<int>(a[i]);
            foreach (int v in b[i])
            {
                g.Add(v);
            }
            next.Add(g);
        }
        for (int i = n; i < a.Count; i++)
        {
            rest.Add(a[i]);
        }
        for (int i = n; i < b.Count; i++)
        {
            rest.Add(b[i]);
        }
        a = next;
        b = rest;
    }
    var @out = new List<int>();
    foreach (List<int> g in a)
    {
        foreach (int v in g)
        {
            @out.Add(v);
        }
    }
    foreach (List<int> g in b)
    {
        foreach (int v in g)
        {
            @out.Add(v);
        }
    }
    return @out;
}
```

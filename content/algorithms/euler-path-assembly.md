---
name: オイラー路によるアセンブリ
category: バイオインフォマティクス
subcategory: ゲノムアセンブリ
complexity: O(断片の数)
summary: 断片を矢印とみなして全部を 1 回ずつ通る道を求め、くり返しのある配列も速く組み立てる。
---

## 概要

断片を点とみなすと「全部の点を 1 回ずつ通る道」を探すことになり、とても難しい。2001 年、ペヴズナーたちは、断片を点ではなく矢印とみなせば「全部の矢印を 1 回ずつ通る道」になり、一瞬で解けることを示した。今の組み立てソフトの多くが、この考えを使う。

## 仕組み

1. 長さ k の断片を、前の k−1 文字から後ろの k−1 文字への矢印にする
2. 入る数より出る数が多い点から始める
3. 行き止まりまで進み、戻りながら道を書く(ヒールホルツァー法)

## 特性・トレードオフ

- **計算量**: 断片の数に比例
- **弱点**: 道が何通りもあると、1 つには決まらない

## 実装例

`eulerAssembly(["ATG","TGG","GGC","GCG","CGT","GTG","TGC","GCA"])` の結果は `"ATGCGTGGCA"`(図と同じ入力)。

```python
def euler_assembly(read: list[str]) -> str:
    node: list[str] = []
    next_ = [[] for _ in range(2 * len(read))]
    deg = [0] * (2 * len(read))
    for r in read:
        a = list(r)
        ends: list[int] = []
        for s in ["".join(a[0:len(a) - 1]), "".join(a[1:len(a)])]:
            if not s in node:
                node.append(s)
            ends.append(node.index(s))
        next_[ends[0]].append(ends[1])
        deg[ends[0]] += 1
        deg[ends[1]] -= 1
    n = len(node)
    start = 0
    for i in range(n):
        if deg[i] == 1:
            start = i
    st = [start]
    path: list[int] = []
    while len(st) > 0:
        u = st[len(st) - 1]
        if len(next_[u]) > 0:
            v = next_[u].pop()
            st.append(v)
        else:
            last = st.pop()
            path.append(last)
    path.reverse()
    out = node[path[0]]
    for i in range(1, len(path)):
        c = list(node[path[i]])
        out = out + str(c[len(c) - 1])
    return out
```

```typescript
function eulerAssembly(read: string[]): string {
  const node: string[] = [];
  const next: number[][] = Array.from({ length: 2 * read.length }, () => []);
  const deg = Array<number>(2 * read.length).fill(0);
  for (const r of read) {
    const a = [...r];
    const ends: number[] = [];
    for (const s of [a.slice(0, a.length - 1).join(""), a.slice(1, a.length).join("")]) {
      if (!node.includes(s)) {
        node.push(s);
      }
      ends.push(node.indexOf(s));
    }
    next[ends[0]].push(ends[1]);
    deg[ends[0]]++;
    deg[ends[1]]--;
  }
  const n = node.length;
  let start = 0;
  for (let i = 0; i < n; i++) {
    if (deg[i] === 1) {
      start = i;
    }
  }
  const st = [start];
  const path: number[] = [];
  while (st.length > 0) {
    const u = st[st.length - 1];
    if (next[u].length > 0) {
      const v = next[u].pop()!;
      st.push(v);
    } else {
      const last = st.pop()!;
      path.push(last);
    }
  }
  path.reverse();
  let out = node[path[0]];
  for (let i = 1; i < path.length; i++) {
    const c = [...node[path[i]]];
    out = out + String(c[c.length - 1]);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

std::string eulerAssembly(const std::vector<std::string>& read) {
    std::vector<std::string> node;
    std::vector<std::vector<int>> next(2 * (int)read.size());
    std::vector<int> deg(2 * (int)read.size(), 0);
    for (const std::string& r : read) {
        std::vector<char> a = std::vector<char>(r.begin(), r.end());
        std::vector<int> ends;
        for (const std::string& s : std::vector<std::string>{std::string(a.begin() + 0, a.begin() + ((int)a.size() - 1)), std::string(a.begin() + 1, a.begin() + (int)a.size())}) {
            if (!(std::find(node.begin(), node.end(), s) != node.end())) {
                node.push_back(s);
            }
            ends.push_back((int)(std::find(node.begin(), node.end(), s) - node.begin()));
        }
        next[ends[0]].push_back(ends[1]);
        deg[ends[0]]++;
        deg[ends[1]]--;
    }
    int n = (int)node.size();
    int start = 0;
    for (int i = 0; i < n; i++) {
        if (deg[i] == 1) {
            start = i;
        }
    }
    std::vector<int> st = {start};
    std::vector<int> path;
    while ((int)st.size() > 0) {
        int u = st[(int)st.size() - 1];
        if ((int)next[u].size() > 0) {
            int v = next[u].back();
            next[u].pop_back();
            st.push_back(v);
        } else {
            int last = st.back();
            st.pop_back();
            path.push_back(last);
        }
    }
    std::reverse(path.begin(), path.end());
    std::string out = node[path[0]];
    for (int i = 1; i < (int)path.size(); i++) {
        std::vector<char> c = std::vector<char>(node[path[i]].begin(), node[path[i]].end());
        out = out + std::string(1, c[(int)c.size() - 1]);
    }
    return out;
}
```

```rust
fn euler_assembly(read: &[String]) -> String {
    let mut node: Vec<String> = vec![];
    let mut next: Vec<Vec<i32>> = vec![Vec::new(); (2 * read.len() as i32) as usize];
    let mut deg = vec![0; (2 * read.len() as i32) as usize];
    for r in read {
        let a = r.chars().collect::<Vec<char>>();
        let mut ends: Vec<i32> = vec![];
        for s in vec![a[0..(a.len() as i32 - 1) as usize].to_vec().iter().collect::<String>(), a[1..(a.len() as i32) as usize].to_vec().iter().collect::<String>()] {
            if !node.contains(&s) {
                node.push(s.clone());
            }
            ends.push(node.iter().position(|v| v == &s).unwrap() as i32);
        }
        next[ends[0] as usize].push(ends[1]);
        deg[ends[0] as usize] += 1;
        deg[ends[1] as usize] -= 1;
    }
    let n = node.len() as i32;
    let mut start: i32 = 0;
    for i in 0..n {
        if deg[i as usize] == 1 {
            start = i;
        }
    }
    let mut st = vec![start];
    let mut path: Vec<i32> = vec![];
    while st.len() as i32 > 0 {
        let u = st[(st.len() as i32 - 1) as usize];
        if next[u as usize].len() as i32 > 0 {
            let v = next[u as usize].pop().unwrap();
            st.push(v);
        } else {
            let last = st.pop().unwrap();
            path.push(last);
        }
    }
    path.reverse();
    let mut out = node[path[0] as usize].clone();
    for i in 1..path.len() as i32 {
        let c = node[path[i as usize] as usize].chars().collect::<Vec<char>>();
        out = format!("{}{}", out, c[(c.len() as i32 - 1) as usize].to_string());
    }
    out
}
```

```csharp
static string EulerAssembly(List<string> read)
{
    var node = new List<string>();
    List<List<int>> next = Enumerable.Range(0, 2 * read.Count).Select(_ => new List<int>()).ToList();
    List<int> deg = Enumerable.Repeat(0, 2 * read.Count).ToList();
    foreach (string r in read)
    {
        List<char> a = r.ToList();
        var ends = new List<int>();
        foreach (string s in new List<string> { string.Concat(a.GetRange(0, a.Count - 1 - 0)), string.Concat(a.GetRange(1, a.Count - 1)) }) {
            if (!node.Contains(s))
            {
                node.Add(s);
            }
            ends.Add(node.IndexOf(s));
        }
        next[ends[0]].Add(ends[1]);
        deg[ends[0]]++;
        deg[ends[1]]--;
    }
    int n = node.Count;
    int start = 0;
    for (int i = 0; i < n; i++)
    {
        if (deg[i] == 1)
        {
            start = i;
        }
    }
    var st = new List<int> { start };
    var path = new List<int>();
    while (st.Count > 0)
    {
        int u = st[st.Count - 1];
        if (next[u].Count > 0)
        {
            int v = next[u][^1];
            next[u].RemoveAt(next[u].Count - 1);
            st.Add(v);
        }
        else
        {
            int last = st[^1];
            st.RemoveAt(st.Count - 1);
            path.Add(last);
        }
    }
    path.Reverse();
    string @out = node[path[0]];
    for (int i = 1; i < path.Count; i++)
    {
        List<char> c = node[path[i]].ToList();
        @out = @out + c[c.Count - 1].ToString();
    }
    return @out;
}
```

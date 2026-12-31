---
name: スタックマシンへの変換
category: コンパイラ・構文解析
subcategory: コード生成・最適化
complexity: O(式の大きさ)
summary: 式の木を後ろから順にたどるだけで、積んで計算する機械の命令列を作る。
---

## 概要

レジスタの数を気にして命令を作るのは難しい。値をすべて積み重ねる機械を考えれば、「左を計算、右を計算、演算」の順に命令を並べるだけで済む。Java や Python、WebAssembly の中間の命令も、この形をしている。

## 仕組み

1. 左の式の命令を出す
2. 右の式の命令を出す
3. 最後に演算の命令を出す(上の 2 つを取り出し、答えを積む)

## 特性・トレードオフ

- **計算量**: 式の大きさに比例
- **長所**: 命令が短く、どんな CPU にも移しやすい

## 実装例

`stackCode([-1,0,0,1,1,2,2],["*","+","-","3","4","9","2"])` の結果は `49`(図と同じ入力)。

```python
def stack_code(parent: list[int], label: list[str]) -> int:
    n = len(parent)
    todo = [0]
    order: list[int] = []
    prog: list[str] = []
    while len(todo) > 0:
        u = todo.pop()
        order.append(u)
        for v in range(1, n):
            if parent[v] == u:
                todo.append(v)
    order.reverse()
    for u in order:
        prog.append(label[u])
    st: list[int] = []
    for i in range(len(prog)):
        c = list(prog[i])[0]
        if c >= "0" and c <= "9":
            st.append(ord(c) - 48)
        else:
            b = st.pop()
            a = st.pop()
            st.append(a + b if c == "+" else a - b if c == "-" else a * b)
    return st[0]
```

```typescript
function stackCode(parent: number[], label: string[]): number {
  const n = parent.length;
  const todo: number[] = [0];
  const order: number[] = [];
  const prog: string[] = [];
  while (todo.length > 0) {
    const u = todo.pop()!;
    order.push(u);
    for (let v = 1; v < n; v++) {
      if (parent[v] === u) {
        todo.push(v);
      }
    }
  }
  order.reverse();
  for (const u of order) {
    prog.push(label[u]);
  }
  const st: number[] = [];
  for (let i = 0; i < prog.length; i++) {
    const c = [...prog[i]][0];
    if (c >= "0" && c <= "9") {
      st.push(c.charCodeAt(0) - 48);
    } else {
      const b = st.pop()!;
      const a = st.pop()!;
      st.push(c === "+" ? a + b : c === "-" ? a - b : a * b);
    }
  }
  return st[0];
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

int stackCode(const std::vector<int>& parent, const std::vector<std::string>& label) {
    int n = (int)parent.size();
    std::vector<int> todo = {0};
    std::vector<int> order;
    std::vector<std::string> prog;
    while ((int)todo.size() > 0) {
        int u = todo.back();
        todo.pop_back();
        order.push_back(u);
        for (int v = 1; v < n; v++) {
            if (parent[v] == u) {
                todo.push_back(v);
            }
        }
    }
    std::reverse(order.begin(), order.end());
    for (int u : order) {
        prog.push_back(label[u]);
    }
    std::vector<int> st;
    for (int i = 0; i < (int)prog.size(); i++) {
        char c = std::vector<char>(prog[i].begin(), prog[i].end())[0];
        if (c >= '0' && c <= '9') {
            st.push_back((int)c - 48);
        } else {
            int b = st.back();
            st.pop_back();
            int a = st.back();
            st.pop_back();
            st.push_back(c == '+' ? a + b : c == '-' ? a - b : a * b);
        }
    }
    return st[0];
}
```

```rust
fn stack_code(parent: &[i32], label: &[String]) -> i32 {
    let n = parent.len() as i32;
    let mut todo = vec![0];
    let mut order: Vec<i32> = vec![];
    let mut prog: Vec<String> = vec![];
    while todo.len() as i32 > 0 {
        let u = todo.pop().unwrap();
        order.push(u);
        for v in 1..n {
            if parent[v as usize] == u {
                todo.push(v);
            }
        }
    }
    order.reverse();
    for &u in &order {
        prog.push(label[u as usize].clone());
    }
    let mut st: Vec<i32> = vec![];
    for i in 0..prog.len() as i32 {
        let c = prog[i as usize].chars().collect::<Vec<char>>()[0];
        if c >= '0' && c <= '9' {
            st.push(c as i32 - 48);
        } else {
            let b = st.pop().unwrap();
            let a = st.pop().unwrap();
            st.push(if c == '+' { a + b } else { if c == '-' { a - b } else { a * b } });
        }
    }
    st[0]
}
```

```csharp
static int StackCode(List<int> parent, List<string> label)
{
    int n = parent.Count;
    var todo = new List<int> { 0 };
    var order = new List<int>();
    var prog = new List<string>();
    while (todo.Count > 0)
    {
        int u = todo[^1];
        todo.RemoveAt(todo.Count - 1);
        order.Add(u);
        for (int v = 1; v < n; v++)
        {
            if (parent[v] == u)
            {
                todo.Add(v);
            }
        }
    }
    order.Reverse();
    foreach (int u in order)
    {
        prog.Add(label[u]);
    }
    var st = new List<int>();
    for (int i = 0; i < prog.Count; i++)
    {
        char c = prog[i].ToList()[0];
        if (c >= '0' && c <= '9')
        {
            st.Add((int)c - 48);
        }
        else
        {
            int b = st[^1];
            st.RemoveAt(st.Count - 1);
            int a = st[^1];
            st.RemoveAt(st.Count - 1);
            st.Add(c == '+' ? a + b : c == '-' ? a - b : a * b);
        }
    }
    return st[0];
}
```

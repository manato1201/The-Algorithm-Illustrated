---
name: SLR(1) 構文解析
category: コンパイラ・構文解析
subcategory: 構文解析
complexity: O(記号の数)
summary: 状態を積みながら表を引き、「読む」か「まとめる」かを次の 1 文字だけで決める。
---

## 概要

1965 年、クヌースは左から 1 度読むだけで広い範囲の文法を扱える LR 法を示したが、表が大きすぎた。1971 年、デレマーは FOLLOW 集合を使って表を小さくした SLR 法を作り、実用になった。表さえできれば、動かす部分はとても短い。

## 仕組み

1. いまの状態と次の文字で表を引く
2. 「読む」なら文字を進めて、新しい状態を積む
3. 「まとめる」なら規則の長さだけ降ろし、戻った状態から次の状態を引く

## 特性・トレードオフ

- **計算量**: 記号の数に比例
- **関係**: SLR(1) より細かく分けるのが LALR(1)、さらに細かいのが LR(1)

## 実装例

`slr(["i","+","i","*","i","$"])` の結果は `[6,4,2,6,4,6,3,1]`(図と同じ入力)。

```python
def slr(token: list[str]) -> list[int]:
    # 1: E→E+T 2: E→T 3: T→T*F 4: T→F 5: F→(E) 6: F→i
    sym = ["i", "+", "*", "(", ")", "$"]
    size = [0, 3, 1, 3, 1, 3, 1]
    left = [0, 0, 0, 1, 1, 2, 2]
    # 正の数は読む(状態の番号)、負の数はまとめる(規則の番号)、99 は受理、0 は誤り
    act = [[5, 0, 0, 4, 0, 0], [0, 6, 0, 0, 0, 99], [0, -2, 7, 0, -2, -2], [0, -4, -4, 0, -4, -4], [5, 0, 0, 4, 0, 0], [0, -6, -6, 0, -6, -6], [5, 0, 0, 4, 0, 0], [5, 0, 0, 4, 0, 0], [0, 6, 0, 0, 11, 0], [0, -1, 7, 0, -1, -1], [0, -3, -3, 0, -3, -3], [0, -5, -5, 0, -5, -5]]
    go = [[1, 2, 3], [0, 0, 0], [0, 0, 0], [0, 0, 0], [8, 2, 3], [0, 0, 0], [0, 9, 3], [0, 0, 10], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]]
    st = [0]
    out: list[int] = []
    i = 0
    while True:
        s = st[len(st) - 1]
        c = sym.index(token[i])
        a = act[s][c]
        if a == 0 or a == 99:
            break
        if a > 0:
            st.append(a)
            i += 1
        else:
            for k in range(size[-a]):
                st.pop()
            back = st[len(st) - 1]
            st.append(go[back][left[-a]])
            out.append(-a)
    return out
```

```typescript
function slr(token: string[]): number[] {
  // 1: E→E+T 2: E→T 3: T→T*F 4: T→F 5: F→(E) 6: F→i
  const sym = ["i", "+", "*", "(", ")", "$"];
  const size = [0, 3, 1, 3, 1, 3, 1];
  const left = [0, 0, 0, 1, 1, 2, 2];
  // 正の数は読む(状態の番号)、負の数はまとめる(規則の番号)、99 は受理、0 は誤り
  const act = [[5, 0, 0, 4, 0, 0], [0, 6, 0, 0, 0, 99], [0, -2, 7, 0, -2, -2], [0, -4, -4, 0, -4, -4], [5, 0, 0, 4, 0, 0], [0, -6, -6, 0, -6, -6], [5, 0, 0, 4, 0, 0], [5, 0, 0, 4, 0, 0], [0, 6, 0, 0, 11, 0], [0, -1, 7, 0, -1, -1], [0, -3, -3, 0, -3, -3], [0, -5, -5, 0, -5, -5]];
  const go = [[1, 2, 3], [0, 0, 0], [0, 0, 0], [0, 0, 0], [8, 2, 3], [0, 0, 0], [0, 9, 3], [0, 0, 10], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const st: number[] = [0];
  const out: number[] = [];
  let i = 0;
  while (true) {
    const s = st[st.length - 1];
    const c = sym.indexOf(token[i]);
    const a = act[s][c];
    if (a === 0 || a === 99) {
      break;
    }
    if (a > 0) {
      st.push(a);
      i++;
    } else {
      for (let k = 0; k < size[-a]; k++) {
        st.pop()!;
      }
      const back = st[st.length - 1];
      st.push(go[back][left[-a]]);
      out.push(-a);
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

std::vector<int> slr(const std::vector<std::string>& token) {
    // 1: E→E+T 2: E→T 3: T→T*F 4: T→F 5: F→(E) 6: F→i
    std::vector<std::string> sym = {"i", "+", "*", "(", ")", "$"};
    std::vector<int> size = {0, 3, 1, 3, 1, 3, 1};
    std::vector<int> left = {0, 0, 0, 1, 1, 2, 2};
    // 正の数は読む(状態の番号)、負の数はまとめる(規則の番号)、99 は受理、0 は誤り
    std::vector<std::vector<int>> act = {std::vector<int>{5, 0, 0, 4, 0, 0}, std::vector<int>{0, 6, 0, 0, 0, 99}, std::vector<int>{0, -2, 7, 0, -2, -2}, std::vector<int>{0, -4, -4, 0, -4, -4}, std::vector<int>{5, 0, 0, 4, 0, 0}, std::vector<int>{0, -6, -6, 0, -6, -6}, std::vector<int>{5, 0, 0, 4, 0, 0}, std::vector<int>{5, 0, 0, 4, 0, 0}, std::vector<int>{0, 6, 0, 0, 11, 0}, std::vector<int>{0, -1, 7, 0, -1, -1}, std::vector<int>{0, -3, -3, 0, -3, -3}, std::vector<int>{0, -5, -5, 0, -5, -5}};
    std::vector<std::vector<int>> go = {std::vector<int>{1, 2, 3}, std::vector<int>{0, 0, 0}, std::vector<int>{0, 0, 0}, std::vector<int>{0, 0, 0}, std::vector<int>{8, 2, 3}, std::vector<int>{0, 0, 0}, std::vector<int>{0, 9, 3}, std::vector<int>{0, 0, 10}, std::vector<int>{0, 0, 0}, std::vector<int>{0, 0, 0}, std::vector<int>{0, 0, 0}, std::vector<int>{0, 0, 0}};
    std::vector<int> st = {0};
    std::vector<int> out;
    int i = 0;
    while (true) {
        int s = st[(int)st.size() - 1];
        int c = (int)(std::find(sym.begin(), sym.end(), token[i]) - sym.begin());
        int a = act[s][c];
        if (a == 0 || a == 99) {
            break;
        }
        if (a > 0) {
            st.push_back(a);
            i++;
        } else {
            for (int k = 0; k < size[-a]; k++) {
                st.pop_back();
            }
            int back = st[(int)st.size() - 1];
            st.push_back(go[back][left[-a]]);
            out.push_back(-a);
        }
    }
    return out;
}
```

```rust
fn slr(token: &[String]) -> Vec<i32> {
    // 1: E→E+T 2: E→T 3: T→T*F 4: T→F 5: F→(E) 6: F→i
    let sym = vec!["i".to_string(), "+".to_string(), "*".to_string(), "(".to_string(), ")".to_string(), "$".to_string()];
    let size = vec![0, 3, 1, 3, 1, 3, 1];
    let left = vec![0, 0, 0, 1, 1, 2, 2];
    // 正の数は読む(状態の番号)、負の数はまとめる(規則の番号)、99 は受理、0 は誤り
    let act = vec![vec![5, 0, 0, 4, 0, 0], vec![0, 6, 0, 0, 0, 99], vec![0, -2, 7, 0, -2, -2], vec![0, -4, -4, 0, -4, -4], vec![5, 0, 0, 4, 0, 0], vec![0, -6, -6, 0, -6, -6], vec![5, 0, 0, 4, 0, 0], vec![5, 0, 0, 4, 0, 0], vec![0, 6, 0, 0, 11, 0], vec![0, -1, 7, 0, -1, -1], vec![0, -3, -3, 0, -3, -3], vec![0, -5, -5, 0, -5, -5]];
    let go = vec![vec![1, 2, 3], vec![0, 0, 0], vec![0, 0, 0], vec![0, 0, 0], vec![8, 2, 3], vec![0, 0, 0], vec![0, 9, 3], vec![0, 0, 10], vec![0, 0, 0], vec![0, 0, 0], vec![0, 0, 0], vec![0, 0, 0]];
    let mut st = vec![0];
    let mut out: Vec<i32> = vec![];
    let mut i: i32 = 0;
    loop {
        let s = st[(st.len() as i32 - 1) as usize];
        let c = sym.iter().position(|v| v == &token[i as usize]).unwrap() as i32;
        let a = act[s as usize][c as usize];
        if a == 0 || a == 99 {
            break;
        }
        if a > 0 {
            st.push(a);
            i += 1;
        } else {
            for k in 0..size[-a as usize] {
                st.pop().unwrap();
            }
            let back = st[(st.len() as i32 - 1) as usize];
            st.push(go[back as usize][left[-a as usize] as usize]);
            out.push(-a);
        }
    }
    out
}
```

```csharp
static List<int> Slr(List<string> token)
{
    // 1: E→E+T 2: E→T 3: T→T*F 4: T→F 5: F→(E) 6: F→i
    var sym = new List<string> { "i", "+", "*", "(", ")", "$" };
    var size = new List<int> { 0, 3, 1, 3, 1, 3, 1 };
    var left = new List<int> { 0, 0, 0, 1, 1, 2, 2 };
    // 正の数は読む(状態の番号)、負の数はまとめる(規則の番号)、99 は受理、0 は誤り
    var act = new List<List<int>> { new List<int> { 5, 0, 0, 4, 0, 0 }, new List<int> { 0, 6, 0, 0, 0, 99 }, new List<int> { 0, -2, 7, 0, -2, -2 }, new List<int> { 0, -4, -4, 0, -4, -4 }, new List<int> { 5, 0, 0, 4, 0, 0 }, new List<int> { 0, -6, -6, 0, -6, -6 }, new List<int> { 5, 0, 0, 4, 0, 0 }, new List<int> { 5, 0, 0, 4, 0, 0 }, new List<int> { 0, 6, 0, 0, 11, 0 }, new List<int> { 0, -1, 7, 0, -1, -1 }, new List<int> { 0, -3, -3, 0, -3, -3 }, new List<int> { 0, -5, -5, 0, -5, -5 } };
    var go = new List<List<int>> { new List<int> { 1, 2, 3 }, new List<int> { 0, 0, 0 }, new List<int> { 0, 0, 0 }, new List<int> { 0, 0, 0 }, new List<int> { 8, 2, 3 }, new List<int> { 0, 0, 0 }, new List<int> { 0, 9, 3 }, new List<int> { 0, 0, 10 }, new List<int> { 0, 0, 0 }, new List<int> { 0, 0, 0 }, new List<int> { 0, 0, 0 }, new List<int> { 0, 0, 0 } };
    var st = new List<int> { 0 };
    var @out = new List<int>();
    int i = 0;
    while (true)
    {
        int s = st[st.Count - 1];
        int c = sym.IndexOf(token[i]);
        int a = act[s][c];
        if (a == 0 || a == 99)
        {
            break;
        }
        if (a > 0)
        {
            st.Add(a);
            i++;
        }
        else
        {
            for (int k = 0; k < size[-a]; k++)
            {
                st.RemoveAt(st.Count - 1);
            }
            int back = st[st.Count - 1];
            st.Add(go[back][left[-a]]);
            @out.Add(-a);
        }
    }
    return @out;
}
```

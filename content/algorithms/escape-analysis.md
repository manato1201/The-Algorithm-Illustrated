---
name: エスケープ解析(外へ出る物を調べる)
category: コンパイラ・構文解析
subcategory: コード生成・最適化
complexity: O(代入の数)
summary: 関数の中で作った物が、関数の外へ持ち出されるかを調べ、出ない物は、片付けの要らない場所に置く。
---

## 概要

自動のごみ集めがある言語では、作った物は全部、ごみ集めの対象の場所に置かれる。だが、関数の中だけで使い終わる物も多い。1990 年代に、チェらが Java で、持ち出されない物を見つけて積み重ねの場所に置く方法を実用にした。Go 言語では、変数ごとにこの調べの結果が決まる。

## 仕組み

1. 「返す」「外の変数に入れる」を、外への出口とする
2. 出口に入れられた物に、「出る」の印を付ける
3. 印の付いた物へ代入された物にも、印を広げる
4. 印のない物は、関数が終わると同時に消える場所に置く

## 特性・トレードオフ

- **得**: ごみ集めの仕事が減り、作るのも速い
- **迷ったら**: 分からない物は「出る」とみなす。安全な側に倒す

## 実装例

`escape2(7,[[1,0],[2,1],[3,4],[4,3],[5,2]])` の結果は `[1,1,1,0,0,1,0]`(図と同じ入力)。

```python
def escape2(n: int, flow: list[list[int]]) -> list[int]:
    # flow は [入れられる物, 入れ先]。0 番は外への出口
    out = [0] * n
    todo = [0]
    out[0] = 1
    while len(todo) > 0:
        v = todo.pop(0)
        for u, w in flow:
            if w == v and out[u] == 0:
                out[u] = 1
                todo.append(u)
    return out
```

```typescript
function escape2(n: number, flow: number[][]): number[] {
  // flow は [入れられる物, 入れ先]。0 番は外への出口
  const out = Array<number>(n).fill(0);
  const todo = [0];
  out[0] = 1;
  while (todo.length > 0) {
    const v = todo.shift()!;
    for (const [u, w] of flow) {
      if (w === v && out[u] === 0) {
        out[u] = 1;
        todo.push(u);
      }
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> escape2(int n, const std::vector<std::vector<int>>& flow) {
    // flow は [入れられる物, 入れ先]。0 番は外への出口
    std::vector<int> out(n, 0);
    std::vector<int> todo = {0};
    out[0] = 1;
    while ((int)todo.size() > 0) {
        int v = todo.front();
        todo.erase(todo.begin());
        for (const auto& item : flow) {
            int u = item[0], w = item[1];
            if (w == v && out[u] == 0) {
                out[u] = 1;
                todo.push_back(u);
            }
        }
    }
    return out;
}
```

```rust
fn escape2(n: i32, flow: &[Vec<i32>]) -> Vec<i32> {
    // flow は [入れられる物, 入れ先]。0 番は外への出口
    let mut out = vec![0; n as usize];
    let mut todo = vec![0];
    out[0] = 1;
    while todo.len() as i32 > 0 {
        let v = todo.remove(0);
        for item in flow {
            let (u, w) = (item[0], item[1]);
            if w == v && out[u as usize] == 0 {
                out[u as usize] = 1;
                todo.push(u);
            }
        }
    }
    out
}
```

```csharp
static List<int> Escape2(int n, List<List<int>> flow)
{
    // flow は [入れられる物, 入れ先]。0 番は外への出口
    List<int> @out = Enumerable.Repeat(0, n).ToList();
    var todo = new List<int> { 0 };
    @out[0] = 1;
    while (todo.Count > 0)
    {
        int v = todo[0];
        todo.RemoveAt(0);
        foreach (var item in flow)
        {
            int u = item[0], w = item[1];
            if (w == v && @out[u] == 0)
            {
                @out[u] = 1;
                todo.Add(u);
            }
        }
    }
    return @out;
}
```

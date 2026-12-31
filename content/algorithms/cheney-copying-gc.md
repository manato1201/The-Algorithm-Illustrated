---
name: チェイニーのコピー式ごみ集め
category: データ構造
subcategory: 木構造
complexity: O(使用中の物)
summary: 記憶を半分ずつに分け、使っている物だけをもう半分へ写す。写した物の列そのものを順番待ちの列として使うので、余分な場所が要らない。
---

## 概要

印を付けて片付ける方法では、空きがとびとびに残り、大きな物を置けなくなる。使っている物だけを別の場所へ詰めて写せば、空きは 1 つにまとまる。1970 年、チェイニーは、写し終えた所を順番待ちの列と見なすうまい工夫で、余分な場所なしに幅優先で写せることを示した。

## 仕組み

1. 変数が指す物を、新しい半分へ写す
2. もとの場所に「引っ越し先」を書いておく
3. 新しい半分を前から順に見て、指す先を写し、番号を書きかえる
4. 見る場所が最後に追いついたら終わり

## 特性・トレードオフ

- **速さ**: ごみの量には関係なく、生き残った量だけで決まる
- **代わりの手間**: 記憶の半分しか使えない

## 実装例

`cheney([[3,5],[2],[1],[4],[0],[],[7],[]],0)` の結果は `[0,3,5,4]`(図と同じ入力)。

```python
def cheney(refs: list[list[int]], root: int) -> list[int]:
    n = len(refs)
    moved = [-1] * n
    to: list[int] = []
    moved[root] = 0
    to.append(root)
    scan = 0
    while scan < len(to):
        u = to[scan]
        for v in refs[u]:
            if moved[v] < 0:
                moved[v] = len(to)
                to.append(v)
        scan += 1
    return to
```

```typescript
function cheney(refs: number[][], root: number): number[] {
  const n = refs.length;
  const moved = Array<number>(n).fill(-1);
  const to: number[] = [];
  moved[root] = 0;
  to.push(root);
  let scan = 0;
  while (scan < to.length) {
    const u = to[scan];
    for (const v of refs[u]) {
      if (moved[v] < 0) {
        moved[v] = to.length;
        to.push(v);
      }
    }
    scan++;
  }
  return to;
}
```

```cpp
#include <vector>

std::vector<int> cheney(const std::vector<std::vector<int>>& refs, int root) {
    int n = (int)refs.size();
    std::vector<int> moved(n, -1);
    std::vector<int> to;
    moved[root] = 0;
    to.push_back(root);
    int scan = 0;
    while (scan < (int)to.size()) {
        int u = to[scan];
        for (int v : refs[u]) {
            if (moved[v] < 0) {
                moved[v] = (int)to.size();
                to.push_back(v);
            }
        }
        scan++;
    }
    return to;
}
```

```rust
fn cheney(refs: &[Vec<i32>], root: i32) -> Vec<i32> {
    let n = refs.len() as i32;
    let mut moved = vec![-1; n as usize];
    let mut to: Vec<i32> = vec![];
    moved[root as usize] = 0;
    to.push(root);
    let mut scan: i32 = 0;
    while scan < to.len() as i32 {
        let u = to[scan as usize];
        for &v in &refs[u as usize] {
            if moved[v as usize] < 0 {
                moved[v as usize] = to.len() as i32;
                to.push(v);
            }
        }
        scan += 1;
    }
    to
}
```

```csharp
static List<int> Cheney(List<List<int>> refs, int root)
{
    int n = refs.Count;
    List<int> moved = Enumerable.Repeat(-1, n).ToList();
    var to = new List<int>();
    moved[root] = 0;
    to.Add(root);
    int scan = 0;
    while (scan < to.Count)
    {
        int u = to[scan];
        foreach (int v in refs[u])
        {
            if (moved[v] < 0)
            {
                moved[v] = to.Count;
                to.Add(v);
            }
        }
        scan++;
    }
    return to;
}
```

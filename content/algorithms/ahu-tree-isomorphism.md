---
name: 木の同型判定(AHU 法)
category: グラフ
subcategory: 連結性・順序
complexity: O(点 log 点)
summary: 枝の並び順が違っても同じ形の木かどうかを、葉から順に「子の番号の組」に名前を付けていくだけで見分ける。
---

## 概要

化学の分子や、数式の木が「書き方が違うだけで同じ物か」を調べたい。並べ替えを全部試すと、とても終わらない。1974 年の本でエイホ、ホップクロフト、ウルマンが示した方法は、同じ形の部分木に同じ番号を付ける。根まで上がった番号が同じなら、同じ形と分かる。

## 仕組み

1. 葉に番号 0 を付ける
2. 子の番号を小さい順に並べ、その並びに番号を付ける(同じ並びなら同じ番号)
3. 根の番号が同じなら、同じ形

## 特性・トレードオフ

- **根が決まっていない木**: 木の中心を根にして比べる
- **広い図には**: この方法は木だからうまくいく。一般の図では難しい

## 実装例

`isomorphic([-1,0,0,1,1,2,4],[-1,0,0,1,2,2,5])` の結果は `[3,3]`(図と同じ入力)。

```python
def isomorphic(a: list[int], b: list[int]) -> list[int]:
    books: list[list[int]] = []
    out: list[int] = []
    for parent in [a, b]:
        n = len(parent)
        name = [0] * n
        for v in range(n - 1, -1, -1):
            key: list[int] = []
            for w in range(v + 1, n):
                if parent[w] == v:
                    key.append(name[w])
            key.sort()
            k = -1
            for i in range(len(books)):
                same = len(books[i]) == len(key)
                for j in range(len(key)):
                    if same and books[i][j] != key[j]:
                        same = False
                if same:
                    k = i
            if k < 0:
                k = len(books)
                books.append(key)
            name[v] = k
        out.append(name[0])
    return out
```

```typescript
function isomorphic(a: number[], b: number[]): number[] {
  const books: number[][] = [];
  const out: number[] = [];
  for (const parent of [a, b]) {
    const n = parent.length;
    const name = Array<number>(n).fill(0);
    for (let v = n - 1; v >= 0; v--) {
      const key: number[] = [];
      for (let w = v + 1; w < n; w++) {
        if (parent[w] === v) {
          key.push(name[w]);
        }
      }
      key.sort((x, y) => x - y);
      let k = -1;
      for (let i = 0; i < books.length; i++) {
        let same = books[i].length === key.length;
        for (let j = 0; j < key.length; j++) {
          if (same && books[i][j] !== key[j]) {
            same = false;
          }
        }
        if (same) {
          k = i;
        }
      }
      if (k < 0) {
        k = books.length;
        books.push(key);
      }
      name[v] = k;
    }
    out.push(name[0]);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> isomorphic(const std::vector<int>& a, const std::vector<int>& b) {
    std::vector<std::vector<int>> books;
    std::vector<int> out;
    for (const std::vector<int>& parent : std::vector<std::vector<int>>{a, b}) {
        int n = (int)parent.size();
        std::vector<int> name(n, 0);
        for (int v = n - 1; v >= 0; v--) {
            std::vector<int> key;
            for (int w = v + 1; w < n; w++) {
                if (parent[w] == v) {
                    key.push_back(name[w]);
                }
            }
            std::sort(key.begin(), key.end());
            int k = -1;
            for (int i = 0; i < (int)books.size(); i++) {
                bool same = (int)books[i].size() == (int)key.size();
                for (int j = 0; j < (int)key.size(); j++) {
                    if (same && books[i][j] != key[j]) {
                        same = false;
                    }
                }
                if (same) {
                    k = i;
                }
            }
            if (k < 0) {
                k = (int)books.size();
                books.push_back(key);
            }
            name[v] = k;
        }
        out.push_back(name[0]);
    }
    return out;
}
```

```rust
fn isomorphic(a: &[i32], b: &[i32]) -> Vec<i32> {
    let mut books: Vec<Vec<i32>> = vec![];
    let mut out: Vec<i32> = vec![];
    for parent in vec![a.to_vec(), b.to_vec()] {
        let n = parent.len() as i32;
        let mut name = vec![0; n as usize];
        for v in (0..=n - 1).rev() {
            let mut key: Vec<i32> = vec![];
            for w in v + 1..n {
                if parent[w as usize] == v {
                    key.push(name[w as usize]);
                }
            }
            key.sort();
            let mut k: i32 = -1;
            for i in 0..books.len() as i32 {
                let mut same = books[i as usize].len() as i32 == key.len() as i32;
                for j in 0..key.len() as i32 {
                    if same && books[i as usize][j as usize] != key[j as usize] {
                        same = false;
                    }
                }
                if same {
                    k = i;
                }
            }
            if k < 0 {
                k = books.len() as i32;
                books.push(key.clone());
            }
            name[v as usize] = k;
        }
        out.push(name[0]);
    }
    out
}
```

```csharp
static List<int> Isomorphic(List<int> a, List<int> b)
{
    var books = new List<List<int>>();
    var @out = new List<int>();
    foreach (List<int> parent in new List<List<int>> { a, b }) {
        int n = parent.Count;
        List<int> name = Enumerable.Repeat(0, n).ToList();
        for (int v = n - 1; v >= 0; v--)
        {
            var key = new List<int>();
            for (int w = v + 1; w < n; w++)
            {
                if (parent[w] == v)
                {
                    key.Add(name[w]);
                }
            }
            key.Sort();
            int k = -1;
            for (int i = 0; i < books.Count; i++)
            {
                bool same = books[i].Count == key.Count;
                for (int j = 0; j < key.Count; j++)
                {
                    if (same && books[i][j] != key[j])
                    {
                        same = false;
                    }
                }
                if (same)
                {
                    k = i;
                }
            }
            if (k < 0)
            {
                k = books.Count;
                books.Add(key);
            }
            name[v] = k;
        }
        @out.Add(name[0]);
    }
    return @out;
}
```

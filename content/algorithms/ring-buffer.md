---
name: リングバッファ
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: O(1)
summary: 配列の端と端をつなげて輪にし、先入れ先出しを場所を増やさずに行う。
---

## 概要

音やキー入力のように流れてくるデータは、書く側と読む側の速さが違う。間に列を置きたいが、先頭を取るたびに全部詰め直すのは無駄。書く場所と読む場所の番号を回し続ければ、同じ配列を何度でも使える。

## 仕組み

1. 書く番号と読む番号を持つ
2. 書いたら書く番号を、読んだら読む番号を 1 進める(端で 0 に戻る)
3. 中身の数で、空か、いっぱいかを見分ける

## 特性・トレードオフ

- **計算量**: どれも O(1)、場所は増えない
- **いっぱいのとき**: 待つか、古いものを上書きする
- **長所**: 書く人と読む人が 1 人ずつなら、鍵なしで動かせる

## 実装例

`ring([7,3,9,4,8,1,6],[1,1,1,0,1,1,0,0,1,1],4)` の結果は `[7,3,9]`(図と同じ入力)。

```python
def ring(a: list[int], ops: list[int], size: int) -> list[int]:
    buf = [0] * size
    out: list[int] = []
    head = 0
    count = 0
    k = 0
    for op in ops:
        if op == 1:
            at = (head + count) % size
            buf[at] = a[k]
            k += 1
            count += 1
        else:
            out.append(buf[head])
            head = (head + 1) % size
            count -= 1
    return out
```

```typescript
function ring(a: number[], ops: number[], size: number): number[] {
  const buf = Array<number>(size).fill(0);
  const out: number[] = [];
  let head = 0;
  let count = 0;
  let k = 0;
  for (const op of ops) {
    if (op === 1) {
      const at = (head + count) % size;
      buf[at] = a[k];
      k++;
      count++;
    } else {
      out.push(buf[head]);
      head = (head + 1) % size;
      count--;
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> ring(const std::vector<int>& a, const std::vector<int>& ops, int size) {
    std::vector<int> buf(size, 0);
    std::vector<int> out;
    int head = 0;
    int count = 0;
    int k = 0;
    for (int op : ops) {
        if (op == 1) {
            int at = (head + count) % size;
            buf[at] = a[k];
            k++;
            count++;
        } else {
            out.push_back(buf[head]);
            head = (head + 1) % size;
            count--;
        }
    }
    return out;
}
```

```rust
fn ring(a: &[i32], ops: &[i32], size: i32) -> Vec<i32> {
    let mut buf = vec![0; size as usize];
    let mut out: Vec<i32> = vec![];
    let mut head: i32 = 0;
    let mut count: i32 = 0;
    let mut k: i32 = 0;
    for &op in ops {
        if op == 1 {
            let at = (head + count) % size;
            buf[at as usize] = a[k as usize];
            k += 1;
            count += 1;
        } else {
            out.push(buf[head as usize]);
            head = (head + 1) % size;
            count -= 1;
        }
    }
    out
}
```

```csharp
static List<int> Ring(List<int> a, List<int> ops, int size)
{
    List<int> buf = Enumerable.Repeat(0, size).ToList();
    var @out = new List<int>();
    int head = 0;
    int count = 0;
    int k = 0;
    foreach (int op in ops)
    {
        if (op == 1)
        {
            int at = (head + count) % size;
            buf[at] = a[k];
            k++;
            count++;
        }
        else
        {
            @out.Add(buf[head]);
            head = (head + 1) % size;
            count--;
        }
    }
    return @out;
}
```

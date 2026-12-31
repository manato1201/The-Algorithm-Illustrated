---
name: "1 対 1 のリングバッファ"
category: 並行処理・並列アルゴリズム
subcategory: ロックフリー構造・分散協調
complexity: O(1)
summary: 書く人は書く位置だけ、読む人は読む位置だけを進めることで、鍵なしでデータを渡す。
---

## 概要

音の再生のように、絶対に待たされたくない仕事では、鍵を使えない。1977 年、ランポートは、書く人と読む人が 1 人ずつなら、2 つの位置をそれぞれ片方だけが書きかえるようにすれば、鍵がなくても安全に渡せることを証明した。

## 仕組み

1. 書く人: 次の場所が読む位置でなければ、書いてから位置を進める
2. 読む人: 書く位置と同じでなければ、読んでから位置を進める
3. 端まで来たら、初めに戻る

## 特性・トレードオフ

- **条件**: 書く人と読む人が、1 人ずつのとき
- **こつ**: 満員と空を見分けるため、1 つは空けておく

## 実装例

`ringBuffer([1,1,0,1,1,1,0,0,0,0,0,1],4)` の結果は `[1,2,3,4]`(図と同じ入力)。

```python
def ring_buffer(turn: list[int], size: int) -> list[int]:
    # 1 = 書く人の番、0 = 読む人の番
    box = [0] * size
    out: list[int] = []
    head = 0
    tail = 0
    value = 1
    for t in turn:
        if t == 1:
            next_ = (tail + 1) % size
            if next_ == head:
                continue
            box[tail] = value
            value += 1
            tail = next_
        else:
            if head == tail:
                continue
            out.append(box[head])
            box[head] = 0
            head = (head + 1) % size
    return out
```

```typescript
function ringBuffer(turn: number[], size: number): number[] {
  // 1 = 書く人の番、0 = 読む人の番
  const box = Array<number>(size).fill(0);
  const out: number[] = [];
  let head = 0;
  let tail = 0;
  let value = 1;
  for (const t of turn) {
    if (t === 1) {
      const next = (tail + 1) % size;
      if (next === head) {
        continue;
      }
      box[tail] = value;
      value++;
      tail = next;
    } else {
      if (head === tail) {
        continue;
      }
      out.push(box[head]);
      box[head] = 0;
      head = (head + 1) % size;
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> ringBuffer(const std::vector<int>& turn, int size) {
    // 1 = 書く人の番、0 = 読む人の番
    std::vector<int> box(size, 0);
    std::vector<int> out;
    int head = 0;
    int tail = 0;
    int value = 1;
    for (int t : turn) {
        if (t == 1) {
            int next = (tail + 1) % size;
            if (next == head) {
                continue;
            }
            box[tail] = value;
            value++;
            tail = next;
        } else {
            if (head == tail) {
                continue;
            }
            out.push_back(box[head]);
            box[head] = 0;
            head = (head + 1) % size;
        }
    }
    return out;
}
```

```rust
fn ring_buffer(turn: &[i32], size: i32) -> Vec<i32> {
    // 1 = 書く人の番、0 = 読む人の番
    let mut box_ = vec![0; size as usize];
    let mut out: Vec<i32> = vec![];
    let mut head: i32 = 0;
    let mut tail: i32 = 0;
    let mut value: i32 = 1;
    for &t in turn {
        if t == 1 {
            let next = (tail + 1) % size;
            if next == head {
                continue;
            }
            box_[tail as usize] = value;
            value += 1;
            tail = next;
        } else {
            if head == tail {
                continue;
            }
            out.push(box_[head as usize]);
            box_[head as usize] = 0;
            head = (head + 1) % size;
        }
    }
    out
}
```

```csharp
static List<int> RingBuffer(List<int> turn, int size)
{
    // 1 = 書く人の番、0 = 読む人の番
    List<int> box = Enumerable.Repeat(0, size).ToList();
    var @out = new List<int>();
    int head = 0;
    int tail = 0;
    int value = 1;
    foreach (int t in turn)
    {
        if (t == 1)
        {
            int next = (tail + 1) % size;
            if (next == head)
            {
                continue;
            }
            box[tail] = value;
            value++;
            tail = next;
        }
        else
        {
            if (head == tail)
            {
                continue;
            }
            @out.Add(box[head]);
            box[head] = 0;
            head = (head + 1) % size;
        }
    }
    return @out;
}
```

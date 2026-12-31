---
name: カウンティングブルームフィルタ
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: O(k)
summary: 印の代わりに数を持たせて、消すこともできるようにしたブルームフィルタ。
---

## 概要

ブルームフィルタは場所を取らずに「たぶん入っている」と答えるが、印を消すと別の値の印まで消えるので、削除ができない。1 ビットの印を小さな数に変え、入れるときに 1 足し、消すときに 1 引けばよい。1998 年に、通信の中継機のために考えられた。

## 仕組み

1. 値を k 個のハッシュ関数に入れ、k か所に 1 を足す
2. 消すときは、同じ k か所から 1 を引く
3. k か所が全部 1 以上なら「たぶん入っている」

## 特性・トレードオフ

- **場所**: 4 ビットの数で足りるので、もとの 4 倍ほど
- **間違え方**: 「入っていない」は必ず正しい
- **注意**: 入れていないものを消すと、壊れる

## 実装例

`countingBloom([12,25,31],25,[12,25,40],11)` の結果は `[true,false,false]`(図と同じ入力)。

```python
def places(v: int, size: int) -> list[int]:
    return [v % size, (v * 7 + 3) % size, (v * 5 + 1) % size]


def counting_bloom(items: list[int], gone: int, asks: list[int], size: int) -> list[bool]:
    count = [0] * size
    out: list[bool] = []
    for v in items:
        spots = places(v, size)
        for i in spots:
            count[i] += 1
    at = places(gone, size)
    for i in at:
        count[i] -= 1
    for v in asks:
        all = True
        for i in places(v, size):
            all = all and count[i] > 0
        out.append(all)
    return out
```

```typescript
function places(v: number, size: number): number[] {
  return [v % size, (v * 7 + 3) % size, (v * 5 + 1) % size];
}

function countingBloom(items: number[], gone: number, asks: number[], size: number): boolean[] {
  const count = Array<number>(size).fill(0);
  const out: boolean[] = [];
  for (const v of items) {
    const spots = places(v, size);
    for (const i of spots) {
      count[i]++;
    }
  }
  const at = places(gone, size);
  for (const i of at) {
    count[i]--;
  }
  for (const v of asks) {
    let all = true;
    for (const i of places(v, size)) {
      all = all && count[i] > 0;
    }
    out.push(all);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> places(int v, int size) {
    return std::vector<int>{v % size, (v * 7 + 3) % size, (v * 5 + 1) % size};
}

std::vector<bool> countingBloom(const std::vector<int>& items, int gone, const std::vector<int>& asks, int size) {
    std::vector<int> count(size, 0);
    std::vector<bool> out;
    for (int v : items) {
        std::vector<int> spots = places(v, size);
        for (int i : spots) {
            count[i]++;
        }
    }
    std::vector<int> at = places(gone, size);
    for (int i : at) {
        count[i]--;
    }
    for (int v : asks) {
        bool all = true;
        for (int i : places(v, size)) {
            all = all && count[i] > 0;
        }
        out.push_back(all);
    }
    return out;
}
```

```rust
fn places(v: i32, size: i32) -> Vec<i32> {
    vec![v % size, (v * 7 + 3) % size, (v * 5 + 1) % size]
}

fn counting_bloom(items: &[i32], gone: i32, asks: &[i32], size: i32) -> Vec<bool> {
    let mut count = vec![0; size as usize];
    let mut out: Vec<bool> = vec![];
    for &v in items {
        let spots = places(v, size);
        for &i in &spots {
            count[i as usize] += 1;
        }
    }
    let at = places(gone, size);
    for &i in &at {
        count[i as usize] -= 1;
    }
    for &v in asks {
        let mut all = true;
        for i in places(v, size) {
            all = all && count[i as usize] > 0;
        }
        out.push(all);
    }
    out
}
```

```csharp
static List<int> Places(int v, int size)
{
    return new List<int> { v % size, (v * 7 + 3) % size, (v * 5 + 1) % size };
}

static List<bool> CountingBloom(List<int> items, int gone, List<int> asks, int size)
{
    List<int> count = Enumerable.Repeat(0, size).ToList();
    var @out = new List<bool>();
    foreach (int v in items)
    {
        List<int> spots = Places(v, size);
        foreach (int i in spots)
        {
            count[i]++;
        }
    }
    List<int> at = Places(gone, size);
    foreach (int i in at)
    {
        count[i]--;
    }
    foreach (int v in asks)
    {
        bool all = true;
        foreach (int i in Places(v, size))
        {
            all = all && count[i] > 0;
        }
        @out.Add(all);
    }
    return @out;
}
```

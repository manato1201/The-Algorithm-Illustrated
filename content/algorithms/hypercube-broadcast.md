---
name: 超立方体の全員への放送
category: 並行処理・並列アルゴリズム
subcategory: ロックフリー構造・分散協調
complexity: O(log p) 段
summary: 知っている人が毎回 2 倍に増えるように送り、log 段で全員に同じデータを届ける。
---

## 概要

1 台が全員へ順に送ると、台数分の時間がかかる。もらった人も手伝えば、知っている人は 1、2、4、8 と倍になる。番号の 2 進数で、段ごとに 1 桁だけ違う相手に送ると決めれば、だれがだれに送るかを相談しなくて済む。計算機をつなぐライブラリの標準の動き。

## 仕組み

1. 段 k では、知っている人が、番号の k 桁目だけ違う相手に送る
2. 知っている人が 2 倍になる
3. log₂ p 段で全員に届く

## 特性・トレードオフ

- **段の数**: 8 台なら 3 段、1024 台でも 10 段
- **逆に使うと**: 全員の値の合計を、同じ段数で 1 台に集められる

## 実装例

`broadcast(8)` の結果は `[0,1,2,2,3,3,3,3]`(図と同じ入力)。

```python
def broadcast(p: int) -> list[int]:
    step = [-1] * p
    step[0] = 0
    bit = 1
    k = 0
    while bit < p:
        k += 1
        for i in range(bit):
            step[i + bit] = k
        bit *= 2
    return step
```

```typescript
function broadcast(p: number): number[] {
  const step = Array<number>(p).fill(-1);
  step[0] = 0;
  let bit = 1;
  let k = 0;
  while (bit < p) {
    k++;
    for (let i = 0; i < bit; i++) {
      step[i + bit] = k;
    }
    bit *= 2;
  }
  return step;
}
```

```cpp
#include <vector>

std::vector<int> broadcast(int p) {
    std::vector<int> step(p, -1);
    step[0] = 0;
    int bit = 1;
    int k = 0;
    while (bit < p) {
        k++;
        for (int i = 0; i < bit; i++) {
            step[i + bit] = k;
        }
        bit *= 2;
    }
    return step;
}
```

```rust
fn broadcast(p: i32) -> Vec<i32> {
    let mut step = vec![-1; p as usize];
    step[0] = 0;
    let mut bit: i32 = 1;
    let mut k: i32 = 0;
    while bit < p {
        k += 1;
        for i in 0..bit {
            step[(i + bit) as usize] = k;
        }
        bit *= 2;
    }
    step
}
```

```csharp
static List<int> Broadcast(int p)
{
    List<int> step = Enumerable.Repeat(-1, p).ToList();
    step[0] = 0;
    int bit = 1;
    int k = 0;
    while (bit < p)
    {
        k++;
        for (int i = 0; i < bit; i++)
        {
            step[i + bit] = k;
        }
        bit *= 2;
    }
    return step;
}
```

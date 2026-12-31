---
name: MESI(キャッシュの食い違いを防ぐ)
category: 並行処理・並列アルゴリズム
subcategory: 同期・相互排他
complexity: "1 回の読み書きに数回の知らせ"
summary: 計算の部品ごとの手元の写しに 4 つの状態を付け、だれかが書いたら、ほかの写しを使えなくする。
---

## 概要

計算の部品が増えると、それぞれが手元に写しを持つようになった。1 人が書きかえると、ほかの写しは古くなる。毎回みんなに知らせると遅いので、「自分しか持っていない」ことが分かれば黙って書けるようにしたのが、1984 年にイリノイ大学で発表されたこの方法。いまの多くの CPU が、これを広げた形を使っている。

## 仕組み

1. M: 自分だけが、書きかえた写しを持つ
2. E: 自分だけが、元と同じ写しを持つ
3. S: ほかにも同じ写しがある
4. I: 使えない
5. 書く前に、ほかの写しを I にする

## 特性・トレードオフ

- **E の役目**: 書くとき、だれにも知らせずに M になれる
- **遅くなる形**: 同じ場所を代わる代わる書くと、写しが行き来し続ける

## 実装例

`mesi([[0,0],[0,1],[1,0],[2,0],[2,1],[0,0],[1,1],[1,1]])` の結果は `[0,3,0]`(図と同じ入力)。

```python
def mesi(ops: list[list[int]]) -> list[int]:
    # 0 = I、1 = S、2 = E、3 = M
    st = [0] * 3
    news = 0
    for who, write in ops:
        others = 0
        for k in range(3):
            if k != who and st[k] > 0:
                others += 1
        if write == 1:
            if others > 0 or st[who] == 0:
                news += 1
            for k in range(3):
                st[k] = 3 if k == who else 0
        elif st[who] == 0:
            news += 1
            for k in range(3):
                if k != who and st[k] > 0:
                    st[k] = 1
            st[who] = 1 if others > 0 else 2
    return st
```

```typescript
function mesi(ops: number[][]): number[] {
  // 0 = I、1 = S、2 = E、3 = M
  const st = Array<number>(3).fill(0);
  let news = 0;
  for (const [who, write] of ops) {
    let others = 0;
    for (let k = 0; k < 3; k++) {
      if (k !== who && st[k] > 0) {
        others++;
      }
    }
    if (write === 1) {
      if (others > 0 || st[who] === 0) {
        news++;
      }
      for (let k = 0; k < 3; k++) {
        st[k] = k === who ? 3 : 0;
      }
    } else if (st[who] === 0) {
      news++;
      for (let k = 0; k < 3; k++) {
        if (k !== who && st[k] > 0) {
          st[k] = 1;
        }
      }
      st[who] = others > 0 ? 1 : 2;
    }
  }
  return st;
}
```

```cpp
#include <vector>

std::vector<int> mesi(const std::vector<std::vector<int>>& ops) {
    // 0 = I、1 = S、2 = E、3 = M
    std::vector<int> st(3, 0);
    int news = 0;
    for (const auto& item : ops) {
        int who = item[0], write = item[1];
        int others = 0;
        for (int k = 0; k < 3; k++) {
            if (k != who && st[k] > 0) {
                others++;
            }
        }
        if (write == 1) {
            if (others > 0 || st[who] == 0) {
                news++;
            }
            for (int k = 0; k < 3; k++) {
                st[k] = k == who ? 3 : 0;
            }
        } else if (st[who] == 0) {
            news++;
            for (int k = 0; k < 3; k++) {
                if (k != who && st[k] > 0) {
                    st[k] = 1;
                }
            }
            st[who] = others > 0 ? 1 : 2;
        }
    }
    return st;
}
```

```rust
fn mesi(ops: &[Vec<i32>]) -> Vec<i32> {
    // 0 = I、1 = S、2 = E、3 = M
    let mut st = vec![0; 3];
    let mut news: i32 = 0;
    for item in ops {
        let (who, write) = (item[0], item[1]);
        let mut others: i32 = 0;
        for k in 0..3 {
            if k != who && st[k as usize] > 0 {
                others += 1;
            }
        }
        if write == 1 {
            if others > 0 || st[who as usize] == 0 {
                news += 1;
            }
            for k in 0..3 {
                st[k as usize] = if k == who { 3 } else { 0 };
            }
        } else if st[who as usize] == 0 {
            news += 1;
            for k in 0..3 {
                if k != who && st[k as usize] > 0 {
                    st[k as usize] = 1;
                }
            }
            st[who as usize] = if others > 0 { 1 } else { 2 };
        }
    }
    st
}
```

```csharp
static List<int> Mesi(List<List<int>> ops)
{
    // 0 = I、1 = S、2 = E、3 = M
    List<int> st = Enumerable.Repeat(0, 3).ToList();
    int news = 0;
    foreach (var item in ops)
    {
        int who = item[0], write = item[1];
        int others = 0;
        for (int k = 0; k < 3; k++)
        {
            if (k != who && st[k] > 0)
            {
                others++;
            }
        }
        if (write == 1)
        {
            if (others > 0 || st[who] == 0)
            {
                news++;
            }
            for (int k = 0; k < 3; k++)
            {
                st[k] = k == who ? 3 : 0;
            }
        }
        else if (st[who] == 0)
        {
            news++;
            for (int k = 0; k < 3; k++)
            {
                if (k != who && st[k] > 0)
                {
                    st[k] = 1;
                }
            }
            st[who] = others > 0 ? 1 : 2;
        }
    }
    return st;
}
```

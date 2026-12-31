---
name: Space-Saving
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: O(n log k)、場所 O(k)
summary: 札が足りなくなったら、いちばん少ない札を引き継いで、よく出る値を見つける。
---

## 概要

札のない値が来たとき、いちばん数の少ない札を取り上げ、その数を引き継いで 1 足す。よく出る値の札は数が大きいので、取り上げられない。2005 年のこの方法は、少ない場所で上位の値と回数の見積もりが両方得られ、アクセス解析などで広く使われる。

## 仕組み

1. 札があれば 1 足す。余っていれば新しく作る
2. いっぱいなら、最小の札を新しい値に付けかえ、その数 + 1 にする
3. 引き継いだ数を「多く数えすぎているかもしれない分」として覚える

## 特性・トレードオフ

- **保証**: 本当の回数は「数 − 引き継いだ分」以上、「数」以下
- **ミスラ・グリースとの違い**: 少なめではなく、多めに見積もる

## 実装例

`spaceSaving("abacabadaebaf",3)` の結果は `[6,4,3]`(図と同じ入力)。

```python
def space_saving(s: str, k: int) -> list[int]:
    name: list[str] = []
    count: list[int] = []
    over: list[int] = []
    for c in s:
        at = -1
        low = 0
        for i in range(len(name)):
            if name[i] == c:
                at = i
            if count[i] < count[low]:
                low = i
        if at >= 0:
            count[at] += 1
        elif len(name) < k:
            name.append(c)
            count.append(1)
            over.append(0)
        else:
            name[low] = c
            over[low] = count[low]
            count[low] += 1
    return count
```

```typescript
function spaceSaving(s: string, k: number): number[] {
  const name: string[] = [];
  const count: number[] = [];
  const over: number[] = [];
  for (const c of s) {
    let at = -1;
    let low = 0;
    for (let i = 0; i < name.length; i++) {
      if (name[i] === c) {
        at = i;
      }
      if (count[i] < count[low]) {
        low = i;
      }
    }
    if (at >= 0) {
      count[at]++;
    } else if (name.length < k) {
      name.push(c);
      count.push(1);
      over.push(0);
    } else {
      name[low] = c;
      over[low] = count[low];
      count[low]++;
    }
  }
  return count;
}
```

```cpp
#include <string>
#include <vector>

std::vector<int> spaceSaving(const std::string& s, int k) {
    std::vector<char> name;
    std::vector<int> count;
    std::vector<int> over;
    for (char c : s) {
        int at = -1;
        int low = 0;
        for (int i = 0; i < (int)name.size(); i++) {
            if (name[i] == c) {
                at = i;
            }
            if (count[i] < count[low]) {
                low = i;
            }
        }
        if (at >= 0) {
            count[at]++;
        } else if ((int)name.size() < k) {
            name.push_back(c);
            count.push_back(1);
            over.push_back(0);
        } else {
            name[low] = c;
            over[low] = count[low];
            count[low]++;
        }
    }
    return count;
}
```

```rust
fn space_saving(s: &str, k: i32) -> Vec<i32> {
    let mut name: Vec<char> = vec![];
    let mut count: Vec<i32> = vec![];
    let mut over: Vec<i32> = vec![];
    for c in s.chars() {
        let mut at: i32 = -1;
        let mut low: i32 = 0;
        for i in 0..name.len() as i32 {
            if name[i as usize] == c {
                at = i;
            }
            if count[i as usize] < count[low as usize] {
                low = i;
            }
        }
        if at >= 0 {
            count[at as usize] += 1;
        } else if (name.len() as i32) < k {
            name.push(c);
            count.push(1);
            over.push(0);
        } else {
            name[low as usize] = c;
            over[low as usize] = count[low as usize];
            count[low as usize] += 1;
        }
    }
    count
}
```

```csharp
static List<int> SpaceSaving(string s, int k)
{
    var name = new List<char>();
    var count = new List<int>();
    var over = new List<int>();
    foreach (char c in s)
    {
        int at = -1;
        int low = 0;
        for (int i = 0; i < name.Count; i++)
        {
            if (name[i] == c)
            {
                at = i;
            }
            if (count[i] < count[low])
            {
                low = i;
            }
        }
        if (at >= 0)
        {
            count[at]++;
        }
        else if (name.Count < k)
        {
            name.Add(c);
            count.Add(1);
            over.Add(0);
        }
        else
        {
            name[low] = c;
            over[low] = count[low];
            count[low]++;
        }
    }
    return count;
}
```

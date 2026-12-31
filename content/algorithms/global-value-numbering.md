---
name: 値の番号付け
category: コンパイラ・構文解析
subcategory: コード生成・最適化
complexity: O(命令の数)
summary: 同じ計算には同じ番号を付け、名前が違っても答えが同じ計算を見つけて省く。
---

## 概要

「a + b」と「b + a」、別の名前に写しただけの値。文字の並びが違うと、同じ計算だと気づけない。1970 年ごろ、コックとシュワルツは、値に番号を付け、「番号 演算 番号」の組で比べる方法をまとめた。名前ではなく中身で比べるのがこつ。

## 仕組み

1. 変数に、いま入っている値の番号を付ける
2. 計算を「番号・演算・番号」の組に直し、表を引く
3. 同じ組があれば、計算をやめてその値を使う

## 特性・トレードオフ

- **計算量**: 命令の数にほぼ比例(表はハッシュ)
- **こつ**: 足し算は順番をそろえてから表を引く

## 実装例

`valueNumber([["c","a","+","b"],["d","b","+","a"],["e","c","*","d"],["a","c","-","b"],["f","a","+","b"],["g","d","*","c"]])` の結果は `[1,5]`(図と同じ入力)。

```python
def value_number(code: list[list[str]]) -> list[int]:
    num: dict[str, int] = {}
    table: dict[str, int] = {}
    out: list[int] = []
    next_ = 0
    for i in range(len(code)):
        c = code[i]
        for v in [c[1], c[3]]:
            if not v in num:
                num[v] = next_
                next_ += 1
        a = num[c[1]]
        b = num[c[3]]
        if c[2] != "-" and a > b:
            a, b = b, a
        key = str(a) + c[2] + str(b)
        hit = key in table
        if hit:
            out.append(i)
        else:
            table[key] = next_
            next_ += 1
        num[c[0]] = table[key]
    return out
```

```typescript
function valueNumber(code: string[][]): number[] {
  const num = new Map<string, number>();
  const table = new Map<string, number>();
  const out: number[] = [];
  let next = 0;
  for (let i = 0; i < code.length; i++) {
    const c = code[i];
    for (const v of [c[1], c[3]]) {
      if (!num.has(v)) {
        num.set(v, next);
        next++;
      }
    }
    let a = num.get(c[1])!;
    let b = num.get(c[3])!;
    if (c[2] !== "-" && a > b) {
      [a, b] = [b, a];
    }
    const key = String(a) + c[2] + String(b);
    const hit = table.has(key);
    if (hit) {
      out.push(i);
    } else {
      table.set(key, next);
      next++;
    }
    num.set(c[0], table.get(key)!);
  }
  return out;
}
```

```cpp
#include <map>
#include <string>
#include <utility>
#include <vector>

std::vector<int> valueNumber(const std::vector<std::vector<std::string>>& code) {
    std::map<std::string, int> num;
    std::map<std::string, int> table;
    std::vector<int> out;
    int next = 0;
    for (int i = 0; i < (int)code.size(); i++) {
        std::vector<std::string> c = code[i];
        for (const std::string& v : std::vector<std::string>{c[1], c[3]}) {
            if (!(num.count(v) > 0)) {
                num[v] = next;
                next++;
            }
        }
        int a = num.at(c[1]);
        int b = num.at(c[3]);
        if (c[2] != "-" && a > b) {
            std::swap(a, b);
        }
        std::string key = std::to_string(a) + c[2] + std::to_string(b);
        bool hit = table.count(key) > 0;
        if (hit) {
            out.push_back(i);
        } else {
            table[key] = next;
            next++;
        }
        num[c[0]] = table.at(key);
    }
    return out;
}
```

```rust
use std::collections::BTreeMap;

fn value_number(code: &[Vec<String>]) -> Vec<i32> {
    let mut num: BTreeMap<String, i32> = BTreeMap::new();
    let mut table: BTreeMap<String, i32> = BTreeMap::new();
    let mut out: Vec<i32> = vec![];
    let mut next: i32 = 0;
    for i in 0..code.len() as i32 {
        let c = code[i as usize].clone();
        for v in vec![c[1].clone(), c[3].clone()] {
            if !num.contains_key(&v) {
                num.insert(v.clone(), next);
                next += 1;
            }
        }
        let mut a = num[&c[1]];
        let mut b = num[&c[3]];
        if c[2] != "-" && a > b {
            std::mem::swap(&mut a, &mut b);
        }
        let key = format!("{}{}{}", a.to_string(), c[2], b.to_string());
        let hit = table.contains_key(&key);
        if hit {
            out.push(i);
        } else {
            table.insert(key.clone(), next);
            next += 1;
        }
        num.insert(c[0].clone(), table[&key]);
    }
    out
}
```

```csharp
static List<int> ValueNumber(List<List<string>> code)
{
    var num = new Dictionary<string, int>();
    var table = new Dictionary<string, int>();
    var @out = new List<int>();
    int next = 0;
    for (int i = 0; i < code.Count; i++)
    {
        List<string> c = code[i];
        foreach (string v in new List<string> { c[1], c[3] }) {
            if (!num.ContainsKey(v))
            {
                num[v] = next;
                next++;
            }
        }
        int a = num[c[1]];
        int b = num[c[3]];
        if (c[2] != "-" && a > b)
        {
            (a, b) = (b, a);
        }
        string key = a.ToString() + c[2] + b.ToString();
        bool hit = table.ContainsKey(key);
        if (hit)
        {
            @out.Add(i);
        }
        else
        {
            table[key] = next;
            next++;
        }
        num[c[0]] = table[key];
    }
    return @out;
}
```

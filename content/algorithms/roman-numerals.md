---
name: ローマ数字への変換
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(文字数)
summary: 大きい記号から引けるだけ引き、4 や 9 は「引き算の組」を記号として混ぜておくことで、決まり通りの書き方にする。
---

## 概要

古代ローマでは、足し算だけで書いていた時代が長く、4 を IIII と書いた時計もある。いまの「IV は 5 から 1 を引く」書き方は、中世より後に広まった。例外に見える 900・400・90・40・9・4 を最初から表に入れておけば、特別な場合分けがいらなくなる。

## 仕組み

1. 記号と値を、大きい順の表にする(引き算の組も入れる)
2. 引けるうちは引いて、記号を書く
3. 0 になったら終わり

## 特性・トレードオフ

- **読むとき**: 右の記号より小さければ引き、そうでなければ足す
- **範囲**: ふつうの書き方では 3999 まで

## 実装例

`roman(3749)` の結果は `"MMMDCCXLIX"`(図と同じ入力)。

```python
def roman(n: int) -> str:
    value = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1]
    sign = ["M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"]
    left = n
    out = ""
    for i in range(len(value)):
        while left >= value[i]:
            left -= value[i]
            out += sign[i]
    return out
```

```typescript
function roman(n: number): string {
  const value = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
  const sign: string[] = ["M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"];
  let left = n;
  let out = "";
  for (let i = 0; i < value.length; i++) {
    while (left >= value[i]) {
      left -= value[i];
      out += sign[i];
    }
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::string roman(int n) {
    std::vector<int> value = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
    std::vector<std::string> sign = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};
    int left = n;
    std::string out = "";
    for (int i = 0; i < (int)value.size(); i++) {
        while (left >= value[i]) {
            left -= value[i];
            out += sign[i];
        }
    }
    return out;
}
```

```rust
fn roman(n: i32) -> String {
    let value = vec![1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
    let sign = vec!["M".to_string(), "CM".to_string(), "D".to_string(), "CD".to_string(), "C".to_string(), "XC".to_string(), "L".to_string(), "XL".to_string(), "X".to_string(), "IX".to_string(), "V".to_string(), "IV".to_string(), "I".to_string()];
    let mut left = n;
    let mut out = "".to_string();
    for i in 0..value.len() as i32 {
        while left >= value[i as usize] {
            left -= value[i as usize];
            out.push_str(&sign[i as usize]);
        }
    }
    out
}
```

```csharp
static string Roman(int n)
{
    var value = new List<int> { 1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1 };
    var sign = new List<string> { "M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I" };
    int left = n;
    string @out = "";
    for (int i = 0; i < value.Count; i++)
    {
        while (left >= value[i])
        {
            left -= value[i];
            @out += sign[i];
        }
    }
    return @out;
}
```

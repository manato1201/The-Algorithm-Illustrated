---
name: GC スキュー(複製の始まりを探す)
category: バイオインフォマティクス
subcategory: ゲノムアセンブリ
complexity: O(塩基の数)
summary: G なら +1、C なら −1 と足していき、合計がいちばん低くなる場所を、DNA の写し始めの場所と見当をつける。
---

## 概要

細菌の輪の DNA は、1 か所から両側へ写されていく。その途中、片方の鎖だけが長く 1 本のままになるため、C が別の塩基に変わりやすく、G と C の割合に偏りが生まれる。1996 年、ロブリーは、この偏りの符号が変わる場所が写し始めと合うことに気づいた。実験をせず、足し算だけで見当がつく。

## 仕組み

1. 左から読み、G で +1、C で −1 する
2. 合計の折れ線を描く
3. いちばん低い所が、写し始めの候補
4. いちばん高い所が、写し終わりの候補

## 特性・トレードオフ

- **次の手**: その近くで、たんぱく質が付く決まった並びを探す

## 実装例

`skew("CCTACCATCGCCAGGAGTGGTAGGCATGGCTGACCTCAC")` の結果は `12`(図と同じ入力)。

```python
def skew(s: str) -> int:
    v = 0
    low = 0
    high = 0
    at = 0
    end = 0
    for i in range(len(s)):
        if s[i] == "G":
            v += 1
        if s[i] == "C":
            v -= 1
        if v < low:
            low = v
            at = i + 1
        if v > high:
            high = v
            end = i + 1
    return at
```

```typescript
function skew(s: string): number {
  let v = 0;
  let low = 0;
  let high = 0;
  let at = 0;
  let end = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "G") {
      v++;
    }
    if (s[i] === "C") {
      v--;
    }
    if (v < low) {
      low = v;
      at = i + 1;
    }
    if (v > high) {
      high = v;
      end = i + 1;
    }
  }
  return at;
}
```

```cpp
#include <string>

int skew(const std::string& s) {
    int v = 0;
    int low = 0;
    int high = 0;
    int at = 0;
    int end = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        if (s[i] == 'G') {
            v++;
        }
        if (s[i] == 'C') {
            v--;
        }
        if (v < low) {
            low = v;
            at = i + 1;
        }
        if (v > high) {
            high = v;
            end = i + 1;
        }
    }
    return at;
}
```

```rust
fn skew(s: &str) -> i32 {
    let mut v: i32 = 0;
    let mut low: i32 = 0;
    let mut high: i32 = 0;
    let mut at: i32 = 0;
    let mut end: i32 = 0;
    for i in 0..s.len() as i32 {
        if s.as_bytes()[i as usize] as char == 'G' {
            v += 1;
        }
        if s.as_bytes()[i as usize] as char == 'C' {
            v -= 1;
        }
        if v < low {
            low = v;
            at = i + 1;
        }
        if v > high {
            high = v;
            end = i + 1;
        }
    }
    at
}
```

```csharp
static int Skew(string s)
{
    int v = 0;
    int low = 0;
    int high = 0;
    int at = 0;
    int end = 0;
    for (int i = 0; i < s.Length; i++)
    {
        if (s[i] == 'G')
        {
            v++;
        }
        if (s[i] == 'C')
        {
            v--;
        }
        if (v < low)
        {
            low = v;
            at = i + 1;
        }
        if (v > high)
        {
            high = v;
            end = i + 1;
        }
    }
    return at;
}
```

---
name: チョウ・ファスマン法
category: バイオインフォマティクス
subcategory: 構造予測
complexity: O(n)
summary: アミノ酸ごとの「らせんになりやすさ」を窓で平均し、らせんの部分を見積もる。
---

## 概要

1974 年、まだ形の分かったたんぱく質が十数個しかなかったころ、チョウとファスマンは「どのアミノ酸が、どの形の中に多いか」を数え、なりやすさの表を作った。当たるのは 6 割ほどだが、並びから形を当てる研究の出発点になった。

## 仕組み

1. アミノ酸ごとの、らせんになりやすさを表から引く
2. 4 つ以上なりやすいものが集まった 6 文字を、種として探す
3. 両側へ、4 文字の平均が 1 を下回るまで伸ばす

## 特性・トレードオフ

- **当たる割合**: 5〜6 割。まわりの並びを考えないため
- **いま**: 深層学習が、8 割以上を当てる

## 実装例

`chouFasman("GPGAELMAKLLEAGPGS")` の結果は `[1,15]`(図と同じ入力)。

```python
def chou_fasman(s: str) -> list[int]:
    name = list("AELMKGPS")
    rate = [142, 151, 121, 145, 116, 57, 57, 77]
    a = list(s)
    n = len(a)
    v: list[int] = []
    for c in a:
        v.append(rate[name.index(c)])
    i = 0
    while i + 6 <= n:
        good = 0
        for k in range(i, i + 6):
            if v[k] > 100:
                good += 1
        if good < 4:
            i += 1
            continue
        l = i
        r = i + 6
        while r < n and v[r] + v[r - 1] + v[r - 2] + v[r - 3] >= 400:
            r += 1
        while l > 0 and v[l - 1] + v[l] + v[l + 1] + v[l + 2] >= 400:
            l -= 1
        return [l, r]
        i += 1
    return [0, 0]
```

```typescript
function chouFasman(s: string): number[] {
  const name = [..."AELMKGPS"];
  const rate = [142, 151, 121, 145, 116, 57, 57, 77];
  const a = [...s];
  const n = a.length;
  const v: number[] = [];
  for (const c of a) {
    v.push(rate[name.indexOf(c)]);
  }
  for (let i = 0; i + 6 <= n; i++) {
    let good = 0;
    for (let k = i; k < i + 6; k++) {
      if (v[k] > 100) {
        good++;
      }
    }
    if (good < 4) {
      continue;
    }
    let l = i;
    let r = i + 6;
    while (r < n && v[r] + v[r - 1] + v[r - 2] + v[r - 3] >= 400) {
      r++;
    }
    while (l > 0 && v[l - 1] + v[l] + v[l + 1] + v[l + 2] >= 400) {
      l--;
    }
    return [l, r];
  }
  return [0, 0];
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

std::vector<int> chouFasman(const std::string& s) {
    std::vector<char> name = std::vector<char>{'A', 'E', 'L', 'M', 'K', 'G', 'P', 'S'};
    std::vector<int> rate = {142, 151, 121, 145, 116, 57, 57, 77};
    std::vector<char> a = std::vector<char>(s.begin(), s.end());
    int n = (int)a.size();
    std::vector<int> v;
    for (char c : a) {
        v.push_back(rate[(int)(std::find(name.begin(), name.end(), c) - name.begin())]);
    }
    for (int i = 0; i + 6 <= n; i++) {
        int good = 0;
        for (int k = i; k < i + 6; k++) {
            if (v[k] > 100) {
                good++;
            }
        }
        if (good < 4) {
            continue;
        }
        int l = i;
        int r = i + 6;
        while (r < n && v[r] + v[r - 1] + v[r - 2] + v[r - 3] >= 400) {
            r++;
        }
        while (l > 0 && v[l - 1] + v[l] + v[l + 1] + v[l + 2] >= 400) {
            l--;
        }
        return std::vector<int>{l, r};
    }
    return std::vector<int>{0, 0};
}
```

```rust
fn chou_fasman(s: &str) -> Vec<i32> {
    let name = "AELMKGPS".chars().collect::<Vec<char>>();
    let rate = vec![142, 151, 121, 145, 116, 57, 57, 77];
    let a = s.chars().collect::<Vec<char>>();
    let n = a.len() as i32;
    let mut v: Vec<i32> = vec![];
    for &c in &a {
        v.push(rate[(name.iter().position(|v| *v == c).unwrap() as i32) as usize]);
    }
    let mut i: i32 = 0;
    while i + 6 <= n {
        let mut good: i32 = 0;
        for k in i..i + 6 {
            if v[k as usize] > 100 {
                good += 1;
            }
        }
        if good < 4 {
            i += 1;
            continue;
        }
        let mut l = i;
        let mut r = i + 6;
        while r < n && v[r as usize] + v[(r - 1) as usize] + v[(r - 2) as usize] + v[(r - 3) as usize] >= 400 {
            r += 1;
        }
        while l > 0 && v[(l - 1) as usize] + v[l as usize] + v[(l + 1) as usize] + v[(l + 2) as usize] >= 400 {
            l -= 1;
        }
        return vec![l, r];
        i += 1;
    }
    vec![0, 0]
}
```

```csharp
static List<int> ChouFasman(string s)
{
    List<char> name = "AELMKGPS".ToList();
    var rate = new List<int> { 142, 151, 121, 145, 116, 57, 57, 77 };
    List<char> a = s.ToList();
    int n = a.Count;
    var v = new List<int>();
    foreach (char c in a)
    {
        v.Add(rate[name.IndexOf(c)]);
    }
    for (int i = 0; i + 6 <= n; i++)
    {
        int good = 0;
        for (int k = i; k < i + 6; k++)
        {
            if (v[k] > 100)
            {
                good++;
            }
        }
        if (good < 4)
        {
            continue;
        }
        int l = i;
        int r = i + 6;
        while (r < n && v[r] + v[r - 1] + v[r - 2] + v[r - 3] >= 400)
        {
            r++;
        }
        while (l > 0 && v[l - 1] + v[l] + v[l + 1] + v[l + 2] >= 400)
        {
            l--;
        }
        return new List<int> { l, r };
    }
    return new List<int> { 0, 0 };
}
```

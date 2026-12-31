---
name: 多倍長の足し算と掛け算(筆算)
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(桁数²)
summary: "1 桁ずつの箱に分けて、くり上がりを左へ送りながら、とても大きな数を正確に計算する。"
---

## 概要

計算機の整数には大きさの限りがあり、20 桁を超えるとあふれてしまう。人が紙の上で行う筆算を、そのまま配列で行えば、何百桁でも正確に計算できる。暗号や円周率の計算の土台で、多くの言語の「大きな整数」も、初めはこの方法で掛けている。

## 仕組み

1. 下の桁から順に、桁ごとの箱に入れる
2. 掛け算は、i 桁目 × j 桁目を i + j 桁目に足す
3. それぞれの箱を 10 で割り、商を次の箱へ送る

## 特性・トレードオフ

- **計算量**: 足し算は O(n)、掛け算は O(n²)
- **速くするには**: 1 箱に 9 桁入れる、カラツバ法や FFT を使う

## 実装例

`bigMultiply("4096","789")` の結果は `"3231744"`(図と同じ入力)。

```python
def big_multiply(a: str, b: str) -> str:
    x = list(a)
    y = list(b)
    n = len(x)
    m = len(y)
    box = [0] * (n + m)
    for i in range(m):
        for j in range(n):
            box[i + j] += (ord(y[m - 1 - i]) - 48) * (ord(x[n - 1 - j]) - 48)
    i = 0
    while i + 1 < n + m:
        up = box[i] // 10
        box[i + 1] += up
        box[i] %= 10
        i += 1
    out = ""
    top = n + m - 1
    while top > 0 and box[top] == 0:
        top -= 1
    for i in range(top, -1, -1):
        out = out + str(box[i])
    return out
```

```typescript
function bigMultiply(a: string, b: string): string {
  const x = [...a];
  const y = [...b];
  const n = x.length;
  const m = y.length;
  const box = Array<number>(n + m).fill(0);
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      box[i + j] += (y[m - 1 - i].charCodeAt(0) - 48) * (x[n - 1 - j].charCodeAt(0) - 48);
    }
  }
  for (let i = 0; i + 1 < n + m; i++) {
    const up = Math.floor(box[i] / 10);
    box[i + 1] += up;
    box[i] %= 10;
  }
  let out = "";
  let top = n + m - 1;
  while (top > 0 && box[top] === 0) {
    top--;
  }
  for (let i = top; i >= 0; i--) {
    out = out + String(box[i]);
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::string bigMultiply(const std::string& a, const std::string& b) {
    std::vector<char> x = std::vector<char>(a.begin(), a.end());
    std::vector<char> y = std::vector<char>(b.begin(), b.end());
    int n = (int)x.size();
    int m = (int)y.size();
    std::vector<int> box(n + m, 0);
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) {
            box[i + j] += ((int)y[m - 1 - i] - 48) * ((int)x[n - 1 - j] - 48);
        }
    }
    for (int i = 0; i + 1 < n + m; i++) {
        int up = box[i] / 10;
        box[i + 1] += up;
        box[i] %= 10;
    }
    std::string out = "";
    int top = n + m - 1;
    while (top > 0 && box[top] == 0) {
        top--;
    }
    for (int i = top; i >= 0; i--) {
        out = out + std::to_string(box[i]);
    }
    return out;
}
```

```rust
fn big_multiply(a: &str, b: &str) -> String {
    let x = a.chars().collect::<Vec<char>>();
    let y = b.chars().collect::<Vec<char>>();
    let n = x.len() as i32;
    let m = y.len() as i32;
    let mut box_ = vec![0; (n + m) as usize];
    for i in 0..m {
        for j in 0..n {
            box_[(i + j) as usize] += (y[(m - 1 - i) as usize] as i32 - 48) * (x[(n - 1 - j) as usize] as i32 - 48);
        }
    }
    let mut i: i32 = 0;
    while i + 1 < n + m {
        let up = box_[i as usize] / 10;
        box_[(i + 1) as usize] += up;
        box_[i as usize] %= 10;
        i += 1;
    }
    let mut out = "".to_string();
    let mut top = n + m - 1;
    while top > 0 && box_[top as usize] == 0 {
        top -= 1;
    }
    for i in (0..=top).rev() {
        out = format!("{}{}", out, box_[i as usize].to_string());
    }
    out
}
```

```csharp
static string BigMultiply(string a, string b)
{
    List<char> x = a.ToList();
    List<char> y = b.ToList();
    int n = x.Count;
    int m = y.Count;
    List<int> box = Enumerable.Repeat(0, n + m).ToList();
    for (int i = 0; i < m; i++)
    {
        for (int j = 0; j < n; j++)
        {
            box[i + j] += ((int)y[m - 1 - i] - 48) * ((int)x[n - 1 - j] - 48);
        }
    }
    for (int i = 0; i + 1 < n + m; i++)
    {
        int up = box[i] / 10;
        box[i + 1] += up;
        box[i] %= 10;
    }
    string @out = "";
    int top = n + m - 1;
    while (top > 0 && box[top] == 0)
    {
        top--;
    }
    for (int i = top; i >= 0; i--)
    {
        @out = @out + box[i].ToString();
    }
    return @out;
}
```

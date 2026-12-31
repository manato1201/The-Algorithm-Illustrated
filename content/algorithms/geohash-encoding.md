---
name: ジオハッシュ
category: データ構造
subcategory: 空間分割構造
complexity: O(桁数)
summary: 緯度と経度を半分ずつに分けた答えを、交互に並べて短い文字にし、「先頭が同じなら近い」場所の名前を作る。
---

## 概要

2 つの数の組のままでは、ふつうの索引で「近くの店」を探せない。2008 年、ニーマイヤーは、場所を短い文字にするサイトを公開した。先頭の文字が同じ物を集めるだけで、同じ四角の中の場所が全部見つかる。いまも、地図を使うデータベースで広く使われる。

## 仕組み

1. 経度の範囲を半分に分け、右なら 1、左なら 0
2. 緯度の範囲を半分に分け、上なら 1、下なら 0
3. 交互にくり返して、0 と 1 の列を作る
4. 5 桁ずつ、32 種類の文字に直す

## 特性・トレードオフ

- **長くすると**: 1 文字ごとに、四角が 32 分の 1 になる
- **注意**: 境目をはさむと、すぐ近くでも先頭が違う

## 実装例

`geohash(139.77,35.68,3)` の結果は `"xn7"`(図と同じ入力)。

```python
def geohash(lon: float, lat: float, len_: int) -> str:
    letters = "0123456789bcdefghjkmnpqrstuvwxyz"
    x0 = -180.0
    x1 = 180.0
    y0 = -90.0
    y1 = 90.0
    out = ""
    bits: list[int] = []
    for i in range(len_ * 5):
        on = 0
        if i % 2 == 0:
            m = (x0 + x1) / 2
            if lon >= m:
                on = 1
                x0 = m
            else:
                x1 = m
        else:
            m = (y0 + y1) / 2
            if lat >= m:
                on = 1
                y0 = m
            else:
                y1 = m
        bits.append(on)
        if len(bits) % 5 == 0:
            v = 0
            for k in range(len(bits) - 5, len(bits)):
                v = v * 2 + bits[k]
            out += letters[v]
    return out
```

```typescript
function geohash(lon: number, lat: number, len: number): string {
  const letters = "0123456789bcdefghjkmnpqrstuvwxyz";
  let x0 = -180.0;
  let x1 = 180.0;
  let y0 = -90.0;
  let y1 = 90.0;
  let out = "";
  const bits: number[] = [];
  for (let i = 0; i < len * 5; i++) {
    let on = 0;
    if (i % 2 === 0) {
      const m = (x0 + x1) / 2;
      if (lon >= m) {
        on = 1;
        x0 = m;
      } else {
        x1 = m;
      }
    } else {
      const m = (y0 + y1) / 2;
      if (lat >= m) {
        on = 1;
        y0 = m;
      } else {
        y1 = m;
      }
    }
    bits.push(on);
    if (bits.length % 5 === 0) {
      let v = 0;
      for (let k = bits.length - 5; k < bits.length; k++) {
        v = v * 2 + bits[k];
      }
      out += letters[v];
    }
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::string geohash(double lon, double lat, int len) {
    std::string letters = "0123456789bcdefghjkmnpqrstuvwxyz";
    double x0 = -180.0;
    double x1 = 180.0;
    double y0_ = -90.0;
    double y1_ = 90.0;
    std::string out = "";
    std::vector<int> bits;
    for (int i = 0; i < len * 5; i++) {
        int on = 0;
        if (i % 2 == 0) {
            double m = (x0 + x1) / 2;
            if (lon >= m) {
                on = 1;
                x0 = m;
            } else {
                x1 = m;
            }
        } else {
            double m = (y0_ + y1_) / 2;
            if (lat >= m) {
                on = 1;
                y0_ = m;
            } else {
                y1_ = m;
            }
        }
        bits.push_back(on);
        if ((int)bits.size() % 5 == 0) {
            int v = 0;
            for (int k = (int)bits.size() - 5; k < (int)bits.size(); k++) {
                v = v * 2 + bits[k];
            }
            out += letters[v];
        }
    }
    return out;
}
```

```rust
fn geohash(lon: f64, lat: f64, len: i32) -> String {
    let letters = "0123456789bcdefghjkmnpqrstuvwxyz".to_string();
    let mut x0: f64 = -180.0;
    let mut x1: f64 = 180.0;
    let mut y0: f64 = -90.0;
    let mut y1: f64 = 90.0;
    let mut out = "".to_string();
    let mut bits: Vec<i32> = vec![];
    for i in 0..len * 5 {
        let mut on: i32 = 0;
        if i % 2 == 0 {
            let m = (x0 + x1) / 2.0;
            if lon >= m {
                on = 1;
                x0 = m;
            } else {
                x1 = m;
            }
        } else {
            let m = (y0 + y1) / 2.0;
            if lat >= m {
                on = 1;
                y0 = m;
            } else {
                y1 = m;
            }
        }
        bits.push(on);
        if bits.len() as i32 % 5 == 0 {
            let mut v: i32 = 0;
            for k in bits.len() as i32 - 5..bits.len() as i32 {
                v = v * 2 + bits[k as usize];
            }
            out.push(letters.as_bytes()[v as usize] as char);
        }
    }
    out
}
```

```csharp
static string Geohash(double lon, double lat, int len)
{
    string letters = "0123456789bcdefghjkmnpqrstuvwxyz";
    double x0 = -180.0;
    double x1 = 180.0;
    double y0 = -90.0;
    double y1 = 90.0;
    string @out = "";
    var bits = new List<int>();
    for (int i = 0; i < len * 5; i++)
    {
        int on = 0;
        if (i % 2 == 0)
        {
            double m = (x0 + x1) / 2;
            if (lon >= m)
            {
                on = 1;
                x0 = m;
            }
            else
            {
                x1 = m;
            }
        }
        else
        {
            double m = (y0 + y1) / 2;
            if (lat >= m)
            {
                on = 1;
                y0 = m;
            }
            else
            {
                y1 = m;
            }
        }
        bits.Add(on);
        if (bits.Count % 5 == 0)
        {
            int v = 0;
            for (int k = bits.Count - 5; k < bits.Count; k++)
            {
                v = v * 2 + bits[k];
            }
            @out += letters[v];
        }
    }
    return @out;
}
```

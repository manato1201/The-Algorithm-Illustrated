---
name: リード・ソロモン符号
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(k²)
summary: データを多項式の値として余分に送り、いくつか欠けても残りから戻す。
---

## 概要

CD に傷があっても音が出て、QR コードが汚れても読めるのは、この符号のおかげ。k 個の点を通る k − 1 次の曲線は 1 本に決まる。だから曲線の上の点を多めに送っておけば、どれが欠けても、残った k 個から曲線を作り直せる。

## 仕組み

1. データ k 個を、曲線の上の k 個の点と見る
2. 同じ曲線の上の点を、余分に計算して足す
3. 欠けたら、残った k 個の点から曲線を求め、欠けた場所の値を計算する

## 特性・トレードオフ

- **余りの世界で計算**: 小数の誤差が出ない
- **欠けた場所が分かるとき**: 余分な点の数だけ直せる。分からないときはその半分
- **使いどころ**: QR コード、CD、衛星通信、ディスクの RAID6

## 実装例

`reedSolomon([3,1,4,1],7,101,[1,3,6])` の結果は `[3,1,4,1]`(図と同じ入力)。

```python
def inverse(a: int, p: int) -> int:
    r = 1
    for i in range(p - 2):
        r = r * a % p
    return r


def value_at(xs: list[int], ys: list[int], x: int, p: int) -> int:
    total = 0
    for i in range(len(xs)):
        up = ys[i]
        down = 1
        for j in range(len(xs)):
            if j == i:
                continue
            up = up * ((x - xs[j]) % p) % p
            down = down * ((xs[i] - xs[j]) % p) % p
        total = (total + up * inverse(down, p)) % p
    return total


def reed_solomon(data: list[int], n: int, p: int, lost: list[int]) -> list[int]:
    k = len(data)
    sent = data[:]
    for x in range(k, n):
        sent.append(value_at(list(range(k)), data, x, p))
    xs: list[int] = []
    ys: list[int] = []
    for x in range(n):
        if not x in lost:
            xs.append(x)
            ys.append(sent[x])
    out: list[int] = []
    for x in range(k):
        out.append(value_at(xs, ys, x, p))
    return out
```

```typescript
function inverse(a: number, p: number): number {
  let r = 1;
  for (let i = 0; i < p - 2; i++) {
    r = r * a % p;
  }
  return r;
}

function valueAt(xs: number[], ys: number[], x: number, p: number): number {
  let total = 0;
  for (let i = 0; i < xs.length; i++) {
    let up = ys[i];
    let down = 1;
    for (let j = 0; j < xs.length; j++) {
      if (j === i) {
        continue;
      }
      up = up * ((((x - xs[j]) % p) + p) % p) % p;
      down = down * ((((xs[i] - xs[j]) % p) + p) % p) % p;
    }
    total = (total + up * inverse(down, p)) % p;
  }
  return total;
}

function reedSolomon(data: number[], n: number, p: number, lost: number[]): number[] {
  const k = data.length;
  const sent = [...data];
  for (let x = k; x < n; x++) {
    sent.push(valueAt(Array.from({ length: k }, (_, i) => i), data, x, p));
  }
  const xs: number[] = [];
  const ys: number[] = [];
  for (let x = 0; x < n; x++) {
    if (!lost.includes(x)) {
      xs.push(x);
      ys.push(sent[x]);
    }
  }
  const out: number[] = [];
  for (let x = 0; x < k; x++) {
    out.push(valueAt(xs, ys, x, p));
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

int inverse(int a, int p) {
    int r = 1;
    for (int i = 0; i < p - 2; i++) {
        r = r * a % p;
    }
    return r;
}

int valueAt(const std::vector<int>& xs, const std::vector<int>& ys, int x, int p) {
    int total = 0;
    for (int i = 0; i < (int)xs.size(); i++) {
        int up = ys[i];
        int down = 1;
        for (int j = 0; j < (int)xs.size(); j++) {
            if (j == i) {
                continue;
            }
            up = up * (((x - xs[j]) % p + p) % p) % p;
            down = down * (((xs[i] - xs[j]) % p + p) % p) % p;
        }
        total = (total + up * inverse(down, p)) % p;
    }
    return total;
}

std::vector<int> reedSolomon(const std::vector<int>& data, int n, int p, const std::vector<int>& lost) {
    int k = (int)data.size();
    std::vector<int> sent = data;
    for (int x = k; x < n; x++) {
        sent.push_back(valueAt(range(k), data, x, p));
    }
    std::vector<int> xs;
    std::vector<int> ys;
    for (int x = 0; x < n; x++) {
        if (!(std::find(lost.begin(), lost.end(), x) != lost.end())) {
            xs.push_back(x);
            ys.push_back(sent[x]);
        }
    }
    std::vector<int> out;
    for (int x = 0; x < k; x++) {
        out.push_back(valueAt(xs, ys, x, p));
    }
    return out;
}
```

```rust
fn inverse(a: i32, p: i32) -> i32 {
    let mut r: i32 = 1;
    for i in 0..p - 2 {
        r = r * a % p;
    }
    r
}

fn value_at(xs: &[i32], ys: &[i32], x: i32, p: i32) -> i32 {
    let mut total: i32 = 0;
    for i in 0..xs.len() as i32 {
        let mut up = ys[i as usize];
        let mut down: i32 = 1;
        for j in 0..xs.len() as i32 {
            if j == i {
                continue;
            }
            up = up * (x - xs[j as usize]).rem_euclid(p) % p;
            down = down * (xs[i as usize] - xs[j as usize]).rem_euclid(p) % p;
        }
        total = (total + up * inverse(down, p)) % p;
    }
    total
}

fn reed_solomon(data: &[i32], n: i32, p: i32, lost: &[i32]) -> Vec<i32> {
    let k = data.len() as i32;
    let mut sent = data.to_vec();
    for x in k..n {
        sent.push(value_at(&(0..k).collect::<Vec<i32>>(), data, x, p));
    }
    let mut xs: Vec<i32> = vec![];
    let mut ys: Vec<i32> = vec![];
    for x in 0..n {
        if !lost.contains(&x) {
            xs.push(x);
            ys.push(sent[x as usize]);
        }
    }
    let mut out: Vec<i32> = vec![];
    for x in 0..k {
        out.push(value_at(&xs, &ys, x, p));
    }
    out
}
```

```csharp
static int Inverse(int a, int p)
{
    int r = 1;
    for (int i = 0; i < p - 2; i++)
    {
        r = r * a % p;
    }
    return r;
}

static int ValueAt(List<int> xs, List<int> ys, int x, int p)
{
    int total = 0;
    for (int i = 0; i < xs.Count; i++)
    {
        int up = ys[i];
        int down = 1;
        for (int j = 0; j < xs.Count; j++)
        {
            if (j == i)
            {
                continue;
            }
            up = up * (((x - xs[j]) % p + p) % p) % p;
            down = down * (((xs[i] - xs[j]) % p + p) % p) % p;
        }
        total = (total + up * Inverse(down, p)) % p;
    }
    return total;
}

static List<int> ReedSolomon(List<int> data, int n, int p, List<int> lost)
{
    int k = data.Count;
    var sent = new List<int>(data);
    for (int x = k; x < n; x++)
    {
        sent.Add(ValueAt(Enumerable.Range(0, k).ToList(), data, x, p));
    }
    var xs = new List<int>();
    var ys = new List<int>();
    for (int x = 0; x < n; x++)
    {
        if (!lost.Contains(x))
        {
            xs.Add(x);
            ys.Add(sent[x]);
        }
    }
    var @out = new List<int>();
    for (int x = 0; x < k; x++)
    {
        @out.Add(ValueAt(xs, ys, x, p));
    }
    return @out;
}
```

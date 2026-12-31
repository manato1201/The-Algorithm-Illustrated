---
name: リー・チャオ木
category: データ構造
subcategory: 区間・累積クエリ構造
complexity: O(log n)
summary: 直線を 1 本ずつ加えながら、「この x で最も低い直線の値」をすぐに答える。
---

## 概要

2 本の直線は多くて 1 回しか交わらない。だから区間の真ん中で勝った方をその場に残せば、負けた方が勝てるのは左右どちらか片方だけになる。負けた直線をそちらへ送り続けるだけで、いちばん下の輪郭を持つことができる。

## 仕組み

1. 区間の真ん中で、いまの直線と新しい直線を比べる
2. 低い方をその場に残す
3. 高い方は、まだ勝てる可能性がある側の半分へ送る
4. 質問は、葉までの道にある直線の値の最小

## 特性・トレードオフ

- **計算量**: 追加も質問も O(log(x の範囲))
- **使いどころ**: 直線の形をした動的計画法(凸包の技)
- **長所**: 直線をどんな順番で加えてもよい

## 実装例

`liChao([[2,3],[-1,12],[0,6]],8,[1,5,7])` の結果は `[5,6,5]`(図と同じ入力)。

```python
def li_chao(lines: list[list[int]], n: int, asks: list[int]) -> list[int]:
    own = [-1] * (2 * n)
    for i in range(len(lines)):
        v = 1
        lo = 0
        hi = n
        cur = i
        while True:
            if own[v] < 0:
                own[v] = cur
                break
            mid = (lo + hi) // 2
            old = own[v]
            a = lines[cur][0] * mid + lines[cur][1]
            b = lines[old][0] * mid + lines[old][1]
            if a < b:
                own[v] = cur
                cur = old
            keep = own[v]
            if hi - lo == 1:
                break
            # 傾きが大きい方は、左側でだけ勝てる
            if lines[cur][0] > lines[keep][0]:
                v = 2 * v
                hi = mid
            elif lines[cur][0] < lines[keep][0]:
                v = 2 * v + 1
                lo = mid
            else:
                break
    out: list[int] = []
    for x in asks:
        best = 10**9
        v = n + x
        while v > 0:
            if own[v] >= 0:
                best = min(best, lines[own[v]][0] * x + lines[own[v]][1])
            v = v // 2
        out.append(best)
    return out
```

```typescript
function liChao(lines: number[][], n: number, asks: number[]): number[] {
  const own = Array<number>(2 * n).fill(-1);
  for (let i = 0; i < lines.length; i++) {
    let v = 1;
    let lo = 0;
    let hi = n;
    let cur = i;
    while (true) {
      if (own[v] < 0) {
        own[v] = cur;
        break;
      }
      const mid = Math.floor((lo + hi) / 2);
      const old = own[v];
      const a = lines[cur][0] * mid + lines[cur][1];
      const b = lines[old][0] * mid + lines[old][1];
      if (a < b) {
        own[v] = cur;
        cur = old;
      }
      const keep = own[v];
      if (hi - lo === 1) {
        break;
      }
      // 傾きが大きい方は、左側でだけ勝てる
      if (lines[cur][0] > lines[keep][0]) {
        v = 2 * v;
        hi = mid;
      } else if (lines[cur][0] < lines[keep][0]) {
        v = 2 * v + 1;
        lo = mid;
      } else {
        break;
      }
    }
  }
  const out: number[] = [];
  for (const x of asks) {
    let best = 1e9;
    for (let v = n + x; v > 0; v = Math.floor(v / 2)) {
      if (own[v] >= 0) {
        best = Math.min(best, lines[own[v]][0] * x + lines[own[v]][1]);
      }
    }
    out.push(best);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> liChao(const std::vector<std::vector<int>>& lines, int n, const std::vector<int>& asks) {
    std::vector<int> own(2 * n, -1);
    for (int i = 0; i < (int)lines.size(); i++) {
        int v = 1;
        int lo = 0;
        int hi = n;
        int cur = i;
        while (true) {
            if (own[v] < 0) {
                own[v] = cur;
                break;
            }
            int mid = (lo + hi) / 2;
            int old = own[v];
            int a = lines[cur][0] * mid + lines[cur][1];
            int b = lines[old][0] * mid + lines[old][1];
            if (a < b) {
                own[v] = cur;
                cur = old;
            }
            int keep = own[v];
            if (hi - lo == 1) {
                break;
            }
            // 傾きが大きい方は、左側でだけ勝てる
            if (lines[cur][0] > lines[keep][0]) {
                v = 2 * v;
                hi = mid;
            } else if (lines[cur][0] < lines[keep][0]) {
                v = 2 * v + 1;
                lo = mid;
            } else {
                break;
            }
        }
    }
    std::vector<int> out;
    for (int x : asks) {
        int best = 1000000000;
        for (int v = n + x; v > 0; v = v / 2) {
            if (own[v] >= 0) {
                best = std::min(best, lines[own[v]][0] * x + lines[own[v]][1]);
            }
        }
        out.push_back(best);
    }
    return out;
}
```

```rust
fn li_chao(lines: &[Vec<i32>], n: i32, asks: &[i32]) -> Vec<i32> {
    let mut own = vec![-1; (2 * n) as usize];
    for i in 0..lines.len() as i32 {
        let mut v: i32 = 1;
        let mut lo: i32 = 0;
        let mut hi = n;
        let mut cur = i;
        loop {
            if own[v as usize] < 0 {
                own[v as usize] = cur;
                break;
            }
            let mid = (lo + hi) / 2;
            let old = own[v as usize];
            let a = lines[cur as usize][0] * mid + lines[cur as usize][1];
            let b = lines[old as usize][0] * mid + lines[old as usize][1];
            if a < b {
                own[v as usize] = cur;
                cur = old;
            }
            let keep = own[v as usize];
            if hi - lo == 1 {
                break;
            }
            // 傾きが大きい方は、左側でだけ勝てる
            if lines[cur as usize][0] > lines[keep as usize][0] {
                v = 2 * v;
                hi = mid;
            } else if lines[cur as usize][0] < lines[keep as usize][0] {
                v = 2 * v + 1;
                lo = mid;
            } else {
                break;
            }
        }
    }
    let mut out: Vec<i32> = vec![];
    for &x in asks {
        let mut best = 1_000_000_000;
        let mut v = n + x;
        while v > 0 {
            if own[v as usize] >= 0 {
                best = best.min(lines[own[v as usize] as usize][0] * x + lines[own[v as usize] as usize][1]);
            }
            v = v / 2;
        }
        out.push(best);
    }
    out
}
```

```csharp
static List<int> LiChao(List<List<int>> lines, int n, List<int> asks)
{
    List<int> own = Enumerable.Repeat(-1, 2 * n).ToList();
    for (int i = 0; i < lines.Count; i++)
    {
        int v = 1;
        int lo = 0;
        int hi = n;
        int cur = i;
        while (true)
        {
            if (own[v] < 0)
            {
                own[v] = cur;
                break;
            }
            int mid = (lo + hi) / 2;
            int old = own[v];
            int a = lines[cur][0] * mid + lines[cur][1];
            int b = lines[old][0] * mid + lines[old][1];
            if (a < b)
            {
                own[v] = cur;
                cur = old;
            }
            int keep = own[v];
            if (hi - lo == 1)
            {
                break;
            }
            // 傾きが大きい方は、左側でだけ勝てる
            if (lines[cur][0] > lines[keep][0])
            {
                v = 2 * v;
                hi = mid;
            }
            else if (lines[cur][0] < lines[keep][0])
            {
                v = 2 * v + 1;
                lo = mid;
            }
            else
            {
                break;
            }
        }
    }
    var @out = new List<int>();
    foreach (int x in asks)
    {
        int best = 1_000_000_000;
        for (int v = n + x; v > 0; v = v / 2)
        {
            if (own[v] >= 0)
            {
                best = Math.Min(best, lines[own[v]][0] * x + lines[own[v]][1]);
            }
        }
        @out.Add(best);
    }
    return @out;
}
```

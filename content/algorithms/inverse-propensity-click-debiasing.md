---
name: クリックのかたよりの補正
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O(クリックの数)
summary: 上にあるだけで押されやすい分を、「その順位が見られる確率」で割って戻し、本当に良い文書を見つける。
---

## 概要

検索の結果は、1 位にあるだけでよく押される。押された数で学ぶと、いま上にある物がさらに上がり、下の良い物は見つからないままになる。2017 年、ヨアヒムスたちは、見られにくい順位の 1 クリックを重く数えれば、かたよりを打ち消せることを示した。

## 仕組み

1. 順位ごとに、見られる確率を前もって測る
2. クリック 1 回を、1 ÷ 確率 として数える
3. 補った数 ÷ 出した回数 が、本当の良さの見積もり

## 特性・トレードオフ

- **確率の測り方**: ときどき、わざと順番を入れ替えて比べる
- **弱点**: 確率がとても小さい順位では、数が大きく揺れる

## 実装例

`debias([30,80,50,20],[90,60,35,20],400,7)` の結果は `[29.4444,80,50.7143,31.25]`(図と同じ入力)。

```python
def debias(truth: list[int], seen: list[int], shows: int, seed: int) -> list[float]:
    # 文書 i はいつも i 位に出る。truth = 良さ(%)、seen = その順位が見られる確率(%)
    n = len(truth)
    click = [0] * n
    out = [0.0] * n
    s = seed
    for t in range(1, shows + 1):
        for i in range(n):
            s = s * 16807 % 2147483647
            look = s // 64 % 100 < seen[i]
            s = s * 16807 % 2147483647
            if look and s // 64 % 100 < truth[i]:
                click[i] += 1
    for i in range(n):
        out[i] = click[i] * 100 * 100 / (seen[i] * shows)
    return out
```

```typescript
function debias(truth: number[], seen: number[], shows: number, seed: number): number[] {
  // 文書 i はいつも i 位に出る。truth = 良さ(%)、seen = その順位が見られる確率(%)
  const n = truth.length;
  const click = Array<number>(n).fill(0);
  const out = Array<number>(n).fill(0.0);
  let s = seed;
  for (let t = 1; t <= shows; t++) {
    for (let i = 0; i < n; i++) {
      s = (s * 16807) % 2147483647;
      const look = Math.floor(s / 64) % 100 < seen[i];
      s = (s * 16807) % 2147483647;
      if (look && Math.floor(s / 64) % 100 < truth[i]) {
        click[i]++;
      }
    }
  }
  for (let i = 0; i < n; i++) {
    out[i] = click[i] * 100 * 100 / (seen[i] * shows);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> debias(const std::vector<long long>& truth, const std::vector<long long>& seen, long long shows, long long seed) {
    // 文書 i はいつも i 位に出る。truth = 良さ(%)、seen = その順位が見られる確率(%)
    long long n = (long long)truth.size();
    std::vector<long long> click(n, 0);
    std::vector<double> out(n, 0.0);
    long long s = seed;
    for (long long t = 1; t <= shows; t++) {
        for (long long i = 0; i < n; i++) {
            s = s * 16807 % 2147483647;
            bool look = s / 64 % 100 < seen[i];
            s = s * 16807 % 2147483647;
            if (look && s / 64 % 100 < truth[i]) {
                click[i]++;
            }
        }
    }
    for (long long i = 0; i < n; i++) {
        out[i] = (double)(click[i] * 100 * 100) / (seen[i] * shows);
    }
    return out;
}
```

```rust
fn debias(truth: &[i64], seen: &[i64], shows: i64, seed: i64) -> Vec<f64> {
    // 文書 i はいつも i 位に出る。truth = 良さ(%)、seen = その順位が見られる確率(%)
    let n = truth.len() as i64;
    let mut click = vec![0; n as usize];
    let mut out = vec![0.0_f64; n as usize];
    let mut s = seed;
    for t in 1..=shows {
        for i in 0..n {
            s = s * 16807 % 2147483647;
            let look = s / 64 % 100 < seen[i as usize];
            s = s * 16807 % 2147483647;
            if look && s / 64 % 100 < truth[i as usize] {
                click[i as usize] += 1;
            }
        }
    }
    for i in 0..n {
        out[i as usize] = (click[i as usize] * 100 * 100) as f64 / (seen[i as usize] * shows) as f64;
    }
    out
}
```

```csharp
static List<double> Debias(List<long> truth, List<long> seen, long shows, long seed)
{
    // 文書 i はいつも i 位に出る。truth = 良さ(%)、seen = その順位が見られる確率(%)
    long n = truth.Count;
    List<long> click = Enumerable.Repeat((long)0, (int)n).ToList();
    List<double> @out = Enumerable.Repeat(0.0, (int)n).ToList();
    long s = seed;
    for (long t = 1; t <= shows; t++)
    {
        for (long i = 0; i < n; i++)
        {
            s = s * 16807 % 2147483647;
            bool look = s / 64 % 100 < seen[(int)i];
            s = s * 16807 % 2147483647;
            if (look && s / 64 % 100 < truth[(int)i])
            {
                click[(int)i]++;
            }
        }
    }
    for (long i = 0; i < n; i++)
    {
        @out[(int)i] = (double)(click[(int)i] * 100 * 100) / (seen[(int)i] * shows);
    }
    return @out;
}
```

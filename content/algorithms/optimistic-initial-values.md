---
name: 楽観的な初期値
category: 強化学習
subcategory: モデルベース・探索
complexity: "1 回が O(腕の数)"
summary: まだ試していない腕の点を高すぎる値で始め、いちばん高い腕を選ぶだけで、全部を試させる。
---

## 概要

探すためにわざと損なくじを混ぜるのは、もったいない。初めの点をありえないほど高くしておけば、試した腕は必ずがっかりして点が下がり、まだの腕がいちばん高くなる。くじを一度も使わないのに、ひと通り試してからよい腕に落ち着く、うまい工夫。

## 仕組み

1. 全部の腕の点を、ありえないほど高くする
2. いちばん点の高い腕を選ぶ
3. もらった得へ少し近づける。くり返す

## 特性・トレードオフ

- **長所**: くじを使わないので、動きがいつも同じ
- **弱点**: 腕のよさが途中で変わると、もう探しに行かない

## 実装例

`optimistic([3,6,4,8,5],22)` の結果は `3`(図と同じ入力)。

```python
def optimistic(real: list[int], steps: int) -> int:
    n = len(real)
    q = [20.0] * n
    times = [0] * n
    k = 0
    for t in range(steps):
        k = 0
        for i in range(1, n):
            if q[i] > q[k]:
                k = i
        # 得は、本当のよさのまわりで 1 だけ揺れる
        r = real[k] + t % 3 - 1
        q[k] += 0.4 * (r - q[k])
        times[k] += 1
    return k
```

```typescript
function optimistic(real: number[], steps: number): number {
  const n = real.length;
  const q = Array<number>(n).fill(20.0);
  const times = Array<number>(n).fill(0);
  let k = 0;
  for (let t = 0; t < steps; t++) {
    k = 0;
    for (let i = 1; i < n; i++) {
      if (q[i] > q[k]) {
        k = i;
      }
    }
    // 得は、本当のよさのまわりで 1 だけ揺れる
    const r = real[k] + t % 3 - 1;
    q[k] += 0.4 * (r - q[k]);
    times[k]++;
  }
  return k;
}
```

```cpp
#include <vector>

int optimistic(const std::vector<int>& real, int steps) {
    int n = (int)real.size();
    std::vector<double> q(n, 20.0);
    std::vector<int> times(n, 0);
    int k = 0;
    for (int t = 0; t < steps; t++) {
        k = 0;
        for (int i = 1; i < n; i++) {
            if (q[i] > q[k]) {
                k = i;
            }
        }
        // 得は、本当のよさのまわりで 1 だけ揺れる
        int r = real[k] + t % 3 - 1;
        q[k] += 0.4 * (r - q[k]);
        times[k]++;
    }
    return k;
}
```

```rust
fn optimistic(real: &[i32], steps: i32) -> i32 {
    let n = real.len() as i32;
    let mut q = vec![20.0_f64; n as usize];
    let mut times = vec![0; n as usize];
    let mut k: i32 = 0;
    for t in 0..steps {
        k = 0;
        for i in 1..n {
            if q[i as usize] > q[k as usize] {
                k = i;
            }
        }
        // 得は、本当のよさのまわりで 1 だけ揺れる
        let r = real[k as usize] + t % 3 - 1;
        q[k as usize] += 0.4 * (r as f64 - q[k as usize]);
        times[k as usize] += 1;
    }
    k
}
```

```csharp
static int Optimistic(List<int> real, int steps)
{
    int n = real.Count;
    List<double> q = Enumerable.Repeat(20.0, n).ToList();
    List<int> times = Enumerable.Repeat(0, n).ToList();
    int k = 0;
    for (int t = 0; t < steps; t++)
    {
        k = 0;
        for (int i = 1; i < n; i++)
        {
            if (q[i] > q[k])
            {
                k = i;
            }
        }
        // 得は、本当のよさのまわりで 1 だけ揺れる
        int r = real[k] + t % 3 - 1;
        q[k] += 0.4 * (r - q[k]);
        times[k]++;
    }
    return k;
}
```

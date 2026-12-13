---
name: Lookaheadオプティマイザ
category: 機械学習
subcategory: 最適化基礎
complexity: 内側オプティマイザの1ステップと同じ(同期はパラメータ数に比例)
summary: 内側のオプティマイザに速い重みをk歩進ませ、遅い重みをその方向へ少しだけ寄せる同期を繰り返すことで、振動の影響を弱めながら先読みとして働かせるラッパー型の最適化手法。
---

## 概要

勾配降下や[Adam](/algorithms/adam-optimizer)は、谷の壁にぶつかって振動しながら進むことが多く、学習率を下げると振動は収まるが進みも遅くなる。Lookaheadは既存のオプティマイザを内側に包むラッパーで、「速い重み」と「遅い重み」の2組を持つ。速い重みは内側のオプティマイザで k 歩自由に進み、遅い重みは速い重みの到達点の方向へ割合 α だけ寄る。速い重みは遅い重みの位置に戻して再出発する。k 歩分の軌跡の終点方向だけを割合 α で取り込むため、振動の影響は弱まる場合があり、進むべき方向は先読みとして残る(平均化が保証されるわけではない)。

## 仕組み

1. 遅い重み φ と速い重み θ を同じ初期値で用意する
2. 速い重み θ を内側のオプティマイザ(ここでは素の勾配降下)で k 歩更新する。この間 φ は動かない
3. 同期: φ ← φ + α・(θ − φ) とし、遅い重みを速い重みの方向へ α(典型的に0.5)だけ寄せる
4. 速い重みを θ ← φ と戻し、次のラウンドを始める
5. 最終的に使うのは遅い重み φ である。k と α が追加のハイパーパラメータになる

## 特性・トレードオフ

- **既存手法に被せられる**: 内側はSGDでもAdamでもよく、状態もそのまま使える。追加のメモリはパラメータ1組分である
- **振動の抑制**: 学習率を高めに保ったまま振動を抑えられる場合があり、ハイパーパラメータへの感度が下がることが報告されている
- **効果は条件依存**: k が大きすぎると速い重みが遠くへ行き過ぎ、α が小さいと進みが遅くなる。常に対象の課題で効くとは限らない

## 使うときの注意

- 評価・保存に使うのは遅い重みの方であり、速い重みを誤って使うと効果が消える
- 内側オプティマイザの状態(モーメンタムなど)は同期でリセットせず、そのまま持ち越すのが通常の実装である

## 実装例

```python
def optimize(initial, grad_fn, lr=0.01, rounds=20, k=5, alpha=0.5):
    slow = list(initial)   # 遅い重み(最終的に使う)
    for _ in range(rounds):
        fast = list(slow)  # 速い重みは遅い重みから出発
        for _ in range(k):
            grads = grad_fn(fast)
            fast = [f - lr * g for f, g in zip(fast, grads)]
        # 同期: 速い重みの方向へ alpha だけ寄せる
        slow = [s + alpha * (f - s) for s, f in zip(slow, fast)]
    return slow
```

```typescript
function optimize(
  initial: number[], gradFn: (p: number[]) => number[],
  lr = 0.01, rounds = 20, k = 5, alpha = 0.5,
): number[] {
  let slow = [...initial]; // 遅い重み(最終的に使う)
  for (let r = 0; r < rounds; r++) {
    let fast = [...slow]; // 速い重みは遅い重みから出発
    for (let i = 0; i < k; i++) {
      const grads = gradFn(fast);
      fast = fast.map((f, j) => f - lr * grads[j]);
    }
    // 同期: 速い重みの方向へ alpha だけ寄せる
    slow = slow.map((s, j) => s + alpha * (fast[j] - s));
  }
  return slow;
}
```

```cpp
#include <functional>
#include <vector>

std::vector<double> optimize(
    std::vector<double> slow,
    std::function<std::vector<double>(const std::vector<double>&)> gradFn,
    double lr = 0.01, int rounds = 20, int k = 5, double alpha = 0.5) {
    for (int r = 0; r < rounds; r++) {
        std::vector<double> fast = slow;  // 速い重みは遅い重みから出発
        for (int i = 0; i < k; i++) {
            auto grads = gradFn(fast);
            for (size_t j = 0; j < fast.size(); j++) fast[j] -= lr * grads[j];
        }
        // 同期: 速い重みの方向へ alpha だけ寄せる
        for (size_t j = 0; j < slow.size(); j++) slow[j] += alpha * (fast[j] - slow[j]);
    }
    return slow;
}
```

```rust
fn optimize(
    initial: Vec<f64>, grad_fn: impl Fn(&[f64]) -> Vec<f64>,
    lr: f64, rounds: i32, k: i32, alpha: f64,
) -> Vec<f64> {
    let mut slow = initial; // 遅い重み(最終的に使う)
    for _ in 0..rounds {
        let mut fast = slow.clone(); // 速い重みは遅い重みから出発
        for _ in 0..k {
            let grads = grad_fn(&fast);
            for j in 0..fast.len() {
                fast[j] -= lr * grads[j];
            }
        }
        // 同期: 速い重みの方向へ alpha だけ寄せる
        for j in 0..slow.len() {
            slow[j] += alpha * (fast[j] - slow[j]);
        }
    }
    slow
}
```

```csharp
static double[] Optimize(
    double[] initial, Func<double[], double[]> gradFn,
    double lr = 0.01, int rounds = 20, int k = 5, double alpha = 0.5)
{
    var slow = (double[])initial.Clone(); // 遅い重み(最終的に使う)
    for (int r = 0; r < rounds; r++)
    {
        var fast = (double[])slow.Clone(); // 速い重みは遅い重みから出発
        for (int i = 0; i < k; i++)
        {
            var grads = gradFn(fast);
            for (int j = 0; j < fast.Length; j++) fast[j] -= lr * grads[j];
        }
        // 同期: 速い重みの方向へ alpha だけ寄せる
        for (int j = 0; j < slow.Length; j++) slow[j] += alpha * (fast[j] - slow[j]);
    }
    return slow;
}
```

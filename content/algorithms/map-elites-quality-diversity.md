---
name: MAP-Elites(品質多様性最適化)
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: 候補1個の評価+アーカイブ更新 O(1)(ビン引きが定数時間の場合。実装例の親選択は埋まったビンの走査で O(ビン数))
summary: 行動記述子の空間をビンに分け、各ビンで最も適応度の高い解だけを残すアーカイブを育てることで、単一の最適解ではなく多様で高品質な解の地図を得る品質多様性アルゴリズム。
---

## 概要

通常の最適化は最良の解を1つ返すが、ロボットの歩行やゲームのレベル生成のように「性能は高いが振る舞いの異なる解を多数ほしい」場面がある。MAP-Elitesは解の振る舞いを表す行動記述子(歩行速度や姿勢、レベルの広さなど)の空間を格子状のビンに分け、各ビンについて「その振る舞いの範囲で最も適応度の高い解」だけを保持する。候補はランダム生成やアーカイブ内の解の突然変異で作り、属するビンの既存解より良ければ置き換える。探索は多様性の維持と品質の向上を同時に進める形になる。

## 仕組み

1. 行動記述子の範囲をビンに分割し、全ビンを空のアーカイブを用意する
2. 候補解を生成する(初期はランダム、以降はアーカイブから選んだ解の突然変異や交叉)
3. 候補の適応度と行動記述子を評価し、属するビンを決める
4. ビンが空か、候補の適応度が既存の解より高ければ、候補をそのビンのエリートとして保存する。そうでなければ捨てる
5. 予算を使い切るまで繰り返す。成果物は埋まったビン全体の地図である

## 特性・トレードオフ

- **多様な解の集合**: 性能と振る舞いのトレードオフが地図として見え、環境が変わったときに別のビンの解へ切り替えられる
- **記述子の設計が要**: ビンの切り方と記述子の選び方で結果が大きく変わる。次元が増えるとビン数が指数的に膨らむ
- **使いどころ**: ロボット制御、ゲームコンテンツ生成、材料・形状設計など、高品質な多様性自体が価値になる問題

## 使うときの注意

- 適応度だけを追うと一部のビンに偏るため、親の選択はアーカイブから一様に行うのが基本である
- ビンが細かすぎると各ビンの品質が上がらず、粗すぎると多様性が失われる

## 実装例

```python
def make_lcg(seed):
    state = seed & 0xFFFFFFFF
    def rng():
        nonlocal state
        state = (1664525 * state + 1013904223) & 0xFFFFFFFF
        return state / 4294967296.0
    return rng

def map_elites(fitness_fn, samples=1000, bins=10, lo=0.0, hi=10.0, seed=1):
    # 解は区間 [lo, hi] の実数、行動記述子は解そのものとする
    rng = make_lcg(seed)
    archive = [None] * bins  # 各ビンの (解, 適応度)
    for _ in range(samples):
        filled = [entry for entry in archive if entry is not None]
        if filled and rng() < 0.8:
            # アーカイブから一様に選んだ解を突然変異させる
            parent = filled[int(rng() * len(filled))][0]
            x = parent + (rng() * 2 - 1) * 0.5
        else:
            x = lo + rng() * (hi - lo)
        x = min(max(x, lo), hi)
        fitness = fitness_fn(x)
        bin_index = min(bins - 1, int((x - lo) / (hi - lo) * bins))
        if archive[bin_index] is None or fitness > archive[bin_index][1]:
            archive[bin_index] = (x, fitness)
    return archive
```

```typescript
function makeLcg(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function mapElites(
  fitnessFn: (x: number) => number, samples = 1000, bins = 10,
  lo = 0.0, hi = 10.0, seed = 1,
): ([number, number] | null)[] {
  // 解は区間 [lo, hi] の実数、行動記述子は解そのものとする
  const rng = makeLcg(seed);
  const archive: ([number, number] | null)[] = new Array(bins).fill(null);
  for (let s = 0; s < samples; s++) {
    const filled = archive.filter((e): e is [number, number] => e !== null);
    let x: number;
    if (filled.length > 0 && rng() < 0.8) {
      // アーカイブから一様に選んだ解を突然変異させる
      const parent = filled[Math.floor(rng() * filled.length)][0];
      x = parent + (rng() * 2 - 1) * 0.5;
    } else {
      x = lo + rng() * (hi - lo);
    }
    x = Math.min(Math.max(x, lo), hi);
    const fitness = fitnessFn(x);
    const binIndex = Math.min(bins - 1, Math.floor(((x - lo) / (hi - lo)) * bins));
    if (archive[binIndex] === null || fitness > archive[binIndex][1]) {
      archive[binIndex] = [x, fitness];
    }
  }
  return archive;
}
```

```cpp
#include <algorithm>
#include <cstdint>
#include <functional>
#include <optional>
#include <utility>
#include <vector>

struct Lcg {
    uint32_t state;
    explicit Lcg(uint32_t seed) : state(seed) {}
    double operator()() {
        state = 1664525u * state + 1013904223u;
        return state / 4294967296.0;
    }
};

std::vector<std::optional<std::pair<double, double>>> mapElites(
    std::function<double(double)> fitnessFn, int samples = 1000, int bins = 10,
    double lo = 0.0, double hi = 10.0, uint32_t seed = 1) {
    // 解は区間 [lo, hi] の実数、行動記述子は解そのものとする
    Lcg rng(seed);
    std::vector<std::optional<std::pair<double, double>>> archive(bins);
    for (int s = 0; s < samples; s++) {
        std::vector<std::pair<double, double>> filled;
        for (auto& e : archive) if (e) filled.push_back(*e);
        double x;
        if (!filled.empty() && rng() < 0.8) {
            // アーカイブから一様に選んだ解を突然変異させる
            double parent = filled[(int)(rng() * filled.size())].first;
            x = parent + (rng() * 2 - 1) * 0.5;
        } else {
            x = lo + rng() * (hi - lo);
        }
        x = std::min(std::max(x, lo), hi);
        double fitness = fitnessFn(x);
        int binIndex = std::min(bins - 1, (int)((x - lo) / (hi - lo) * bins));
        if (!archive[binIndex] || fitness > archive[binIndex]->second) {
            archive[binIndex] = std::make_pair(x, fitness);
        }
    }
    return archive;
}
```

```rust
struct Lcg { state: u32 }
impl Lcg {
    fn next(&mut self) -> f64 {
        self.state = self.state.wrapping_mul(1664525).wrapping_add(1013904223);
        self.state as f64 / 4294967296.0
    }
}

fn map_elites(
    fitness_fn: impl Fn(f64) -> f64, samples: i32, bins: usize,
    lo: f64, hi: f64, seed: u32,
) -> Vec<Option<(f64, f64)>> {
    // 解は区間 [lo, hi] の実数、行動記述子は解そのものとする
    let mut rng = Lcg { state: seed };
    let mut archive: Vec<Option<(f64, f64)>> = vec![None; bins];
    for _ in 0..samples {
        let filled: Vec<(f64, f64)> = archive.iter().flatten().copied().collect();
        let x = if !filled.is_empty() && rng.next() < 0.8 {
            // アーカイブから一様に選んだ解を突然変異させる
            let parent = filled[(rng.next() * filled.len() as f64) as usize].0;
            parent + (rng.next() * 2.0 - 1.0) * 0.5
        } else {
            lo + rng.next() * (hi - lo)
        };
        let x = x.clamp(lo, hi);
        let fitness = fitness_fn(x);
        let bin_index = (((x - lo) / (hi - lo) * bins as f64) as usize).min(bins - 1);
        if archive[bin_index].is_none() || fitness > archive[bin_index].unwrap().1 {
            archive[bin_index] = Some((x, fitness));
        }
    }
    archive
}
```

```csharp
sealed class Lcg
{
    private uint state;
    public Lcg(uint seed) => state = seed;
    public double Next()
    {
        state = unchecked(1664525u * state + 1013904223u);
        return state / 4294967296.0;
    }
}

static (double X, double Fitness)?[] MapElites(
    Func<double, double> fitnessFn, int samples = 1000, int bins = 10,
    double lo = 0.0, double hi = 10.0, uint seed = 1)
{
    // 解は区間 [lo, hi] の実数、行動記述子は解そのものとする
    var rng = new Lcg(seed);
    var archive = new (double X, double Fitness)?[bins];
    for (int s = 0; s < samples; s++)
    {
        var filled = archive.Where(e => e.HasValue).Select(e => e!.Value).ToList();
        double x;
        if (filled.Count > 0 && rng.Next() < 0.8)
        {
            // アーカイブから一様に選んだ解を突然変異させる
            double parent = filled[(int)(rng.Next() * filled.Count)].X;
            x = parent + (rng.Next() * 2 - 1) * 0.5;
        }
        else
        {
            x = lo + rng.Next() * (hi - lo);
        }
        x = Math.Min(Math.Max(x, lo), hi);
        double fitness = fitnessFn(x);
        int binIndex = Math.Min(bins - 1, (int)((x - lo) / (hi - lo) * bins));
        if (archive[binIndex] is null || fitness > archive[binIndex]!.Value.Fitness)
            archive[binIndex] = (x, fitness);
    }
    return archive;
}
```

---
name: 捕食者ー被食者群れモデル
category: シミュレーション・群知能
subcategory: 群れ行動シミュレーション
complexity: O(n・m)(単純実装、nは被食者数、mは捕食者数)
summary: Boidsの分離・整列・結合の3ルールに、捕食者から逃げる回避力を加えることで、群れが襲撃者を包み込むように分裂・再結合する実際の魚群の逃避行動に近い挙動が再現される。
---

## 概要

[Boidsアルゴリズム](/algorithms/boids)は分離・整列・結合という3つの力だけで群れらしい動きを生み出したが、現実の群れ行動の多くは「捕食者から逃げる」という切実な動機によって形作られている。イワシの群れがサメやイルカに襲われたとき、群れは一様に散り散りになるのではなく、**捕食者を避けるように波打つ形で分裂し、危険が去るとまた再結合する**——こうした「噴水効果(fountain effect)」や「分裂・融合(split-and-merge)」と呼ばれる逃避パターンが観察されている。捕食者ー被食者群れモデルは、Boidsの3ルールに「捕食者からの回避力」という第4のルールを加えることで、この現実的な逃避行動を再現する群れシミュレーションである。

## 仕組み

被食者(prey)は、[Boids](/algorithms/boids)と同じ3つの近傍ルールに加えて、捕食者からの回避力を毎ステップ計算する。

1. **分離**: 近すぎる仲間の被食者から離れる方向に力がかかる(衝突回避)
2. **整列**: 近傍の仲間の被食者の平均進行方向に自分の向きを合わせる
3. **結合**: 近傍の仲間の被食者の重心に向かって引き寄せられる
4. **捕食者回避**: 一定の警戒半径以内に捕食者がいれば、その捕食者から遠ざかる方向に、距離が近いほど強い力がかかる。この力は通常、他の3つのルールよりも大きな重みを持たせる(命に関わる行動は群れの結束より優先される)

捕食者(predator)は、被食者よりも単純な規則で動く——**最も近い被食者(または被食者群の重心)に向かって追跡する**だけでよい。捕食者の追跡と被食者の回避力が拮抗することで、被食者の群れは捕食者が接近すると分裂して左右に避け(噴水効果)、捕食者が通り過ぎると再び1つの群れに融合する、という動的なパターンが自然に生まれる。

| 個体             | 主な力                           | 効果                                                 |
| ---------------- | -------------------------------- | ---------------------------------------------------- |
| 被食者(prey)     | 分離・整列・結合(Boidsの3ルール) | 群れとしてのまとまりを維持する                       |
| 被食者(prey)     | 捕食者回避(最も強い重み)         | 捕食者から逃げ、群れが分裂・再結合するきっかけになる |
| 捕食者(predator) | 追跡(最も近い被食者または重心へ) | 群れを崩し、個体を群れから孤立させようとする         |

## 特性・トレードオフ

- **計算量**: 素朴な実装では、被食者`n`匹それぞれが仲間`n`匹・捕食者`m`匹の両方との距離を計算するためO(n・(n+m))。[Boids](/algorithms/boids)と同様、空間分割(グリッドや四分木)による近傍探索の高速化が有効
- **群れの分裂・再結合という創発的パターン**: 個々の被食者は「捕食者から逃げる」という単純な反応をしているだけなのに、群れ全体としては捕食者を避けて渦を巻くように分裂し、危険が去ると再結合する——実際のイワシ・ニシンの群れで観察される回避パターンに近い挙動が、中央集権的な制御なしに現れる
- **捕食者側の戦略との相互作用**: 捕食者が「群れの重心」を狙うか「最も近い個体(=孤立しやすい個体)」を狙うかによって、被食者側の群れがどう分裂するかが変わる。捕食者の追跡戦略と被食者の群れ形成則を組み合わせることで、生態学における「群れることによる希釈効果(dilution effect、群れが大きいほど個体が襲われる確率が下がる)」のような現象も再現・検証できる
- **[Boids](/algorithms/boids)・[Vicsekモデル](/algorithms/vicsek-model)との対比**: Boidsが群れの内部力学(分離・整列・結合)だけに注目し、Vicsekモデルが整列だけに単純化した統計物理学的なモデルであるのに対し、捕食者ー被食者群れモデルは「群れの外からの脅威」という外的要因を導入することで、群れ形成の**適応的な意味**(捕食を逃れるための戦略としての群れ)を扱えるようにした発展形といえる
- **使いどころ**: 魚群・鳥群の捕食回避行動の生態学的なシミュレーション、ゲーム・映像作品における「襲われて逃げ惑う群衆」のCG表現、群知能に基づくロボット群の危険回避アルゴリズムの着想元、進化シミュレーションにおける群れサイズと生存率の関係の分析

## 実装例

被食者は`(x, y, vx, vy)`、捕食者は`(x, y, vx, vy)`のタプルで表す。

```python
import math


def limit(vx: float, vy: float, max_val: float) -> tuple[float, float]:
    mag = math.hypot(vx, vy)
    if mag > max_val and mag > 0:
        return vx / mag * max_val, vy / mag * max_val
    return vx, vy


def predator_prey_step(
    prey: list[tuple[float, float, float, float]],
    predators: list[tuple[float, float, float, float]],
    perception: float = 50.0, sep_dist: float = 25.0,
    danger_radius: float = 80.0, predator_speed: float = 3.0,
    max_speed: float = 4.0, max_force: float = 0.15,
    w_sep: float = 1.5, w_ali: float = 1.0, w_coh: float = 1.0, w_flee: float = 3.0,
) -> tuple[list[tuple[float, float, float, float]], list[tuple[float, float, float, float]]]:
    n = len(prey)

    new_prey = []
    for i in range(n):
        xi, yi, vxi, vyi = prey[i]
        sep_x = sep_y = ali_x = ali_y = coh_x = coh_y = flee_x = flee_y = 0.0
        sep_count = neighbor_count = 0

        for j in range(n):
            if i == j:
                continue
            xj, yj, vxj, vyj = prey[j]
            dx, dy = xi - xj, yi - yj
            d = math.hypot(dx, dy)
            if 0 < d < perception:
                neighbor_count += 1
                ali_x += vxj
                ali_y += vyj
                coh_x += xj
                coh_y += yj
                if d < sep_dist:
                    sep_x += dx / d
                    sep_y += dy / d
                    sep_count += 1

        # 捕食者回避: 警戒半径内の捕食者から離れる方向に、距離が近いほど強い力
        for px, py, _, _ in predators:
            dx, dy = xi - px, yi - py
            d = math.hypot(dx, dy)
            if 0 < d < danger_radius:
                strength = (danger_radius - d) / danger_radius
                flee_x += (dx / d) * strength
                flee_y += (dy / d) * strength

        ax = ay = 0.0
        if sep_count > 0:
            ax += sep_x / sep_count * w_sep
            ay += sep_y / sep_count * w_sep
        if neighbor_count > 0:
            ax_ali, ay_ali = limit(ali_x / neighbor_count, ali_y / neighbor_count, max_force)
            ax += ax_ali * w_ali
            ay += ay_ali * w_ali
            cx, cy = limit(coh_x / neighbor_count - xi, coh_y / neighbor_count - yi, max_force)
            ax += cx * w_coh
            ay += cy * w_coh
        ax += flee_x * w_flee
        ay += flee_y * w_flee

        nvx, nvy = limit(vxi + ax, vyi + ay, max_speed)
        new_prey.append((xi + nvx, yi + nvy, nvx, nvy))

    # 捕食者: 最も近い被食者へ向かって単純に追跡する
    new_predators = []
    for px, py, pvx, pvy in predators:
        nearest = min(prey, key=lambda p: math.hypot(p[0] - px, p[1] - py))
        dx, dy = nearest[0] - px, nearest[1] - py
        d = math.hypot(dx, dy)
        if d > 0:
            tvx, tvy = dx / d * predator_speed, dy / d * predator_speed
        else:
            tvx, tvy = pvx, pvy
        new_predators.append((px + tvx, py + tvy, tvx, tvy))

    return new_prey, new_predators
```

```typescript
type Agent = [number, number, number, number]; // x, y, vx, vy

function limit(vx: number, vy: number, maxVal: number): [number, number] {
  const mag = Math.hypot(vx, vy);
  if (mag > maxVal && mag > 0) {
    return [(vx / mag) * maxVal, (vy / mag) * maxVal];
  }
  return [vx, vy];
}

function predatorPreyStep(
  prey: Agent[],
  predators: Agent[],
  perception = 50.0,
  sepDist = 25.0,
  dangerRadius = 80.0,
  predatorSpeed = 3.0,
  maxSpeed = 4.0,
  maxForce = 0.15,
  wSep = 1.5,
  wAli = 1.0,
  wCoh = 1.0,
  wFlee = 3.0,
): { prey: Agent[]; predators: Agent[] } {
  const n = prey.length;
  const newPrey: Agent[] = [];

  for (let i = 0; i < n; i++) {
    const [xi, yi, vxi, vyi] = prey[i];
    let sepX = 0,
      sepY = 0,
      aliX = 0,
      aliY = 0,
      cohX = 0,
      cohY = 0,
      fleeX = 0,
      fleeY = 0;
    let sepCount = 0,
      neighborCount = 0;

    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const [xj, yj, vxj, vyj] = prey[j];
      const dx = xi - xj,
        dy = yi - yj;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < perception) {
        neighborCount++;
        aliX += vxj;
        aliY += vyj;
        cohX += xj;
        cohY += yj;
        if (d < sepDist) {
          sepX += dx / d;
          sepY += dy / d;
          sepCount++;
        }
      }
    }

    for (const [px, py] of predators) {
      const dx = xi - px,
        dy = yi - py;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < dangerRadius) {
        const strength = (dangerRadius - d) / dangerRadius;
        fleeX += (dx / d) * strength;
        fleeY += (dy / d) * strength;
      }
    }

    let ax = 0,
      ay = 0;
    if (sepCount > 0) {
      ax += (sepX / sepCount) * wSep;
      ay += (sepY / sepCount) * wSep;
    }
    if (neighborCount > 0) {
      const [aliXn, aliYn] = limit(
        aliX / neighborCount,
        aliY / neighborCount,
        maxForce,
      );
      ax += aliXn * wAli;
      ay += aliYn * wAli;
      const [cx, cy] = limit(
        cohX / neighborCount - xi,
        cohY / neighborCount - yi,
        maxForce,
      );
      ax += cx * wCoh;
      ay += cy * wCoh;
    }
    ax += fleeX * wFlee;
    ay += fleeY * wFlee;

    const [nvx, nvy] = limit(vxi + ax, vyi + ay, maxSpeed);
    newPrey.push([xi + nvx, yi + nvy, nvx, nvy]);
  }

  const newPredators: Agent[] = predators.map(([px, py, pvx, pvy]) => {
    let nearest = prey[0];
    let nearestDist = Infinity;
    for (const p of prey) {
      const d = Math.hypot(p[0] - px, p[1] - py);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = p;
      }
    }
    const dx = nearest[0] - px,
      dy = nearest[1] - py;
    const d = Math.hypot(dx, dy);
    const [tvx, tvy] =
      d > 0 ? [(dx / d) * predatorSpeed, (dy / d) * predatorSpeed] : [pvx, pvy];
    return [px + tvx, py + tvy, tvx, tvy];
  });

  return { prey: newPrey, predators: newPredators };
}
```

```cpp
#include <cmath>
#include <utility>
#include <vector>

struct Agent {
    double x, y, vx, vy;
};

std::pair<double, double> limit(double vx, double vy, double max_val) {
    double mag = std::hypot(vx, vy);
    if (mag > max_val && mag > 0) {
        return {vx / mag * max_val, vy / mag * max_val};
    }
    return {vx, vy};
}

std::pair<std::vector<Agent>, std::vector<Agent>> predator_prey_step(
    const std::vector<Agent>& prey,
    const std::vector<Agent>& predators,
    double perception = 50.0, double sep_dist = 25.0,
    double danger_radius = 80.0, double predator_speed = 3.0,
    double max_speed = 4.0, double max_force = 0.15,
    double w_sep = 1.5, double w_ali = 1.0, double w_coh = 1.0, double w_flee = 3.0) {
    int n = static_cast<int>(prey.size());
    std::vector<Agent> new_prey;

    for (int i = 0; i < n; i++) {
        double xi = prey[i].x, yi = prey[i].y, vxi = prey[i].vx, vyi = prey[i].vy;
        double sep_x = 0, sep_y = 0, ali_x = 0, ali_y = 0;
        double coh_x = 0, coh_y = 0, flee_x = 0, flee_y = 0;
        int sep_count = 0, neighbor_count = 0;

        for (int j = 0; j < n; j++) {
            if (i == j) continue;
            double dx = xi - prey[j].x, dy = yi - prey[j].y;
            double d = std::hypot(dx, dy);
            if (0 < d && d < perception) {
                neighbor_count++;
                ali_x += prey[j].vx;
                ali_y += prey[j].vy;
                coh_x += prey[j].x;
                coh_y += prey[j].y;
                if (d < sep_dist) {
                    sep_x += dx / d;
                    sep_y += dy / d;
                    sep_count++;
                }
            }
        }

        // 捕食者回避: 警戒半径内の捕食者から離れる方向に、距離が近いほど強い力
        for (const auto& p : predators) {
            double dx = xi - p.x, dy = yi - p.y;
            double d = std::hypot(dx, dy);
            if (0 < d && d < danger_radius) {
                double strength = (danger_radius - d) / danger_radius;
                flee_x += (dx / d) * strength;
                flee_y += (dy / d) * strength;
            }
        }

        double ax = 0, ay = 0;
        if (sep_count > 0) {
            ax += sep_x / sep_count * w_sep;
            ay += sep_y / sep_count * w_sep;
        }
        if (neighbor_count > 0) {
            auto ali = limit(ali_x / neighbor_count, ali_y / neighbor_count, max_force);
            ax += ali.first * w_ali;
            ay += ali.second * w_ali;
            auto coh = limit(coh_x / neighbor_count - xi, coh_y / neighbor_count - yi, max_force);
            ax += coh.first * w_coh;
            ay += coh.second * w_coh;
        }
        ax += flee_x * w_flee;
        ay += flee_y * w_flee;

        auto nv = limit(vxi + ax, vyi + ay, max_speed);
        new_prey.push_back({xi + nv.first, yi + nv.second, nv.first, nv.second});
    }

    // 捕食者: 最も近い被食者へ向かって単純に追跡する
    std::vector<Agent> new_predators;
    for (const auto& p : predators) {
        const Agent* nearest = &prey[0];
        double nearest_dist = std::hypot(prey[0].x - p.x, prey[0].y - p.y);
        for (const auto& q : prey) {
            double d = std::hypot(q.x - p.x, q.y - p.y);
            if (d < nearest_dist) {
                nearest_dist = d;
                nearest = &q;
            }
        }
        double dx = nearest->x - p.x, dy = nearest->y - p.y;
        double d = std::hypot(dx, dy);
        double tvx = d > 0 ? dx / d * predator_speed : p.vx;
        double tvy = d > 0 ? dy / d * predator_speed : p.vy;
        new_predators.push_back({p.x + tvx, p.y + tvy, tvx, tvy});
    }

    return {new_prey, new_predators};
}
```

```rust
#[derive(Clone, Copy)]
struct Agent {
    x: f64, y: f64, vx: f64, vy: f64,
}

fn limit(vx: f64, vy: f64, max_val: f64) -> (f64, f64) {
    let mag = vx.hypot(vy);
    if mag > max_val && mag > 0.0 {
        (vx / mag * max_val, vy / mag * max_val)
    } else {
        (vx, vy)
    }
}

#[allow(clippy::too_many_arguments)]
fn predator_prey_step(
    prey: &[Agent], predators: &[Agent],
    perception: f64, sep_dist: f64, danger_radius: f64, predator_speed: f64,
    max_speed: f64, max_force: f64, w_sep: f64, w_ali: f64, w_coh: f64, w_flee: f64,
) -> (Vec<Agent>, Vec<Agent>) {
    let n = prey.len();
    let mut new_prey = Vec::new();

    for i in 0..n {
        let (xi, yi, vxi, vyi) = (prey[i].x, prey[i].y, prey[i].vx, prey[i].vy);
        let (mut sep_x, mut sep_y, mut ali_x, mut ali_y) = (0.0, 0.0, 0.0, 0.0);
        let (mut coh_x, mut coh_y, mut flee_x, mut flee_y) = (0.0, 0.0, 0.0, 0.0);
        let (mut sep_count, mut neighbor_count) = (0, 0);

        for j in 0..n {
            if i == j {
                continue;
            }
            let dx = xi - prey[j].x;
            let dy = yi - prey[j].y;
            let d = dx.hypot(dy);
            if d > 0.0 && d < perception {
                neighbor_count += 1;
                ali_x += prey[j].vx;
                ali_y += prey[j].vy;
                coh_x += prey[j].x;
                coh_y += prey[j].y;
                if d < sep_dist {
                    sep_x += dx / d;
                    sep_y += dy / d;
                    sep_count += 1;
                }
            }
        }

        // 捕食者回避: 警戒半径内の捕食者から離れる方向に、距離が近いほど強い力
        for p in predators {
            let dx = xi - p.x;
            let dy = yi - p.y;
            let d = dx.hypot(dy);
            if d > 0.0 && d < danger_radius {
                let strength = (danger_radius - d) / danger_radius;
                flee_x += (dx / d) * strength;
                flee_y += (dy / d) * strength;
            }
        }

        let (mut ax, mut ay) = (0.0, 0.0);
        if sep_count > 0 {
            ax += sep_x / sep_count as f64 * w_sep;
            ay += sep_y / sep_count as f64 * w_sep;
        }
        if neighbor_count > 0 {
            let nc = neighbor_count as f64;
            let ali = limit(ali_x / nc, ali_y / nc, max_force);
            ax += ali.0 * w_ali;
            ay += ali.1 * w_ali;
            let coh = limit(coh_x / nc - xi, coh_y / nc - yi, max_force);
            ax += coh.0 * w_coh;
            ay += coh.1 * w_coh;
        }
        ax += flee_x * w_flee;
        ay += flee_y * w_flee;

        let (nvx, nvy) = limit(vxi + ax, vyi + ay, max_speed);
        new_prey.push(Agent { x: xi + nvx, y: yi + nvy, vx: nvx, vy: nvy });
    }

    // 捕食者: 最も近い被食者へ向かって単純に追跡する
    let mut new_predators = Vec::new();
    for p in predators {
        let mut nearest = &prey[0];
        let mut nearest_dist = (prey[0].x - p.x).hypot(prey[0].y - p.y);
        for q in prey {
            let d = (q.x - p.x).hypot(q.y - p.y);
            if d < nearest_dist {
                nearest_dist = d;
                nearest = q;
            }
        }
        let dx = nearest.x - p.x;
        let dy = nearest.y - p.y;
        let d = dx.hypot(dy);
        let (tvx, tvy) = if d > 0.0 {
            (dx / d * predator_speed, dy / d * predator_speed)
        } else {
            (p.vx, p.vy)
        };
        new_predators.push(Agent { x: p.x + tvx, y: p.y + tvy, vx: tvx, vy: tvy });
    }

    (new_prey, new_predators)
}
```

```csharp
using System;
using System.Collections.Generic;

static class PredatorPreyFlocking
{
    public struct Agent
    {
        public double X, Y, Vx, Vy;
        public Agent(double x, double y, double vx, double vy) { X = x; Y = y; Vx = vx; Vy = vy; }
    }

    public static (double, double) Limit(double vx, double vy, double maxVal)
    {
        double mag = Math.Sqrt(vx * vx + vy * vy);
        if (mag > maxVal && mag > 0)
            return (vx / mag * maxVal, vy / mag * maxVal);
        return (vx, vy);
    }

    public static (List<Agent>, List<Agent>) PredatorPreyStep(
        List<Agent> prey, List<Agent> predators,
        double perception = 50.0, double sepDist = 25.0,
        double dangerRadius = 80.0, double predatorSpeed = 3.0,
        double maxSpeed = 4.0, double maxForce = 0.15,
        double wSep = 1.5, double wAli = 1.0, double wCoh = 1.0, double wFlee = 3.0)
    {
        int n = prey.Count;
        var newPrey = new List<Agent>();

        for (int i = 0; i < n; i++)
        {
            double xi = prey[i].X, yi = prey[i].Y, vxi = prey[i].Vx, vyi = prey[i].Vy;
            double sepX = 0, sepY = 0, aliX = 0, aliY = 0;
            double cohX = 0, cohY = 0, fleeX = 0, fleeY = 0;
            int sepCount = 0, neighborCount = 0;

            for (int j = 0; j < n; j++)
            {
                if (i == j) continue;
                double dx = xi - prey[j].X, dy = yi - prey[j].Y;
                double d = Math.Sqrt(dx * dx + dy * dy);
                if (0 < d && d < perception)
                {
                    neighborCount++;
                    aliX += prey[j].Vx;
                    aliY += prey[j].Vy;
                    cohX += prey[j].X;
                    cohY += prey[j].Y;
                    if (d < sepDist)
                    {
                        sepX += dx / d;
                        sepY += dy / d;
                        sepCount++;
                    }
                }
            }

            // 捕食者回避: 警戒半径内の捕食者から離れる方向に、距離が近いほど強い力
            foreach (var p in predators)
            {
                double dx = xi - p.X, dy = yi - p.Y;
                double d = Math.Sqrt(dx * dx + dy * dy);
                if (0 < d && d < dangerRadius)
                {
                    double strength = (dangerRadius - d) / dangerRadius;
                    fleeX += dx / d * strength;
                    fleeY += dy / d * strength;
                }
            }

            double ax = 0, ay = 0;
            if (sepCount > 0)
            {
                ax += sepX / sepCount * wSep;
                ay += sepY / sepCount * wSep;
            }
            if (neighborCount > 0)
            {
                var ali = Limit(aliX / neighborCount, aliY / neighborCount, maxForce);
                ax += ali.Item1 * wAli;
                ay += ali.Item2 * wAli;
                var coh = Limit(cohX / neighborCount - xi, cohY / neighborCount - yi, maxForce);
                ax += coh.Item1 * wCoh;
                ay += coh.Item2 * wCoh;
            }
            ax += fleeX * wFlee;
            ay += fleeY * wFlee;

            var nv = Limit(vxi + ax, vyi + ay, maxSpeed);
            newPrey.Add(new Agent(xi + nv.Item1, yi + nv.Item2, nv.Item1, nv.Item2));
        }

        // 捕食者: 最も近い被食者へ向かって単純に追跡する
        var newPredators = new List<Agent>();
        foreach (var p in predators)
        {
            var nearest = prey[0];
            double nearestDist = Math.Sqrt(
                (prey[0].X - p.X) * (prey[0].X - p.X) + (prey[0].Y - p.Y) * (prey[0].Y - p.Y));
            foreach (var q in prey)
            {
                double d = Math.Sqrt((q.X - p.X) * (q.X - p.X) + (q.Y - p.Y) * (q.Y - p.Y));
                if (d < nearestDist)
                {
                    nearestDist = d;
                    nearest = q;
                }
            }
            double dx = nearest.X - p.X, dy = nearest.Y - p.Y;
            double dist = Math.Sqrt(dx * dx + dy * dy);
            double tvx = dist > 0 ? dx / dist * predatorSpeed : p.Vx;
            double tvy = dist > 0 ? dy / dist * predatorSpeed : p.Vy;
            newPredators.Add(new Agent(p.X + tvx, p.Y + tvy, tvx, tvy));
        }

        return (newPrey, newPredators);
    }
}
```

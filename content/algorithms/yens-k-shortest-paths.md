---
name: イェンの k 最短路
category: グラフ
subcategory: 最短路
complexity: O(kV(E + V log V))
summary: 最短路を 1 本見つけたら、途中で別れる道を順に試して、2 番目・3 番目の道を求める。
---

## 概要

カーナビの「ほかの道」。2 番目に短い道は、最短路のどこかの点で別れるはず。別れる点ごとに「すでに出した道と同じ先へは行けない」ようにして最短路を求め、候補の中の最短を選ぶ。1971 年に Jin Y. Yen が発表した。

## 仕組み

1. ふつうに最短路を 1 本求める
2. その道の各点を「別れる点」とし、そこまでの道を固定する
3. 固定した部分の点と、すでに使った次の辺を禁止して、残りの最短路を求める
4. 候補の中で最も短いものを、次の道にする

## 特性・トレードオフ

- **計算量**: 1 本ごとに、最短路を最大 V 回求める
- **輪**: 同じ点を 2 回通らない道だけを出す
- **実際**: 似た道ばかり並ぶので、重なりを減らす工夫と組み合わせる

## 実装例

`kShortest(6,[[0,1,3],[0,2,2],[1,3,4],[2,1,1],[2,3,2],[2,4,3],[3,4,2],[3,5,1],[4,5,2]],3)` の結果は `[[0,2,3,5],[0,2,4,5],[0,1,3,5]]`(図と同じ入力)。

```python
def shortest(n: int, edges: list[list[int]], start: int, banned_node: list[int], banned_next: list[int]) -> list[int]:
    dist = [10**9] * n
    from_ = [-1] * n
    dist[start] = 0
    for round in range(n):
        for a, b, w in edges:
            if b in banned_node or a == start and b in banned_next:
                continue
            if dist[a] < 10**9 and dist[a] + w < dist[b]:
                dist[b] = dist[a] + w
                from_[b] = a
    path: list[int] = []
    if dist[n - 1] == 10**9:
        return path
    v = n - 1
    while v >= 0:
        path.append(v)
        v = from_[v]
    path.reverse()
    return path


def length(edges: list[list[int]], path: list[int]) -> int:
    total = 0
    for i in range(len(path) - 1):
        for a, b, w in edges:
            if a == path[i] and b == path[i + 1]:
                total += w
    return total


def same_head(p: list[int], q: list[int], count: int) -> bool:
    for i in range(count):
        if p[i] != q[i]:
            return False
    return True


def k_shortest(n: int, edges: list[list[int]], k: int) -> list[list[int]]:
    found: list[list[int]] = []
    waiting: list[list[int]] = []
    none: list[int] = []
    found.append(shortest(n, edges, 0, none, none))
    while len(found) < k:
        last = found[len(found) - 1]
        for i in range(len(last) - 1):
            head = last[0:i + 1]
            ban: list[int] = []
            for p in found:
                if len(p) > i + 1 and same_head(p, last, i + 1):
                    ban.append(p[i + 1])
            rest = shortest(n, edges, last[i], head, ban)
            if len(rest) == 0:
                continue
            for q in range(1, len(rest)):
                head.append(rest[q])
            known = False
            for p in waiting:
                if len(p) == len(head) and same_head(p, head, len(p)):
                    known = True
            if not known:
                waiting.append(head)
        best = 0
        for i in range(1, len(waiting)):
            if length(edges, waiting[i]) < length(edges, waiting[best]):
                best = i
        pick = waiting[best][:]
        waiting[best] = waiting[len(waiting) - 1][:]
        waiting.pop()
        found.append(pick)
    return found
```

```typescript
function shortest(n: number, edges: number[][], start: number, bannedNode: number[], bannedNext: number[]): number[] {
  const dist = Array<number>(n).fill(1e9);
  const from = Array<number>(n).fill(-1);
  dist[start] = 0;
  for (let round = 0; round < n; round++) {
    for (const [a, b, w] of edges) {
      if (bannedNode.includes(b) || a === start && bannedNext.includes(b)) {
        continue;
      }
      if (dist[a] < 1e9 && dist[a] + w < dist[b]) {
        dist[b] = dist[a] + w;
        from[b] = a;
      }
    }
  }
  const path: number[] = [];
  if (dist[n - 1] === 1e9) {
    return path;
  }
  let v = n - 1;
  while (v >= 0) {
    path.push(v);
    v = from[v];
  }
  path.reverse();
  return path;
}

function length(edges: number[][], path: number[]): number {
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    for (const [a, b, w] of edges) {
      if (a === path[i] && b === path[i + 1]) {
        total += w;
      }
    }
  }
  return total;
}

function sameHead(p: number[], q: number[], count: number): boolean {
  for (let i = 0; i < count; i++) {
    if (p[i] !== q[i]) {
      return false;
    }
  }
  return true;
}

function kShortest(n: number, edges: number[][], k: number): number[][] {
  const found: number[][] = [];
  const waiting: number[][] = [];
  const none: number[] = [];
  found.push(shortest(n, edges, 0, none, none));
  while (found.length < k) {
    const last = found[found.length - 1];
    for (let i = 0; i < last.length - 1; i++) {
      const head = last.slice(0, i + 1);
      const ban: number[] = [];
      for (const p of found) {
        if (p.length > i + 1 && sameHead(p, last, i + 1)) {
          ban.push(p[i + 1]);
        }
      }
      const rest = shortest(n, edges, last[i], head, ban);
      if (rest.length === 0) {
        continue;
      }
      for (let q = 1; q < rest.length; q++) {
        head.push(rest[q]);
      }
      let known = false;
      for (const p of waiting) {
        if (p.length === head.length && sameHead(p, head, p.length)) {
          known = true;
        }
      }
      if (!known) {
        waiting.push(head);
      }
    }
    let best = 0;
    for (let i = 1; i < waiting.length; i++) {
      if (length(edges, waiting[i]) < length(edges, waiting[best])) {
        best = i;
      }
    }
    const pick = [...waiting[best]];
    waiting[best] = [...waiting[waiting.length - 1]];
    waiting.pop()!;
    found.push(pick);
  }
  return found;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> shortest(int n, const std::vector<std::vector<int>>& edges, int start, const std::vector<int>& bannedNode, const std::vector<int>& bannedNext) {
    std::vector<int> dist(n, 1000000000);
    std::vector<int> from(n, -1);
    dist[start] = 0;
    for (int round = 0; round < n; round++) {
        for (const auto& item : edges) {
            int a = item[0], b = item[1], w = item[2];
            if (std::find(bannedNode.begin(), bannedNode.end(), b) != bannedNode.end() || a == start && std::find(bannedNext.begin(), bannedNext.end(), b) != bannedNext.end()) {
                continue;
            }
            if (dist[a] < 1000000000 && dist[a] + w < dist[b]) {
                dist[b] = dist[a] + w;
                from[b] = a;
            }
        }
    }
    std::vector<int> path;
    if (dist[n - 1] == 1000000000) {
        return path;
    }
    int v = n - 1;
    while (v >= 0) {
        path.push_back(v);
        v = from[v];
    }
    std::reverse(path.begin(), path.end());
    return path;
}

int length(const std::vector<std::vector<int>>& edges, const std::vector<int>& path) {
    int total = 0;
    for (int i = 0; i < (int)path.size() - 1; i++) {
        for (const auto& item2 : edges) {
            int a = item2[0], b = item2[1], w = item2[2];
            if (a == path[i] && b == path[i + 1]) {
                total += w;
            }
        }
    }
    return total;
}

bool sameHead(const std::vector<int>& p, const std::vector<int>& q, int count) {
    for (int i = 0; i < count; i++) {
        if (p[i] != q[i]) {
            return false;
        }
    }
    return true;
}

std::vector<std::vector<int>> kShortest(int n, const std::vector<std::vector<int>>& edges, int k) {
    std::vector<std::vector<int>> found;
    std::vector<std::vector<int>> waiting;
    std::vector<int> none;
    found.push_back(shortest(n, edges, 0, none, none));
    while ((int)found.size() < k) {
        std::vector<int> last = found[(int)found.size() - 1];
        for (int i = 0; i < (int)last.size() - 1; i++) {
            std::vector<int> head = std::vector<int>(last.begin() + 0, last.begin() + (i + 1));
            std::vector<int> ban;
            for (const std::vector<int>& p : found) {
                if ((int)p.size() > i + 1 && sameHead(p, last, i + 1)) {
                    ban.push_back(p[i + 1]);
                }
            }
            std::vector<int> rest = shortest(n, edges, last[i], head, ban);
            if ((int)rest.size() == 0) {
                continue;
            }
            for (int q = 1; q < (int)rest.size(); q++) {
                head.push_back(rest[q]);
            }
            bool known = false;
            for (const std::vector<int>& p : waiting) {
                if ((int)p.size() == (int)head.size() && sameHead(p, head, (int)p.size())) {
                    known = true;
                }
            }
            if (!known) {
                waiting.push_back(head);
            }
        }
        int best = 0;
        for (int i = 1; i < (int)waiting.size(); i++) {
            if (length(edges, waiting[i]) < length(edges, waiting[best])) {
                best = i;
            }
        }
        std::vector<int> pick = waiting[best];
        waiting[best] = waiting[(int)waiting.size() - 1];
        waiting.pop_back();
        found.push_back(pick);
    }
    return found;
}
```

```rust
fn shortest(n: i32, edges: &[Vec<i32>], start: i32, banned_node: &[i32], banned_next: &[i32]) -> Vec<i32> {
    let mut dist = vec![1_000_000_000; n as usize];
    let mut from = vec![-1; n as usize];
    dist[start as usize] = 0;
    for round in 0..n {
        for item in edges {
            let (a, b, w) = (item[0], item[1], item[2]);
            if banned_node.contains(&b) || a == start && banned_next.contains(&b) {
                continue;
            }
            if dist[a as usize] < 1_000_000_000 && dist[a as usize] + w < dist[b as usize] {
                dist[b as usize] = dist[a as usize] + w;
                from[b as usize] = a;
            }
        }
    }
    let mut path: Vec<i32> = vec![];
    if dist[(n - 1) as usize] == 1_000_000_000 {
        return path;
    }
    let mut v = n - 1;
    while v >= 0 {
        path.push(v);
        v = from[v as usize];
    }
    path.reverse();
    path
}

fn length(edges: &[Vec<i32>], path: &[i32]) -> i32 {
    let mut total: i32 = 0;
    for i in 0..path.len() as i32 - 1 {
        for item in edges {
            let (a, b, w) = (item[0], item[1], item[2]);
            if a == path[i as usize] && b == path[(i + 1) as usize] {
                total += w;
            }
        }
    }
    total
}

fn same_head(p: &[i32], q: &[i32], count: i32) -> bool {
    for i in 0..count {
        if p[i as usize] != q[i as usize] {
            return false;
        }
    }
    true
}

fn k_shortest(n: i32, edges: &[Vec<i32>], k: i32) -> Vec<Vec<i32>> {
    let mut found: Vec<Vec<i32>> = vec![];
    let mut waiting: Vec<Vec<i32>> = vec![];
    let none: Vec<i32> = vec![];
    found.push(shortest(n, edges, 0, &none, &none));
    while (found.len() as i32) < k {
        let last = found[(found.len() as i32 - 1) as usize].clone();
        for i in 0..last.len() as i32 - 1 {
            let mut head = last[0..(i + 1) as usize].to_vec();
            let mut ban: Vec<i32> = vec![];
            for p in &found {
                if p.len() as i32 > i + 1 && same_head(p, &last, i + 1) {
                    ban.push(p[(i + 1) as usize]);
                }
            }
            let rest = shortest(n, edges, last[i as usize], &head, &ban);
            if rest.len() as i32 == 0 {
                continue;
            }
            for q in 1..rest.len() as i32 {
                head.push(rest[q as usize]);
            }
            let mut known = false;
            for p in &waiting {
                if p.len() as i32 == head.len() as i32 && same_head(p, &head, p.len() as i32) {
                    known = true;
                }
            }
            if !known {
                waiting.push(head.clone());
            }
        }
        let mut best: i32 = 0;
        for i in 1..waiting.len() as i32 {
            if length(edges, &waiting[i as usize]) < length(edges, &waiting[best as usize]) {
                best = i;
            }
        }
        let pick = waiting[best as usize].clone();
        waiting[best as usize] = waiting[(waiting.len() as i32 - 1) as usize].clone();
        waiting.pop().unwrap();
        found.push(pick.clone());
    }
    found
}
```

```csharp
static List<int> Shortest(int n, List<List<int>> edges, int start, List<int> bannedNode, List<int> bannedNext)
{
    List<int> dist = Enumerable.Repeat(1_000_000_000, n).ToList();
    List<int> from = Enumerable.Repeat(-1, n).ToList();
    dist[start] = 0;
    for (int round = 0; round < n; round++)
    {
        foreach (var item in edges)
        {
            int a = item[0], b = item[1], w = item[2];
            if (bannedNode.Contains(b) || a == start && bannedNext.Contains(b))
            {
                continue;
            }
            if (dist[a] < 1_000_000_000 && dist[a] + w < dist[b])
            {
                dist[b] = dist[a] + w;
                from[b] = a;
            }
        }
    }
    var path = new List<int>();
    if (dist[n - 1] == 1_000_000_000)
    {
        return path;
    }
    int v = n - 1;
    while (v >= 0)
    {
        path.Add(v);
        v = from[v];
    }
    path.Reverse();
    return path;
}

static int Length(List<List<int>> edges, List<int> path)
{
    int total = 0;
    for (int i = 0; i < path.Count - 1; i++)
    {
        foreach (var item2 in edges)
        {
            int a = item2[0], b = item2[1], w = item2[2];
            if (a == path[i] && b == path[i + 1])
            {
                total += w;
            }
        }
    }
    return total;
}

static bool SameHead(List<int> p, List<int> q, int count)
{
    for (int i = 0; i < count; i++)
    {
        if (p[i] != q[i])
        {
            return false;
        }
    }
    return true;
}

static List<List<int>> KShortest(int n, List<List<int>> edges, int k)
{
    var found = new List<List<int>>();
    var waiting = new List<List<int>>();
    var none = new List<int>();
    found.Add(Shortest(n, edges, 0, none, none));
    while (found.Count < k)
    {
        List<int> last = found[found.Count - 1];
        for (int i = 0; i < last.Count - 1; i++)
        {
            List<int> head = last.GetRange(0, i + 1 - 0);
            var ban = new List<int>();
            foreach (List<int> p in found)
            {
                if (p.Count > i + 1 && SameHead(p, last, i + 1))
                {
                    ban.Add(p[i + 1]);
                }
            }
            List<int> rest = Shortest(n, edges, last[i], head, ban);
            if (rest.Count == 0)
            {
                continue;
            }
            for (int q = 1; q < rest.Count; q++)
            {
                head.Add(rest[q]);
            }
            bool known = false;
            foreach (List<int> p in waiting)
            {
                if (p.Count == head.Count && SameHead(p, head, p.Count))
                {
                    known = true;
                }
            }
            if (!known)
            {
                waiting.Add(head);
            }
        }
        int best = 0;
        for (int i = 1; i < waiting.Count; i++)
        {
            if (Length(edges, waiting[i]) < Length(edges, waiting[best]))
            {
                best = i;
            }
        }
        var pick = new List<int>(waiting[best]);
        waiting[best] = new List<int>(waiting[waiting.Count - 1]);
        waiting.RemoveAt(waiting.Count - 1);
        found.Add(pick);
    }
    return found;
}
```

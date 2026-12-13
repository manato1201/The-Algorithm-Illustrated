---
name: CQRS(コマンドクエリ責務分離)
category: デザインパターン
subcategory: 構造
complexity: 投影はイベント数に比例、クエリは読み取りモデルの設計次第
summary: 書き込みモデルと読み取りモデルを分け、それぞれを用途に合わせて最適化する。
---
## 概要

更新の整合性を守るモデルと、画面表示に便利なモデルは形が違うことが多い。1つのモデルで両方を担うと、書き込みの制約と読み取りの都合が絡み合い、どちらも中途半端になる。CQRS はコマンド(書き込み)とクエリ(読み取り)の責務を分ける考え方で、読み取り専用モデルを別に持ち、書き込み側の変更をイベント等で投影する構成がよく使われる(別DBや結果整合性は必須ではなく、同一DB・同期更新の構成もある)。生まれた背景は、読み書きで要求が大きく異なるシステムで、それぞれを独立に最適化・拡張したいという要求である。

## 仕組み

1. コマンド側が業務ルールを検証して書き込みモデルを更新し、変更イベントを出す
2. 投影(プロジェクション)がイベントを読み取りモデルへ反映する
3. クエリ側は読み取りモデルだけを見て、表示に適した形で返す
4. 非同期に投影する構成では、投影が追いつくまでは読み取りが古いことがある(結果整合性。同期更新の構成ではこの遅れは生じない)

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。注文コマンド3件と投影の遅れを再生し、読み取り合計が書き込み合計400に追いつく遷移を示す。

## 特性・トレードオフ

- **独立した最適化**: 読み取り側を用途別の形にでき、読み書きを別々に拡張できる
- **結果整合性の代償**: 非同期投影の構成では書き込み直後の読みが古い場合があり、利用側の期待調整が要る
- **部品の増加**: モデルが2つと投影が増え、単純なCRUDでは割に合わない

## 使うときの注意

「自分の書き込みをすぐ読む」画面では、投影完了を待つ・書き込み側から読む等の対策が要る。遅れを許せる読み取りから適用するのが無難である。

## 実装例

コマンド・投影・クエリを分けた例。結果は "100->400"(投影前の読み取り合計→最終合計)になる。

```python
class Cqrs:
    def __init__(self):
        self.write = {}
        self.read = {}
        self.pending = []  # 未投影イベント

    def command(self, key, amount):
        self.write[key] = amount
        self.pending.append((key, amount))

    def project(self):
        for key, amount in self.pending:
            self.read[key] = amount
        self.pending = []

    def query_total(self):
        return sum(self.read.values())

def demo():
    app = Cqrs()
    app.command("o1", 100)
    app.project()
    app.command("o2", 250)
    before = app.query_total()  # 投影前は古い値が見える
    app.project()
    app.command("o1", 150)
    app.project()
    return f"{before}->{app.query_total()}"
```

```typescript
class Cqrs {
  private write = new Map<string, number>();
  private read = new Map<string, number>();
  private pending: [string, number][] = []; // 未投影イベント
  command(key: string, amount: number): void {
    this.write.set(key, amount);
    this.pending.push([key, amount]);
  }
  project(): void {
    for (const [key, amount] of this.pending) this.read.set(key, amount);
    this.pending = [];
  }
  queryTotal(): number {
    return [...this.read.values()].reduce((s, v) => s + v, 0);
  }
}
function demo(): string {
  const app = new Cqrs();
  app.command("o1", 100);
  app.project();
  app.command("o2", 250);
  const before = app.queryTotal(); // 投影前は古い値が見える
  app.project();
  app.command("o1", 150);
  app.project();
  return `${before}->${app.queryTotal()}`;
}
```

```cpp
#include <map>
#include <string>
#include <utility>
#include <vector>

class Cqrs {
    std::map<std::string, int> write;
    std::map<std::string, int> read;
    std::vector<std::pair<std::string, int>> pending;  // 未投影
public:
    void command(const std::string& key, int amount) {
        write[key] = amount;
        pending.emplace_back(key, amount);
    }
    void project() {
        for (const auto& [key, amount] : pending) read[key] = amount;
        pending.clear();
    }
    int queryTotal() {
        int total = 0;
        for (const auto& [key, amount] : read) total += amount;
        return total;
    }
};

std::string demo() {
    Cqrs app;
    app.command("o1", 100);
    app.project();
    app.command("o2", 250);
    int before = app.queryTotal();  // 投影前は古い値
    app.project();
    app.command("o1", 150);
    app.project();
    return std::to_string(before) + "->" + std::to_string(app.queryTotal());
}
```

```rust
use std::collections::BTreeMap;

struct Cqrs {
    write: BTreeMap<&'static str, i32>,
    read: BTreeMap<&'static str, i32>,
    pending: Vec<(&'static str, i32)>, // 未投影イベント
}

impl Cqrs {
    fn command(&mut self, key: &'static str, amount: i32) {
        self.write.insert(key, amount);
        self.pending.push((key, amount));
    }
    fn project(&mut self) {
        for (key, amount) in self.pending.drain(..) {
            self.read.insert(key, amount);
        }
    }
    fn query_total(&self) -> i32 {
        self.read.values().sum()
    }
}

fn demo() -> String {
    let mut app = Cqrs {
        write: BTreeMap::new(), read: BTreeMap::new(), pending: Vec::new(),
    };
    app.command("o1", 100);
    app.project();
    app.command("o2", 250);
    let before = app.query_total(); // 投影前は古い値が見える
    app.project();
    app.command("o1", 150);
    app.project();
    format!("{}->{}", before, app.query_total())
}
```

```csharp
using System.Collections.Generic;
using System.Linq;

class Cqrs
{
    private readonly Dictionary<string, int> write = new();
    private readonly Dictionary<string, int> read = new();
    private readonly List<(string, int)> pending = new(); // 未投影イベント

    public void Command(string key, int amount)
    {
        write[key] = amount;
        pending.Add((key, amount));
    }
    public void Project()
    {
        foreach (var (key, amount) in pending) read[key] = amount;
        pending.Clear();
    }
    public int QueryTotal() => read.Values.Sum();
}

static class CqrsDemo
{
    public static string Demo()
    {
        var app = new Cqrs();
        app.Command("o1", 100);
        app.Project();
        app.Command("o2", 250);
        int before = app.QueryTotal(); // 投影前は古い値が見える
        app.Project();
        app.Command("o1", 150);
        app.Project();
        return $"{before}->{app.QueryTotal()}";
    }
}
```

---
name: Specification(仕様)パターン
category: デザインパターン
subcategory: 振る舞い
complexity: 評価は対象1件あたり仕様木の大きさに比例(短絡評価で途中で止まることもある)
summary: 条件をオブジェクトとして表し、AND・OR・NOTで合成して再利用できるようにする。
---
## 概要

「価格が上限以下で、在庫があり、カテゴリが本である」といった判定条件は、検索・検証・表示フィルタなど複数の場所で繰り返し現れる。条件を if 文の羅列として各所に書くと、条件が変わるたびに全箇所を直すことになる。Specification パターンは条件そのものをオブジェクト(仕様)として切り出し、AND・OR・NOT で合成できる部品にする。生まれた背景は、ドメインのルールをコードのあちこちに散らさず、名前を付けて一か所で管理したいという要求である。

## 仕組み

1. 個々の条件を「対象を受け取り真偽を返す」小さな仕様として定義する(例: カテゴリが本、価格が上限以下、在庫あり)
2. 仕様同士を AND・OR・NOT で合成し、複合条件も1つの仕様として扱えるようにする
3. 利用側は合成済み仕様に isSatisfiedBy(対象) を問い合わせるだけにする
4. 同じ仕様を、メモリ上の絞り込みにも、検証にも、クエリへの変換にも使い回す(実装例はAND合成だけを示す簡略版で、OR・NOTは同じ要領で足せる)

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。商品6件に対し3条件のAND仕様を評価し、一致がA・Fの2件になる遷移を示す。

## 特性・トレードオフ

- **再利用と命名**: 条件に名前が付き、組み合わせの変更が部品の足し算・引き算で済む
- **テストしやすさ**: 条件単体と合成結果を分けて検証できる
- **過剰設計のリスク**: 条件が1〜2個しかない場面では、素直な述語関数の方が読みやすい。仕様クラスを量産すると追跡コストが増える

## よくある誤解

仕様はクエリ言語そのものではない。DBへ押し込む場合は仕様をSQL等へ変換する層が別途必要で、変換できない条件をメモリ側で評価すると全件取得になることがある。

## 実装例

3つの条件を合成し、商品リストから一致するものを選ぶ例。結果は ["A", "F"] になる。

```python
# 条件を部品として合成する
items = [
    ("A", 1200, 5, "book"), ("B", 4500, 3, "book"),
    ("C", 800, 0, "book"), ("D", 2000, 2, "food"),
    ("E", 3000, 1, "tool"), ("F", 2500, 4, "book"),
]

def is_book(item): return item[3] == "book"
def cheap(item): return item[1] <= 3000
def in_stock(item): return item[2] > 0

def and_spec(*specs):
    return lambda item: all(s(item) for s in specs)

def demo():
    spec = and_spec(is_book, cheap, in_stock)
    return [item[0] for item in items if spec(item)]
```

```typescript
type Item = { id: string; price: number; stock: number; category: string };
const items: Item[] = [
  { id: "A", price: 1200, stock: 5, category: "book" },
  { id: "B", price: 4500, stock: 3, category: "book" },
  { id: "C", price: 800, stock: 0, category: "book" },
  { id: "D", price: 2000, stock: 2, category: "food" },
  { id: "E", price: 3000, stock: 1, category: "tool" },
  { id: "F", price: 2500, stock: 4, category: "book" },
];
type Spec = (item: Item) => boolean;
const isBook: Spec = (i) => i.category === "book";
const cheap: Spec = (i) => i.price <= 3000;
const inStock: Spec = (i) => i.stock > 0;
function andSpec(...specs: Spec[]): Spec {
  return (item) => specs.every((s) => s(item));
}
function demo(): string[] {
  const spec = andSpec(isBook, cheap, inStock);
  return items.filter(spec).map((i) => i.id);
}
```

```cpp
#include <functional>
#include <string>
#include <vector>

struct Item { std::string id; int price; int stock; std::string category; };
using Spec = std::function<bool(const Item&)>;

Spec andSpec(std::vector<Spec> specs) {
    return [specs](const Item& item) {
        for (const auto& s : specs) if (!s(item)) return false;
        return true;
    };
}

std::vector<std::string> demo() {
    std::vector<Item> items = {
        {"A", 1200, 5, "book"}, {"B", 4500, 3, "book"},
        {"C", 800, 0, "book"}, {"D", 2000, 2, "food"},
        {"E", 3000, 1, "tool"}, {"F", 2500, 4, "book"}};
    Spec spec = andSpec({
        [](const Item& i) { return i.category == "book"; },
        [](const Item& i) { return i.price <= 3000; },
        [](const Item& i) { return i.stock > 0; }});
    std::vector<std::string> result;
    for (const auto& item : items) if (spec(item)) result.push_back(item.id);
    return result;
}
```

```rust
struct Item { id: &'static str, price: i32, stock: i32, category: &'static str }

fn demo() -> Vec<&'static str> {
    let items = [
        Item { id: "A", price: 1200, stock: 5, category: "book" },
        Item { id: "B", price: 4500, stock: 3, category: "book" },
        Item { id: "C", price: 800, stock: 0, category: "book" },
        Item { id: "D", price: 2000, stock: 2, category: "food" },
        Item { id: "E", price: 3000, stock: 1, category: "tool" },
        Item { id: "F", price: 2500, stock: 4, category: "book" },
    ];
    // 条件を部品として並べ、全て満たすものだけ残す
    let specs: Vec<fn(&Item) -> bool> = vec![
        |i| i.category == "book",
        |i| i.price <= 3000,
        |i| i.stock > 0,
    ];
    items.iter()
        .filter(|item| specs.iter().all(|s| s(item)))
        .map(|item| item.id)
        .collect()
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

record Item(string Id, int Price, int Stock, string Category);

static class SpecificationDemo
{
    public static List<string> Demo()
    {
        var items = new List<Item>
        {
            new("A", 1200, 5, "book"), new("B", 4500, 3, "book"),
            new("C", 800, 0, "book"), new("D", 2000, 2, "food"),
            new("E", 3000, 1, "tool"), new("F", 2500, 4, "book"),
        };
        // 条件を部品として合成する
        var specs = new List<Func<Item, bool>>
        {
            i => i.Category == "book",
            i => i.Price <= 3000,
            i => i.Stock > 0,
        };
        return items.Where(i => specs.All(s => s(i))).Select(i => i.Id).ToList();
    }
}
```

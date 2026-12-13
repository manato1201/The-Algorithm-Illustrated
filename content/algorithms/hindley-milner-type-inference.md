---
name: Hindley-Milner型推論
category: コンパイラ・構文解析
subcategory: 構文解析
complexity: 実用上ほぼ線形(最悪は指数時間になる病的な入力が知られている)
summary: 型注釈のない関数型プログラムから、すべての式に最も一般的な(多相の)型を自動で割り出す。型変数の単一化(unification)と、let多相の一般化・具体化で成り立つ。
---

## 概要

静的型付けの利点(型の誤りを実行前に見つける)を得るには、すべての変数や関数に型を書く必要があるのか。ML、Haskell、OCaml、Rust などは、**書かなくてもコンパイラが推論する**。この仕組みの原型が、Hindley-Milner(HM)型推論である。

Roger Hindley が1969年に、組み合わせ論理の主要な型付けとして示したアルゴリズムを、Robin Milner が1978年に ML言語の型システムとして独立に再発見し、アルゴリズム W として実装した。さらに Damas と Milner(1982年)が、その完全性(推論される型が、可能な型のうち最も一般的であること)を証明した。この型システムの鍵は、`let` で束縛した関数だけを**多相**にする(`let` 多相)という制限にある。これにより、型推論が決定可能で、しかも主要な型が1つに定まる、という理想の性質が実現できた。

## 仕組み

式は、変数・整数リテラル・関数 `λx. e`・関数適用 `e₁ e₂`・`let x = e₁ in e₂` からなる。型は、型変数、基本型(`Int`)、関数型 `τ₁ → τ₂`。

1. **型変数の割り当て**: 関数 `λx. e` の引数 `x` には、新しい型変数 `α` を割り当てて、環境に入れる
2. **制約の生成と単一化**: 関数適用 `e₁ e₂` では、`e₁` の型 `τ₁` と `e₂` の型 `τ₂` を推論し、新しい型変数 `β` を用意して、`τ₁` と `τ₂ → β` を**単一化(unify)**する。単一化は、2つの型を等しくする型変数の置き換えを求める操作:
   - 型変数と型 → その型変数を型に置き換える。ただし、型変数がその型の中に現れる場合は、無限の型になるのでエラー(**occurs check**)
   - 関数型どうし → 引数と戻り値をそれぞれ単一化する
   - 基本型どうし → 同じなら成功、違えばエラー
3. **一般化(generalization)**: `let x = e₁ in e₂` では、まず `e₁` の型 `τ` を推論する。`τ` に含まれる型変数のうち、環境の中でまだ決まっていないものを `∀` で束縛して型スキーム `∀α. τ` にする(`x` を多相にする)
4. **具体化(instantiation)**: 変数 `x` を使うたびに、型スキームの `∀` で束縛された型変数を、新しい型変数に置き換えて使う。これにより、`let id = λx. x` の `id` を、`Int` にも関数にも使える
5. 式全体の型が得られる。置き換えをすべて適用した結果が、最も一般的な型(主要型)

## 特性・トレードオフ

- **注釈なしで最も一般的な型が得られる**: 型を書く負担が小さいのに、型安全性は保たれる。型エラーは、単一化の失敗として検出される
- **`let` 多相のみ**: `λ` で束縛した引数は多相にならない(`λf. (f 1, f true)` は型付けできない)。多相を引数にも許すと(System F)、型推論が決定不能になる。この制限が、推論可能性の代償である
- **エラーメッセージが難しい**: 単一化は、矛盾を見つけた場所ではなく、ずれて現れる場所で失敗しうるので、人間に分かりやすい位置の報告が難しい
- **拡張**: 型クラス(Haskell)、レコード・多相バリアント、ランク2以上の多相、GADT、所有権(Rust)などが、HMの上に拡張される。拡張するほど、推論が部分的になり、注釈が必要な場面が増える
- **計算量**: 実用的なプログラムではほぼ線形で動く。ただし、ネストした `let` が型の大きさを指数的に増やす病的な入力が知られている
- **使いどころ**: ML系言語・Haskell・Elm の型検査、DSLの型付け、プログラム解析の基礎、型システムの教科書の定番の題材

## 実装例

```python
import itertools

counter = itertools.count()


def fresh():
    return ("var", next(counter))


def fn(a, b):
    return ("fun", a, b)


INT = ("con", "Int")
subst = {}


def resolve(t):
    while t[0] == "var" and t[1] in subst:
        t = subst[t[1]]
    return t


def occurs(n, t):
    t = resolve(t)
    if t[0] == "var":
        return t[1] == n
    return t[0] == "fun" and (occurs(n, t[1]) or occurs(n, t[2]))


def unify(a, b):
    a, b = resolve(a), resolve(b)
    if a == b:
        return
    if a[0] == "var":
        if occurs(a[1], b):
            raise TypeError("無限の型になる(occurs check)")
        subst[a[1]] = b
    elif b[0] == "var":
        unify(b, a)
    elif a[0] == "fun" and b[0] == "fun":
        unify(a[1], b[1])
        unify(a[2], b[2])
    else:
        raise TypeError(f"型が合わない: {show(a)} と {show(b)}")


def free_vars(t):
    t = resolve(t)
    if t[0] == "var":
        return {t[1]}
    return free_vars(t[1]) | free_vars(t[2]) if t[0] == "fun" else set()


def instantiate(scheme):
    names, t = scheme
    mapping = {n: fresh() for n in names}

    def go(t):
        t = resolve(t)
        if t[0] == "var":
            return mapping.get(t[1], t)
        return fn(go(t[1]), go(t[2])) if t[0] == "fun" else t
    return go(t)


def generalize(env, t):
    in_env = set()
    for names, ty in env.values():
        in_env |= free_vars(ty) - set(names)   # 環境でまだ決まっていない型変数は一般化できない
    return (sorted(free_vars(t) - in_env), t)


def infer(env, e):
    kind = e[0]
    if kind == "lit":
        return INT
    if kind == "var":
        return instantiate(env[e[1]])
    if kind == "lam":
        tv = fresh()
        return fn(tv, infer({**env, e[1]: ([], tv)}, e[2]))
    if kind == "app":
        tf, ta, tr = infer(env, e[1]), infer(env, e[2]), fresh()
        unify(tf, fn(ta, tr))
        return tr
    if kind == "let":
        scheme = generalize(env, infer(env, e[2]))
        return infer({**env, e[1]: scheme}, e[3])


def show(t, names=None):
    names = {} if names is None else names
    t = resolve(t)
    if t[0] == "var":
        return names.setdefault(t[1], chr(ord("a") + len(names)))
    if t[0] == "con":
        return t[1]
    left = show(t[1], names)
    return (f"({left})" if resolve(t[1])[0] == "fun" else left) + " -> " + show(t[2], names)


def lam(x, body):
    return ("lam", x, body)


def app(f, x):
    return ("app", f, x)


def var(x):
    return ("var", x)


examples = {
    "λx. x": lam("x", var("x")),
    "λf. λx. f (f x)": lam("f", lam("x", app(var("f"), app(var("f"), var("x"))))),
    "let id = λx. x in id id": ("let", "id", lam("x", var("x")), app(var("id"), var("id"))),
    "let id = λx. x in (λy. id 1) (id (λz. z))": ("let", "id", lam("x", var("x")),
                                                 app(lam("y", app(var("id"), ("lit", 1))), app(var("id"), lam("z", var("z"))))),
    "λx. x x": lam("x", app(var("x"), var("x"))),
}
for name, expr in examples.items():
    try:
        print(f"{name}  :  {show(infer({}, expr))}")
    except TypeError as err:
        print(f"{name}  :  エラー({err})")
```

```typescript
type Type =
  | { k: "var"; id: number }
  | { k: "con"; name: string }
  | { k: "fun"; a: Type; b: Type };
type Scheme = { vars: number[]; type: Type };
type Expr =
  | { k: "lit" }
  | { k: "var"; name: string }
  | { k: "lam"; param: string; body: Expr }
  | { k: "app"; f: Expr; x: Expr }
  | { k: "let"; name: string; value: Expr; body: Expr };

let counter = 0;
const subst = new Map<number, Type>();
const fresh = (): Type => ({ k: "var", id: counter++ });
const fn = (a: Type, b: Type): Type => ({ k: "fun", a, b });
const INT: Type = { k: "con", name: "Int" };

function resolve(t: Type): Type {
  while (t.k === "var" && subst.has(t.id)) t = subst.get(t.id)!;
  return t;
}

function occurs(id: number, t: Type): boolean {
  t = resolve(t);
  if (t.k === "var") return t.id === id;
  return t.k === "fun" && (occurs(id, t.a) || occurs(id, t.b));
}

function show(t: Type, names = new Map<number, string>()): string {
  t = resolve(t);
  if (t.k === "var") {
    if (!names.has(t.id)) names.set(t.id, String.fromCharCode(97 + names.size));
    return names.get(t.id)!;
  }
  if (t.k === "con") return t.name;
  const left = show(t.a, names);
  return (
    (resolve(t.a).k === "fun" ? `(${left})` : left) + " -> " + show(t.b, names)
  );
}

function unify(a: Type, b: Type): void {
  a = resolve(a);
  b = resolve(b);
  if (a.k === "var" && b.k === "var" && a.id === b.id) return;
  if (a.k === "var") {
    if (occurs(a.id, b)) throw new TypeError("無限の型になる(occurs check)");
    subst.set(a.id, b);
  } else if (b.k === "var") unify(b, a);
  else if (a.k === "fun" && b.k === "fun") {
    unify(a.a, b.a);
    unify(a.b, b.b);
  } else if (a.k === "con" && b.k === "con" && a.name === b.name) return;
  else throw new TypeError(`型が合わない: ${show(a)} と ${show(b)}`);
}

function freeVars(t: Type, out = new Set<number>()): Set<number> {
  t = resolve(t);
  if (t.k === "var") out.add(t.id);
  else if (t.k === "fun") {
    freeVars(t.a, out);
    freeVars(t.b, out);
  }
  return out;
}

function instantiate(s: Scheme): Type {
  const mapping = new Map(s.vars.map((v) => [v, fresh()]));
  const go = (t: Type): Type => {
    t = resolve(t);
    if (t.k === "var") return mapping.get(t.id) ?? t;
    return t.k === "fun" ? fn(go(t.a), go(t.b)) : t;
  };
  return go(s.type);
}

function generalize(env: Map<string, Scheme>, t: Type): Scheme {
  const inEnv = new Set<number>();
  for (const s of env.values())
    for (const v of freeVars(s.type)) if (!s.vars.includes(v)) inEnv.add(v);
  return { vars: [...freeVars(t)].filter((v) => !inEnv.has(v)), type: t };
}

function infer(env: Map<string, Scheme>, e: Expr): Type {
  switch (e.k) {
    case "lit":
      return INT;
    case "var":
      return instantiate(env.get(e.name)!);
    case "lam": {
      const tv = fresh();
      return fn(
        tv,
        infer(new Map(env).set(e.param, { vars: [], type: tv }), e.body),
      );
    }
    case "app": {
      const tf = infer(env, e.f);
      const ta = infer(env, e.x);
      const tr = fresh();
      unify(tf, fn(ta, tr));
      return tr;
    }
    case "let": {
      const scheme = generalize(env, infer(env, e.value));
      return infer(new Map(env).set(e.name, scheme), e.body);
    }
  }
}

const lam = (param: string, body: Expr): Expr => ({ k: "lam", param, body });
const app = (f: Expr, x: Expr): Expr => ({ k: "app", f, x });
const v = (name: string): Expr => ({ k: "var", name });

const examples: [string, Expr][] = [
  ["λx. x", lam("x", v("x"))],
  ["λf. λx. f (f x)", lam("f", lam("x", app(v("f"), app(v("f"), v("x")))))],
  [
    "let id = λx. x in id id",
    {
      k: "let",
      name: "id",
      value: lam("x", v("x")),
      body: app(v("id"), v("id")),
    },
  ],
  ["λx. x x", lam("x", app(v("x"), v("x")))],
];
for (const [name, expr] of examples) {
  try {
    console.log(`${name}  :  ${show(infer(new Map(), expr))}`);
  } catch (err) {
    console.log(`${name}  :  エラー(${(err as Error).message})`);
  }
}
```

```cpp
#include <algorithm>
#include <map>
#include <memory>
#include <set>
#include <stdexcept>
#include <string>
#include <vector>
// 型: 型変数 / 型定数(Int) / 関数型。式: リテラル・変数・ラムダ・適用・let
struct Type {
    enum Kind { Var, Con, Fun } kind; int id = 0; std::string name;
    std::shared_ptr<Type> a, b;
    explicit Type(Kind k) : kind(k) {} };
using TypePtr = std::shared_ptr<Type>;
struct Expr {
    enum Kind { Lit, Var, Lam, App, Let } kind; std::string name;
    std::shared_ptr<Expr> x, y;  // Lam: x=本体, App: x=関数 y=引数, Let: x=値 y=本体
    explicit Expr(Kind k) : kind(k) {} };
using ExprPtr = std::shared_ptr<Expr>;
ExprPtr lit() { return std::make_shared<Expr>(Expr::Lit); }
ExprPtr var(const std::string& n) { auto e = std::make_shared<Expr>(Expr::Var); e->name = n; return e; }
ExprPtr lam(const std::string& x, ExprPtr body) {
    auto e = std::make_shared<Expr>(Expr::Lam); e->name = x; e->x = body; return e; }
ExprPtr app(ExprPtr f, ExprPtr arg) {
    auto e = std::make_shared<Expr>(Expr::App); e->x = f; e->y = arg; return e; }
ExprPtr letExpr(const std::string& n, ExprPtr v, ExprPtr b) {
    auto e = std::make_shared<Expr>(Expr::Let); e->name = n; e->x = v; e->y = b; return e; }
struct Scheme { std::vector<int> vars; TypePtr type; };  // varsは一般化された型変数
// Python版のグローバルな counter / subst をクラスにまとめたもの
struct Inferencer {
    int counter = 0; std::map<int, TypePtr> subst;
    TypePtr fresh() { auto t = std::make_shared<Type>(Type::Var); t->id = counter++; return t; }
    static TypePtr fn(TypePtr a, TypePtr b) { auto t = std::make_shared<Type>(Type::Fun); t->a = a; t->b = b; return t; }
    static TypePtr intType() { auto t = std::make_shared<Type>(Type::Con); t->name = "Int"; return t; }
    TypePtr resolve(TypePtr t) {
        while (t->kind == Type::Var && subst.count(t->id)) t = subst[t->id];
        return t; }
    bool occurs(int id, TypePtr t) {
        t = resolve(t);
        if (t->kind == Type::Var) return t->id == id;
        return t->kind == Type::Fun && (occurs(id, t->a) || occurs(id, t->b)); }
    void unify(TypePtr a, TypePtr b) {
        a = resolve(a); b = resolve(b);
        if (a->kind == Type::Var && b->kind == Type::Var && a->id == b->id) return;
        if (a->kind == Type::Var) {
            if (occurs(a->id, b)) throw std::runtime_error("無限の型になる(occurs check)");
            subst[a->id] = b;
        } else if (b->kind == Type::Var) unify(b, a);
        else if (a->kind == Type::Fun && b->kind == Type::Fun) {
            unify(a->a, b->a); unify(a->b, b->b);
        } else if (!(a->kind == Type::Con && b->kind == Type::Con && a->name == b->name))
            throw std::runtime_error("型が合わない: " + show(a) + " と " + show(b)); }
    std::set<int> freeVars(TypePtr t) {
        t = resolve(t);
        if (t->kind == Type::Var) return {t->id};
        if (t->kind != Type::Fun) return {};
        auto result = freeVars(t->a);
        for (int v : freeVars(t->b)) result.insert(v);
        return result; }
    TypePtr instantiate(const Scheme& scheme) {
        std::map<int, TypePtr> mapping;
        for (int n : scheme.vars) mapping[n] = fresh();
        return copyWith(scheme.type, mapping); }
    TypePtr copyWith(TypePtr t, std::map<int, TypePtr>& mapping) {
        t = resolve(t);
        if (t->kind == Type::Var) {
            auto it = mapping.find(t->id);
            return it == mapping.end() ? t : it->second; }
        return t->kind == Type::Fun ? fn(copyWith(t->a, mapping), copyWith(t->b, mapping)) : t; }
    Scheme generalize(const std::map<std::string, Scheme>& env, TypePtr t) {
        std::set<int> inEnv;
        for (const auto& [name, scheme] : env)
            for (int v : freeVars(scheme.type))
                if (std::find(scheme.vars.begin(), scheme.vars.end(), v) == scheme.vars.end())
                    inEnv.insert(v);  // 環境でまだ決まっていない型変数は一般化できない
        Scheme result{{}, t};
        for (int v : freeVars(t)) if (!inEnv.count(v)) result.vars.push_back(v);
        return result; }
    TypePtr infer(std::map<std::string, Scheme> env, const ExprPtr& e) {
        switch (e->kind) {
            case Expr::Lit: return intType();
            case Expr::Var: return instantiate(env.at(e->name));
            case Expr::Lam: {
                auto tv = fresh(); env[e->name] = Scheme{{}, tv};
                return fn(tv, infer(env, e->x)); }
            case Expr::App: {
                auto tf = infer(env, e->x); auto ta = infer(env, e->y); auto tr = fresh();
                unify(tf, fn(ta, tr)); return tr; }
            default:  // Let
                env[e->name] = generalize(env, infer(env, e->x));
                return infer(env, e->y); } }
    std::string show(TypePtr t) { std::map<int, std::string> n; return showInner(t, n); }
    std::string showInner(TypePtr t, std::map<int, std::string>& names) {
        t = resolve(t);
        if (t->kind == Type::Var) {
            auto it = names.find(t->id);
            if (it == names.end())
                it = names.emplace(t->id, std::string(1, char('a' + names.size()))).first;
            return it->second; }
        if (t->kind == Type::Con) return t->name;
        std::string left = showInner(t->a, names);
        if (resolve(t->a)->kind == Type::Fun) left = "(" + left + ")";
        return left + " -> " + showInner(t->b, names); } };
```

```rust
use std::collections::{HashMap, HashSet};
use std::rc::Rc;
// 型: 型変数 / 型定数(Int) / 関数型。式: リテラル・変数・ラムダ・適用・let
#[derive(Clone)]
enum Type { Var(usize), Con(String), Fun(Rc<Type>, Rc<Type>) }
#[derive(Clone)]
enum Expr {
    Lit, Var(String), Lam(String, Rc<Expr>),
    App(Rc<Expr>, Rc<Expr>), Let(String, Rc<Expr>, Rc<Expr>), }
fn var(name: &str) -> Rc<Expr> { Rc::new(Expr::Var(name.into())) }
fn lam(x: &str, body: Rc<Expr>) -> Rc<Expr> { Rc::new(Expr::Lam(x.into(), body)) }
fn app(f: Rc<Expr>, a: Rc<Expr>) -> Rc<Expr> { Rc::new(Expr::App(f, a)) }
fn let_expr(n: &str, v: Rc<Expr>, b: Rc<Expr>) -> Rc<Expr> { Rc::new(Expr::Let(n.into(), v, b)) }
#[derive(Clone)]
struct Scheme { vars: Vec<usize>, ty: Rc<Type> } // varsは一般化された型変数
// Python版のグローバルな counter / subst を構造体にまとめたもの
struct Inferencer { counter: usize, subst: HashMap<usize, Rc<Type>> }
impl Inferencer {
    fn new() -> Self { Inferencer { counter: 0, subst: HashMap::new() } }
    fn fresh(&mut self) -> Rc<Type> { let id = self.counter; self.counter += 1; Rc::new(Type::Var(id)) }
    fn resolve(&self, t: &Rc<Type>) -> Rc<Type> {
        let mut t = t.clone();
        while let Type::Var(id) = *t {
            match self.subst.get(&id) { Some(n) => t = n.clone(), None => break } }
        t }
    fn occurs(&self, id: usize, t: &Rc<Type>) -> bool {
        match &*self.resolve(t) { Type::Var(v) => *v == id,
            Type::Fun(a, b) => self.occurs(id, a) || self.occurs(id, b), Type::Con(_) => false } }
    fn unify(&mut self, a: &Rc<Type>, b: &Rc<Type>) -> Result<(), String> {
        let (a, b) = (self.resolve(a), self.resolve(b));
        match (&*a, &*b) {
            (Type::Var(x), Type::Var(y)) if x == y => Ok(()),
            (Type::Var(x), _) => {
                if self.occurs(*x, &b) {
                    return Err("無限の型になる(occurs check)".into()); }
                self.subst.insert(*x, b.clone()); Ok(()) }
            (_, Type::Var(_)) => self.unify(&b, &a),
            (Type::Fun(a1, a2), Type::Fun(b1, b2)) => {
                let (a1, a2, b1, b2) = (a1.clone(), a2.clone(), b1.clone(), b2.clone());
                self.unify(&a1, &b1)?; self.unify(&a2, &b2) }
            (Type::Con(x), Type::Con(y)) if x == y => Ok(()),
            _ => Err(format!("型が合わない: {} と {}", self.show(&a), self.show(&b))), } }
    fn free_vars(&self, t: &Rc<Type>, out: &mut HashSet<usize>) {
        match &*self.resolve(t) {
            Type::Var(id) => { out.insert(*id); }
            Type::Fun(a, b) => {
                let (a, b) = (a.clone(), b.clone());
                self.free_vars(&a, out); self.free_vars(&b, out); }
            Type::Con(_) => {} } }
    fn instantiate(&mut self, scheme: &Scheme) -> Rc<Type> {
        let map: HashMap<usize, Rc<Type>> = scheme.vars.iter().map(|n| (*n, self.fresh())).collect();
        self.copy_with(&scheme.ty, &map) }
    fn copy_with(&self, t: &Rc<Type>, map: &HashMap<usize, Rc<Type>>) -> Rc<Type> {
        match &*self.resolve(t) {
            Type::Var(id) => map.get(id).cloned().unwrap_or_else(|| Rc::new(Type::Var(*id))),
            Type::Fun(a, b) => Rc::new(Type::Fun(self.copy_with(a, map), self.copy_with(b, map))),
            Type::Con(name) => Rc::new(Type::Con(name.clone())), } }
    fn generalize(&self, env: &HashMap<String, Scheme>, t: &Rc<Type>) -> Scheme {
        let mut in_env = HashSet::new();
        for scheme in env.values() {
            let mut vars = HashSet::new();
            self.free_vars(&scheme.ty, &mut vars);
            // 環境でまだ決まっていない型変数は一般化できない
            in_env.extend(vars.into_iter().filter(|v| !scheme.vars.contains(v))); }
        let mut vars = HashSet::new(); self.free_vars(t, &mut vars);
        let mut generalized: Vec<usize> = vars.into_iter().filter(|v| !in_env.contains(v)).collect();
        generalized.sort_unstable(); Scheme { vars: generalized, ty: t.clone() } }
    fn infer(&mut self, env: &HashMap<String, Scheme>, e: &Rc<Expr>) -> Result<Rc<Type>, String> {
        match &**e {
            Expr::Lit => Ok(Rc::new(Type::Con("Int".into()))),
            Expr::Var(name) => { let s = env[name].clone(); Ok(self.instantiate(&s)) }
            Expr::Lam(x, body) => {
                let tv = self.fresh(); let mut env = env.clone();
                env.insert(x.clone(), Scheme { vars: vec![], ty: tv.clone() });
                Ok(Rc::new(Type::Fun(tv, self.infer(&env, body)?))) }
            Expr::App(f, arg) => {
                let tf = self.infer(env, f)?; let ta = self.infer(env, arg)?;
                let tr = self.fresh();
                self.unify(&tf, &Rc::new(Type::Fun(ta, tr.clone())))?; Ok(tr) }
            Expr::Let(name, value, body) => {
                let vt = self.infer(env, value)?; let scheme = self.generalize(env, &vt);
                let mut env = env.clone(); env.insert(name.clone(), scheme);
                self.infer(&env, body) } } }
    fn show(&self, t: &Rc<Type>) -> String { self.show_inner(t, &mut HashMap::new()) }
    fn show_inner(&self, t: &Rc<Type>, names: &mut HashMap<usize, String>) -> String {
        match &*self.resolve(t) {
            Type::Var(id) => {
                if !names.contains_key(id) {
                    let letter = ((b'a' + names.len() as u8) as char).to_string();
                    names.insert(*id, letter); }
                names[id].clone() }
            Type::Con(name) => name.clone(),
            Type::Fun(a, b) => {
                let left = self.show_inner(a, names);
                let left = if matches!(&*self.resolve(a), Type::Fun(_, _)) { format!("({left})") } else { left };
                format!("{left} -> {}", self.show_inner(b, names)) } } } }
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;
// 型: 型変数 / 型定数(Int) / 関数型
abstract record Type;
record TypeVar(int Id) : Type; record TypeCon(string Name) : Type;
record TypeFun(Type A, Type B) : Type;
// 式: リテラル・変数・ラムダ・適用・let
abstract record Expr;
record Lit() : Expr; record Var(string Name) : Expr;
record Lam(string Param, Expr Body) : Expr; record App(Expr F, Expr Arg) : Expr;
record Let(string Name, Expr Value, Expr Body) : Expr;
record Scheme(List<int> Vars, Type Type); // Varsは一般化された型変数
// Python版のグローバルな counter / subst をクラスにまとめたもの
class Inferencer
{
    private int _counter; private readonly Dictionary<int, Type> _subst = new();
    private static readonly Type Int = new TypeCon("Int");
    private Type Fresh() => new TypeVar(_counter++);
    private static Type Fn(Type a, Type b) => new TypeFun(a, b);
    private Type Resolve(Type t)
    {
        while (t is TypeVar v && _subst.TryGetValue(v.Id, out var next)) t = next; return t;
    }
    private bool Occurs(int id, Type t) => Resolve(t) switch
    {
        TypeVar v => v.Id == id,
        TypeFun f => Occurs(id, f.A) || Occurs(id, f.B),
        _ => false,
    };
    private void Unify(Type a, Type b)
    {
        a = Resolve(a); b = Resolve(b);
        if (a is TypeVar va && b is TypeVar vb && va.Id == vb.Id) return;
        if (a is TypeVar v)
        {
            if (Occurs(v.Id, b)) throw new Exception("無限の型になる(occurs check)");
            _subst[v.Id] = b;
        }
        else if (b is TypeVar) Unify(b, a);
        else if (a is TypeFun fa && b is TypeFun fb)
        {
            Unify(fa.A, fb.A);
            Unify(fa.B, fb.B);
        }
        else if (!(a is TypeCon ca && b is TypeCon cb && ca.Name == cb.Name))
            throw new Exception($"型が合わない: {Show(a)} と {Show(b)}");
    }
    private HashSet<int> FreeVars(Type t)
    {
        var result = new HashSet<int>();
        void Go(Type ty)
        {
            switch (Resolve(ty))
            {
                case TypeVar v: result.Add(v.Id); break;
                case TypeFun f: Go(f.A); Go(f.B); break;
            }
        }
        Go(t);
        return result;
    }
    private Type Instantiate(Scheme scheme)
    {
        var mapping = scheme.Vars.ToDictionary(n => n, _ => Fresh());
        Type Go(Type t) => Resolve(t) switch
        {
            TypeVar v => mapping.TryGetValue(v.Id, out var m) ? m : v,
            TypeFun f => Fn(Go(f.A), Go(f.B)),
            var other => other,
        };
        return Go(scheme.Type);
    }
    private Scheme Generalize(Dictionary<string, Scheme> env, Type t)
    {
        var inEnv = new HashSet<int>();
        foreach (var scheme in env.Values)
            // 環境でまだ決まっていない型変数は一般化できない
            inEnv.UnionWith(FreeVars(scheme.Type).Where(v => !scheme.Vars.Contains(v)));
        var vars = FreeVars(t).Where(v => !inEnv.Contains(v)).OrderBy(v => v).ToList(); return new Scheme(vars, t);
    }
    public Type Infer(Dictionary<string, Scheme> env, Expr e)
    {
        switch (e)
        {
            case Lit: return Int; case Var v: return Instantiate(env[v.Name]);
            case Lam lam:
                var tv = Fresh();
                return Fn(tv, Infer(
                    new Dictionary<string, Scheme>(env) { [lam.Param] = new Scheme(new(), tv) },
                    lam.Body));
            case App app:
                var tf = Infer(env, app.F);
                var ta = Infer(env, app.Arg);
                var tr = Fresh();
                Unify(tf, Fn(ta, tr));
                return tr;
            case Let let:
                var scheme = Generalize(env, Infer(env, let.Value));
                return Infer(
                    new Dictionary<string, Scheme>(env) { [let.Name] = scheme }, let.Body);
            default: throw new Exception("未知の式");
        }
    }
    public string Show(Type t)
    {
        var names = new Dictionary<int, string>();
        string Go(Type ty) => Resolve(ty) switch
        {
            TypeVar v => names.TryGetValue(v.Id, out var s)
                ? s
                : names[v.Id] = ((char)('a' + names.Count)).ToString(),
            TypeCon c => c.Name,
            TypeFun f => (Resolve(f.A) is TypeFun ? $"({Go(f.A)})" : Go(f.A))
                         + " -> " + Go(f.B),
            _ => "",
        };
        return Go(t);
    }
}
```

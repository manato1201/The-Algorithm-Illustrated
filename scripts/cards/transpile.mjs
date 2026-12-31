/**
 * カードの処理(TypeScript の小さな部分集合)を、Python・TypeScript・C++・Rust・C# の実装例に置きかえる。
 *
 * 使える書き方:
 *   型      int / float / bool / str / ch('a' のように一重引用符) / T[] / Map<K, V> / Set<K>
 *   文      const・let・代入・if・for・for of・while・return・break・continue・入れ替え [a, b] = [b, a]
 *           const [u, v] = e; for (const [u, v] of edges)
 *   配列    push pop()! shift()! slice includes indexOf reverse [...a] a.length
 *   Map/Set get(k)! / get(k) ?? d / set / has / add / delete / size。順に見るときは keys(m)・vals(s)
 *   数      Math.floor(a / b)(整数どうしは整数の割り算)・min・max・abs・sqrt・sin・cos・tan・atan2・exp・log・pow・hypot・ceil・round・PI
 *   道具    kit.ts の「処理で使う道具」
 *   書かない 三項以外の式の中の代入、オブジェクト、クラス、関数の中の関数
 *
 * `$(…)` の文と、`$` で始まる変数は、図のためのものなので取り除く。
 */
import ts from "typescript";

const K = ts.SyntaxKind;
const T = { int: { k: "int" }, float: { k: "float" }, bool: { k: "bool" }, str: { k: "str" }, ch: { k: "ch" }, void: { k: "void" }, any: { k: "any" } };
const arr = (e) => ({ k: "arr", e });
const isPrim = (t) => ["int", "float", "bool", "ch"].includes(t.k);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const parseType = (n) => {
  if (!n) return null;
  if (ts.isArrayTypeNode(n)) return arr(parseType(n.elementType));
  if (n.kind === K.VoidKeyword) return T.void;
  if (n.kind === K.NumberKeyword) return T.float;
  if (n.kind === K.BooleanKeyword) return T.bool;
  if (n.kind === K.StringKeyword) return T.str;
  if (ts.isTypeReferenceNode(n)) {
    const name = n.typeName.getText();
    if (name === "Map") return { k: "map", a: parseType(n.typeArguments[0]), e: parseType(n.typeArguments[1]) };
    if (name === "Set") return { k: "set", e: parseType(n.typeArguments[0]) };
    if (T[name]) return T[name];
  }
  throw new Error(`使えない型: ${n.getText()}`);
};

// ---------------------------------------------------------------- 読み取り

const root = (e) => {
  while (ts.isElementAccessExpression(e) || ts.isPropertyAccessExpression(e) || ts.isCallExpression(e) || ts.isNonNullExpression(e) || ts.isParenthesizedExpression(e)) e = e.expression;
  return ts.isIdentifier(e) ? e.text : null;
};
const unwrap = (e) => { while (ts.isNonNullExpression(e) || ts.isParenthesizedExpression(e)) e = e.expression; return e; };
const isTrace = (s) => {
  if (ts.isExpressionStatement(s)) {
    let e = s.expression;
    if (ts.isBinaryExpression(e)) e = e.left;
    if (ts.isPostfixUnaryExpression(e)) e = e.operand;
    return root(e)?.startsWith("$") ?? false;
  }
  return ts.isVariableStatement(s) && s.declarationList.declarations.every((d) => ts.isIdentifier(d.name) && d.name.text.startsWith("$"));
};
const block = (s) => (ts.isBlock(s) ? [...s.statements] : [s]);
const alive = (s) => {
  if (isTrace(s)) return false;
  if (ts.isIfStatement(s)) return block(s.thenStatement).some(alive) || (s.elseStatement ? block(s.elseStatement).some(alive) : false);
  if (ts.isForStatement(s) || ts.isForOfStatement(s) || (ts.isWhileStatement(s) && s.expression.getText().includes("$"))) return block(s.statement).some(alive);
  if (ts.isBlock(s)) return s.statements.some(alive);
  return true;
};
const n_args = (e) => e.arguments.length;
const MUTATORS = new Set(["push", "pop", "shift", "splice", "reverse", "set", "add", "delete"]);
const SORTS = new Set(["sortAsc", "sortBy"]);
const each = (n, fn) => { fn(n); ts.forEachChild(n, (c) => each(c, fn)); };
const eachLive = (n, fn) => { if (ts.isStatement(n) && !alive(n)) return; fn(n); ts.forEachChild(n, (c) => eachLive(c, fn)); };

export function readCode(source) {
  const sf = ts.createSourceFile("card.ts", source, ts.ScriptTarget.Latest, true);
  const fns = new Map(), consts = [];
  for (const s of sf.statements) {
    if (ts.isFunctionDeclaration(s)) {
      const params = s.parameters.map((p) => ({ name: p.name.getText(), type: parseType(p.type) }));
      fns.set(s.name.text, { name: s.name.text, params, ret: parseType(s.type) ?? T.void, node: s, src: sf });
    } else if (ts.isVariableStatement(s) && !isTrace(s)) consts.push(s);
  }
  // 引数を書きかえる関数を調べる(呼び出した先で書きかえる場合も含める)
  for (const f of fns.values()) f.mut = new Set();
  for (let again = true; again; ) {
    again = false;
    for (const f of fns.values()) {
      const names = new Set(f.params.filter((p) => !isPrim(p.type) && p.type.k !== "str").map((p) => p.name));
      const hit = (name) => { if (name && names.has(name) && !f.mut.has(name)) { f.mut.add(name); again = true; } };
      eachLive(f.node.body, (n) => {
        if (ts.isBinaryExpression(n) && n.operatorToken.kind >= K.FirstAssignment && n.operatorToken.kind <= K.LastAssignment) {
          for (const l of ts.isArrayLiteralExpression(n.left) ? n.left.elements : [n.left]) if (!ts.isIdentifier(l)) hit(root(l)); else if (names.has(l.text)) f.reassign = (f.reassign ?? new Set()).add(l.text);
        } else if ((ts.isPostfixUnaryExpression(n) || ts.isPrefixUnaryExpression(n)) && [K.PlusPlusToken, K.MinusMinusToken].includes(n.operator)) { if (!ts.isIdentifier(n.operand)) hit(root(n.operand)); }
        else if (ts.isCallExpression(n)) {
          if (ts.isPropertyAccessExpression(n.expression) && MUTATORS.has(n.expression.name.text)) hit(root(n.expression.expression));
          else if (ts.isIdentifier(n.expression)) {
            if (SORTS.has(n.expression.text)) hit(root(n.arguments[0]));
            const g = fns.get(n.expression.text);
            if (g) g.params.forEach((p, i) => { if (g.mut.has(p.name) && n.arguments[i]) hit(root(n.arguments[i])); });
          }
        }
      });
    }
  }
  return { fns, consts, sf };
}

// ---------------------------------------------------------------- 書き出し

const FLOATS = new Set(["sqrt", "cbrt", "sin", "cos", "tan", "asin", "acos", "atan", "atan2", "exp", "log", "log2", "log10", "pow", "hypot", "tanh", "sinh", "cosh"]);
const BIN = { [K.PlusToken]: "+", [K.MinusToken]: "-", [K.AsteriskToken]: "*", [K.SlashToken]: "/", [K.PercentToken]: "%", [K.LessThanToken]: "<", [K.LessThanEqualsToken]: "<=", [K.GreaterThanToken]: ">", [K.GreaterThanEqualsToken]: ">=", [K.EqualsEqualsEqualsToken]: "==", [K.ExclamationEqualsEqualsToken]: "!=", [K.AmpersandAmpersandToken]: "&&", [K.BarBarToken]: "||", [K.AmpersandToken]: "&", [K.BarToken]: "|", [K.CaretToken]: "^", [K.LessThanLessThanToken]: "<<", [K.GreaterThanGreaterThanToken]: ">>" };
const ASSIGN = { [K.PlusEqualsToken]: "+", [K.MinusEqualsToken]: "-", [K.AsteriskEqualsToken]: "*", [K.SlashEqualsToken]: "/", [K.PercentEqualsToken]: "%", [K.AmpersandEqualsToken]: "&", [K.BarEqualsToken]: "|", [K.CaretEqualsToken]: "^", [K.LessThanLessThanEqualsToken]: "<<", [K.GreaterThanGreaterThanEqualsToken]: ">>" };
const C_PREC = { "*": 12, "/": 12, "%": 12, "+": 11, "-": 11, "<<": 10, ">>": 10, "<": 9, "<=": 9, ">": 9, ">=": 9, "==": 8, "!=": 8, "&": 7, "^": 6, "|": 5, "&&": 4, "||": 3 };
const PY_PREC = { "*": 12, "/": 12, "//": 12, "%": 12, "+": 11, "-": 11, "<<": 10, ">>": 10, "&": 9, "^": 8, "|": 7, "<": 6, "<=": 6, ">": 6, ">=": 6, "==": 6, "!=": 6, "&&": 4, "||": 3 };
const CMP = new Set(["<", "<=", ">", ">=", "==", "!="]);
const snake = (s) => (/^[A-Z][A-Z0-9_]*$/.test(s) ? s : s.replace(/([a-z0-9])([A-Z])/g, "$1_$2").replace(/([A-Z])([A-Z][a-z])/g, "$1_$2").toLowerCase());
const pascal = (s) => s[0].toUpperCase() + s.slice(1);

class Emitter {
  constructor(card, code) { this.card = card; this.code = code; this.big = !!card.big; this.helpers = new Set(); this.prec = C_PREC; this.tab = "    "; }
  // ---- 型
  fail(n, why) { throw new Error(`${this.card.id}: ${why}: ${n.getText().slice(0, 80)}`); }
  ty(e) {
    const t = this.infer(e);
    if (!t) this.fail(e, "型が決まらない");
    return t;
  }
  unify(a, b, n) {
    if (!a || a.k === "any") return b; if (!b || b.k === "any") return a;
    if (same(a, b)) return a;
    if ((a.k === "int" && b.k === "float") || (a.k === "float" && b.k === "int")) return T.float;
    if ((a.k === "ch" && b.k === "str") || (a.k === "str" && b.k === "ch")) return T.str;
    if (a.k === "arr" && b.k === "arr") return arr(this.unify(a.e, b.e, n));
    return this.fail(n, `型が合わない(${JSON.stringify(a)} と ${JSON.stringify(b)})`);
  }
  infer(e) {
    if (ts.isParenthesizedExpression(e) || ts.isNonNullExpression(e)) return this.infer(e.expression);
    if (ts.isNumericLiteral(e)) return /[.]|e-/.test(e.getText()) ? T.float : T.int;
    if (ts.isStringLiteral(e)) return e.getText()[0] === "'" && [...e.text].length === 1 ? T.ch : T.str;
    if (e.kind === K.TrueKeyword || e.kind === K.FalseKeyword) return T.bool;
    if (ts.isIdentifier(e)) return e.text === "INF" ? T.int : e.text === "Infinity" ? T.float : (this.env.get(e.text) ?? this.fail(e, "知らない名前"));
    if (ts.isElementAccessExpression(e)) { const t = this.ty(e.expression); return t.k === "arr" ? t.e : t.k === "str" ? T.ch : this.fail(e, "添字を使えない"); }
    if (ts.isPropertyAccessExpression(e)) return e.getText() === "Math.PI" ? T.float : T.int;
    if (ts.isPrefixUnaryExpression(e)) return e.operator === K.ExclamationToken ? T.bool : this.ty(e.operand);
    if (ts.isConditionalExpression(e)) return this.unify(this.ty(e.whenTrue), this.ty(e.whenFalse), e);
    if (ts.isArrayLiteralExpression(e)) {
      if (e.elements.length === 1 && ts.isSpreadElement(e.elements[0])) return this.ty(e.elements[0].expression);
      return arr(e.elements.reduce((t, x) => (ts.isSpreadElement(x) ? this.fail(e, "[...a] だけ使える") : this.unify(t, this.ty(x), e)), T.any));
    }
    if (ts.isNewExpression(e)) return { k: e.expression.text === "Map" ? "map" : "set", a: parseType(e.typeArguments?.[0]), e: parseType(e.typeArguments?.[e.expression.text === "Map" ? 1 : 0]) };
    if (ts.isBinaryExpression(e)) {
      const op = BIN[e.operatorToken.kind];
      if (e.operatorToken.kind === K.QuestionQuestionToken) return this.ty(e.right);
      if (!op) this.fail(e, "使えない演算");
      if (CMP.has(op) || op === "&&" || op === "||") return T.bool;
      const a = this.ty(e.left), b = this.ty(e.right);
      if (op === "+" && (["str", "ch"].includes(a.k) || ["str", "ch"].includes(b.k))) return T.str;
      return op === "/" ? T.float : this.unify(a, b, e);
    }
    if (ts.isCallExpression(e)) return this.inferCall(e);
    return this.fail(e, "使えない式");
  }
  inferCall(e) {
    const c = e.expression, a = e.arguments;
    if (ts.isPropertyAccessExpression(c)) {
      const m = c.name.text;
      if (c.expression.getText() === "Math") {
        if (FLOATS.has(m)) return T.float;
        if (["floor", "ceil", "round", "trunc", "sign"].includes(m)) return T.int;
        return [...a].reduce((t, x) => this.unify(t, this.ty(x), e), T.any);
      }
      const t = this.ty(c.expression);
      if (["pop", "shift", "get"].includes(m)) return t.e;
      if (m === "slice") return t;
      if (["includes", "has"].includes(m)) return T.bool;
      if (m === "indexOf") return T.int;
      if (m === "splice" && !["2 1", "3 0"].includes(`${n_args(e)} ${e.arguments[1]?.getText()}`)) return this.fail(e, "splice は (場所, 1) で取り除くか、(場所, 0, 値) で差しこむ");
      if (["push", "splice", "reverse", "set", "add", "delete"].includes(m)) return T.void;
      this.fail(e, "使えないメソッド");
    }
    const n = c.text, f = this.code.fns.get(n);
    if (f) return f.ret;
    switch (n) {
      case "fill": return arr(this.ty(a[1]));
      case "grid": return arr(arr(this.ty(a[2])));
      case "lists": return arr(arr(e.typeArguments ? parseType(e.typeArguments[0]) : T.int));
      case "range": return arr(T.int);
      case "copy2": return this.ty(a[0]);
      case "chars": return arr(T.ch);
      case "text": case "str": return T.str;
      case "code": case "popcount": case "u32": case "mul32": case "xor32": case "rotl32": case "nextRand": return T.int;
      case "chr": return T.ch;
      case "sum": case "maxOf": case "minOf": return this.ty(a[0]).e;
      case "keys": return arr(this.ty(a[0]).a);
      case "vals": return arr(this.ty(a[0]).e);
      case "mod": return this.unify(this.ty(a[0]), this.ty(a[1]), e);
      case "sortAsc": case "sortBy": return T.void;
    }
    return this.fail(e, "知らない関数");
  }
  // ---- 式
  /** 式を書く。want は求められている型(整数を小数に直すとき・Rust の借用で使う)。min より弱い演算なら括弧を付ける。 */
  ex(e, min = 0, want = null) { const [s, p] = this.raw(e, want); return p < min ? `(${s})` : s; }
  raw(e, want) {
    if (ts.isParenthesizedExpression(e)) return this.raw(e.expression, want);
    if (ts.isNonNullExpression(e)) return this.raw(e.expression, want);
    if (ts.isNumericLiteral(e)) return [this.num(e, want), 20];
    if (ts.isStringLiteral(e)) return [this.ty(e).k === "ch" && want?.k !== "str" ? this.chLit(e.text) : this.strLit(e.text, want), 20];
    if (e.kind === K.TrueKeyword || e.kind === K.FalseKeyword) return [this.bool(e.kind === K.TrueKeyword), 20];
    if (ts.isIdentifier(e)) return e.text === "INF" ? [this.INF, 20] : e.text === "Infinity" ? [this.INFINITY, 20] : [this.name(e.text), 20];
    if (ts.isElementAccessExpression(e)) { const s = this.at(e); return [s, s.endsWith(" as char") ? 13 : 18]; }
    if (ts.isPropertyAccessExpression(e)) return e.getText() === "Math.PI" ? [this.PI, 18] : this.len(e.expression);
    if (ts.isPrefixUnaryExpression(e)) return this.unary(e, want);
    if (ts.isConditionalExpression(e)) return this.cond(e, want ?? this.ty(e));
    if (ts.isArrayLiteralExpression(e)) {
      if (e.elements.length === 1 && ts.isSpreadElement(e.elements[0])) return [this.copy(e.elements[0].expression), 18];
      const t = want?.k === "arr" ? want : this.ty(e);
      return [this.lit(e.elements.map((x) => this.val(x, t.e)), t), 18];
    }
    if (ts.isNewExpression(e)) return [this.fresh(this.ty(e)), 18];
    if (ts.isBinaryExpression(e)) return this.binary(e, want);
    if (ts.isCallExpression(e)) return this.call(e, want);
    return this.fail(e, "使えない式");
  }
  num(e) { return e.getText(); }
  bool(b) { return String(b); }
  chLit(c) { return `'${c === "'" || c === "\\" ? "\\" + c : c}'`; }
  strLit(s) { return JSON.stringify(s); }
  name(n) { return n; }
  fnName(n) { return n; }
  unary(e) { const op = { [K.ExclamationToken]: "!", [K.MinusToken]: "-", [K.TildeToken]: "~", [K.PlusToken]: "+" }[e.operator]; if (!op) this.fail(e, "式の中の ++ は使えない"); return [`${op}${this.ex(e.operand, 15)}`, 14]; }
  cond(e, want) { return [`${this.ex(e.condition, 3)} ? ${this.ex(e.whenTrue, 3, want)} : ${this.ex(e.whenFalse, 2, want)}`, 2]; }
  /** 値として渡す・入れる。配列や文字列の複製が要る言語で上書きする。 */
  val(e, want) { return this.ex(e, 0, want); }
  binary(e, want) {
    if (e.operatorToken.kind === K.QuestionQuestionToken) {
      const g = unwrap(e.left);
      if (!ts.isCallExpression(g) || g.expression.name?.text !== "get") this.fail(e, "?? は get の後だけ");
      return this.getOr(g.expression.expression, g.arguments[0], e.right);
    }
    const op = BIN[e.operatorToken.kind], a = this.ty(e.left), b = this.ty(e.right);
    if (op === "+" && this.ty(e).k === "str") return this.concat(e, want);
    return this.op(op, e.left, e.right, a, b, e);
  }
  op(op, l, r) { const p = this.prec[op]; return [`${this.ex(l, p)} ${this.opName(op)} ${this.ex(r, p + 1)}`, p]; }
  opName(op) { return op; }
  concat(e) { return this.op("+", e.left, e.right); }
  call(e, want) {
    const c = e.expression, a = [...e.arguments];
    if (ts.isPropertyAccessExpression(c)) {
      const m = c.name.text, o = c.expression;
      if (o.getText() === "Math") return this.math(m, a, e, want);
      return this.method(o, m, a, this.ty(o), e);
    }
    const f = this.code.fns.get(c.text);
    if (f) return [`${this.fnName(c.text)}(${a.map((x, i) => this.arg(x, f.params[i], f)).join(", ")})`, 18];
    return this.tool(c.text, a, e, want);
  }
  arg(x, p) { return this.ex(x, 0, p.type); }
  math(m, a, e, want) {
    if (m === "floor" && ts.isBinaryExpression(unwrap(a[0]))) {
      const d = unwrap(a[0]);
      if (d.operatorToken.kind === K.SlashToken && this.ty(d.left).k === "int" && this.ty(d.right).k === "int") return this.idiv(d.left, d.right);
    }
    return this.mathCall(m, a, this.ty(e), a.map((x) => this.ty(x)), want);
  }
  use(name) { this.helpers.add(name); return name; }
  // ---- 文
  body(list, ind) { return list.filter(alive).flatMap((s) => this.stmt(s, ind)); }
  comments(s) {
    const text = s.getSourceFile().text;
    return (ts.getLeadingCommentRanges(text, s.pos) ?? []).map((r) => text.slice(r.pos + 2, r.end).trim()).filter((c) => c && !c.startsWith("!"));
  }
  stmt(s, ind) {
    const pad = this.tab.repeat(ind);
    const lines = this.stmtRaw(s, ind).map((l) => (l.startsWith("\0") ? l.slice(1) : pad + l));
    return [...this.comments(s).map((c) => `${pad}${this.rem} ${c}`), ...lines];
  }
  /** 入れ子の本文(字下げは済んでいる)。 */
  nest(s, ind) { return this.body(block(s), ind + 1).map((l) => "\0" + l); }
  /** 分けて受け取るときの仮の名前。同じ関数の中で重ならないよう、2 つ目からは番号を付ける。 */
  item() { this.items = (this.items ?? 0) + 1; return this.items > 1 ? `item${this.items}` : "item"; }
  scope(fn) { const old = this.env; this.env = new Map(old); const r = fn(); this.env = old; return r; }
  stmtRaw(s, ind) {
    if (ts.isWhileStatement(s) || ts.isForOfStatement(s) || ts.isForStatement(s)) {
      const old = this.tail;
      this.tail = null;
      const out = this.scope(() => (ts.isWhileStatement(s) ? [this.whileHead(s.expression), ...this.nest(s.statement, ind), ...this.close()] : ts.isForOfStatement(s) ? this.forOf(s, ind) : this.forLoop(s, ind)));
      this.tail = old;
      return out;
    }
    if (ts.isVariableStatement(s)) return s.declarationList.declarations.filter((d) => !(ts.isIdentifier(d.name) && d.name.text.startsWith("$"))).flatMap((d) => this.decl(d, !!(s.declarationList.flags & ts.NodeFlags.Const)));
    if (ts.isExpressionStatement(s)) return this.exprStmt(s.expression);
    if (ts.isIfStatement(s)) return this.ifs(s, ind);
    if (ts.isReturnStatement(s)) return [s.expression ? `return ${this.ret(s.expression)}${this.semi}` : `return${this.semi}`];
    if (ts.isBreakStatement(s)) return [`break${this.semi}`];
    if (ts.isContinueStatement(s)) return [...(this.tail ? this.exprStmt(this.tail) : []), `continue${this.semi}`];
    return this.fail(s, "使えない文");
  }
  ret(e) { return this.val(e, this.fn.ret); }
  close() { return ["}"]; }
  whileHead(c) { return `while (${this.ex(c)}) {`; }
  ifs(s, ind) {
    const out = [`if (${this.ex(s.expression)}) {`, ...this.scope(() => this.nest(s.thenStatement, ind))];
    let e = s.elseStatement;
    while (e && block(e).some(alive)) {
      if (ts.isIfStatement(e)) { out.push(`} else if (${this.ex(e.expression)}) {`, ...this.scope(() => this.nest(e.thenStatement, ind))); e = e.elseStatement; }
      else { out.push("} else {", ...this.scope(() => this.nest(e, ind))); e = null; }
    }
    return [...out, "}"];
  }
  decl(d, isConst) {
    if (ts.isArrayBindingPattern(d.name)) {
      const t = this.ty(d.initializer), names = d.name.elements.map((x) => (ts.isOmittedExpression(x) ? null : x.name.text));
      const real = names.map((n) => (n?.startsWith("$") ? null : n));
      names.forEach((n) => n && this.env.set(n, t.e));
      return this.unpack(real, d.initializer, t);
    }
    const n = d.name.text, given = parseType(d.type);
    const t = given ?? this.ty(d.initializer);
    if (JSON.stringify(t).includes('"any"')) this.fail(d, "型を書く必要がある");
    this.given = !!d.type;
    const line = this.let_(n, t, d.initializer, isConst);
    this.env.set(n, t);
    return line;
  }
  exprStmt(e) {
    if (ts.isPostfixUnaryExpression(e)) return [this.step(e.operand, e.operator === K.PlusPlusToken ? "+" : "-")];
    if (ts.isBinaryExpression(e)) {
      if (e.operatorToken.kind === K.EqualsToken) {
        if (ts.isArrayLiteralExpression(e.left)) {
          const l = [...e.left.elements], r = [...e.right.elements];
          if (l.length === 2 && l[0].getText() === r[1].getText() && l[1].getText() === r[0].getText()) return this.swap(l[0], l[1]);
          return this.fail(e, "入れ替え以外の分割代入");
        }
        return this.assign(e.left, e.right);
      }
      const op = ASSIGN[e.operatorToken.kind];
      if (op) return this.compound(op, e.left, e.right);
    }
    if (ts.isCallExpression(e)) return [`${this.ex(e)}${this.semi}`];
    return this.fail(e, "使えない文");
  }
  step(o, op) { return `${this.ex(o)}${op}${op}${this.semi}`; }
  assign(l, r) { return [`${this.place(l)} = ${this.val(r, this.ty(l))}${this.semi}`]; }
  place(l) { return this.ex(l); }
  compound(op, l, r) { return [`${this.place(l)} ${op}= ${this.ex(r, 0, this.ty(l))}${this.semi}`]; }
  /** for (let i = a; i < b; i += k) を {v, from, to, op, by} に読む。決まった形でなければ null。 */
  counted(s) {
    const d = s.initializer?.declarations;
    if (d?.length !== 1 || !s.condition || !s.incrementor || !ts.isBinaryExpression(s.condition) || !ts.isIdentifier(s.condition.left)) return null;
    const v = d[0].name.text, op = BIN[s.condition.operatorToken.kind];
    if (s.condition.left.text !== v || !["<", "<=", ">", ">="].includes(op)) return null;
    const i = s.incrementor;
    let by = null, down = false;
    if (ts.isPostfixUnaryExpression(i)) down = i.operator === K.MinusMinusToken;
    else if (ts.isBinaryExpression(i) && [K.PlusEqualsToken, K.MinusEqualsToken].includes(i.operatorToken.kind)) { by = i.right; down = i.operatorToken.kind === K.MinusEqualsToken; } else return null;
    if (down !== op.startsWith(">")) return null;
    // 進む幅や終わりが、まわす変数そのもので決まるもの(フェニック木の i += i & -i など)は while にする
    let self = false;
    for (const n of [s.condition.right, by]) if (n) each(n, (x) => { if (ts.isIdentifier(x) && x.text === v) self = true; });
    if (self) return null;
    const used = new Set([v]);
    const bound = (n) => each(n, (x) => { if (ts.isIdentifier(x)) used.add(x.text); });
    bound(s.condition.right); if (by) bound(by);
    let bad = false;
    eachLive(s.statement, (n) => {
      let hit = null;
      if (ts.isBinaryExpression(n) && n.operatorToken.kind >= K.FirstAssignment && n.operatorToken.kind <= K.LastAssignment) hit = ts.isArrayLiteralExpression(n.left) ? n.left.elements.map((x) => (ts.isIdentifier(x) ? x.text : null)) : ts.isIdentifier(n.left) ? [n.left.text] : [s.condition.right.getText().includes("[") ? root(n.left) : null];
      else if (ts.isPostfixUnaryExpression(n) && ts.isIdentifier(n.operand)) hit = [n.operand.text];
      else if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && MUTATORS.has(n.expression.name.text)) hit = [root(n.expression.expression)];
      if (hit?.some((h) => h && used.has(h))) bad = true;
    });
    return bad ? null : { v, from: d[0].initializer, to: s.condition.right, op, by, down, type: T.int };
  }
  forLoop(s, ind) {
    const d = s.initializer.declarations;
    d.forEach((x) => this.env.set(x.name.text, parseType(x.type) ?? this.ty(x.initializer)));
    const init = `${this.typeName(this.env.get(d[0].name.text), true)} ${d.map((x) => `${this.name(x.name.text)} = ${this.ex(x.initializer)}`).join(", ")}`;
    return [`for (${init}; ${this.ex(s.condition)}; ${this.exprStmt(s.incrementor)[0].replace(/;$/, "")}) {`, ...this.nest(s.statement, ind), "}"];
  }
  /** 決まった形でない for を、while に開く(Python・Rust)。 */
  openLoop(s, ind) {
    // while に開くと増やす文が本文の最後へ行くので、continue の前にも同じ文を書く(tail)
    const out = s.initializer.declarations.flatMap((d) => this.decl(d, false));
    const head = this.whileHead(s.condition);
    this.tail = s.incrementor;
    return [...out, head, ...this.nest(s.statement, ind), ...this.exprStmt(s.incrementor).map((l) => this.tab + l), ...this.close()];
  }
  // ---- 全体
  main() { return this.code.fns.get(this.card.main); }
  emit() {
    const parts = [];
    this.env = new Map();
    this.fn = null;
    for (const s of this.code.consts) parts.push(this.top(s));
    for (const f of this.code.fns.values()) {
      const old = this.env;
      this.env = new Map([...old, ...f.params.map((p) => [p.name, p.type])]);
      this.fn = f;
      this.refs = new Set(f.params.filter((p) => !isPrim(p.type)).map((p) => p.name));
      parts.push([...this.comments(f.node).map((c) => `${this.rem} ${c}`), ...this.func(f)].join("\n"));
      this.env = old;
    }
    return this.wrap(parts.filter(Boolean));
  }
  top(s) { return this.stmtRaw(s, 0).join("\n"); }
  isMain(f) { return f.name === this.card.main; }
  /** main の引数を書きかえるときは、元の入力を残すために複製する。 */
  copied(f) { return this.isMain(f) ? f.params.filter((p) => f.mut.has(p.name)).map((p) => p.name) : []; }
}

// ---------------------------------------------------------------- Python

class Python extends Emitter {
  lang = "python"; rem = "#"; semi = ""; INF = "10**9"; INFINITY = "math.inf"; PI = "math.pi";
  constructor(c, d) { super(c, d); this.prec = PY_PREC; }
  name(n) { const s = snake(n); return /^(from|in|is|as|or|and|not|def|del|pass|with|lambda|global|raise|yield|class|try|except|None|True|False|id|sum|len|max|min|list|set|dict|range|sorted|ord|chr|str|bin|abs|next|input|math)$/.test(s) ? `${s}_` : s; }
  fnName(n) { return snake(n); }
  bool(b) { return b ? "True" : "False"; }
  chLit(c) { return JSON.stringify(c); }
  num(e) { return e.getText(); }
  typeName(t) { return { int: "int", float: "float", bool: "bool", str: "str", ch: "str", void: "None", any: "int" }[t.k] ?? (t.k === "arr" ? `list[${this.typeName(t.e)}]` : t.k === "map" ? `dict[${this.typeName(t.a)}, ${this.typeName(t.e)}]` : `set[${this.typeName(t.e)}]`); }
  at(e) { return `${this.ex(e.expression, 18)}[${this.ex(e.argumentExpression)}]`; }
  len(o) { return [`len(${this.ex(o)})`, 18]; }
  unary(e) { return e.operator === K.ExclamationToken ? [`not ${this.ex(e.operand, 5)}`, 5] : super.unary(e); }
  cond(e) { return [`${this.ex(e.whenTrue, 3)} if ${this.ex(e.condition, 3)} else ${this.ex(e.whenFalse, 2)}`, 2]; }
  opName(op) { return { "&&": "and", "||": "or" }[op] ?? op; }
  op(op, l, r) { const p = this.prec[op]; return [`${this.ex(l, CMP.has(op) ? p + 1 : p)} ${this.opName(op)} ${this.ex(r, p + 1)}`, p]; }
  idiv(a, b) { return [`${this.ex(a, 12)} // ${this.ex(b, 13)}`, 12]; }
  copy(e) { return `${this.ex(e, 18)}[:]`; }
  lit(v) { return `[${v.join(", ")}]`; }
  fresh(t) { return t.k === "map" ? "{}" : "set()"; }
  getOr(m, k, d) { return [`${this.ex(m, 18)}.get(${this.ex(k)}, ${this.ex(d)})`, 18]; }
  mathCall(m, a) {
    const x = a.map((q) => (ts.isArrowFunction(q) ? "" : this.ex(q)));
    if (m === "min" || m === "max" || m === "abs") return [`${m}(${x.join(", ")})`, 18];
    if (m === "round") { this.imports.add("math"); return [`math.floor(${this.ex(a[0], 11)} + 0.5)`, 18]; }
    if (m === "sign") return [`(${this.ex(a[0], 7)} > 0) - (${this.ex(a[0], 7)} < 0)`, 11];
    this.imports.add("math");
    return [`math.${m}(${x.join(", ")})`, 18];
  }
  imports = new Set();
  raw(e, want) { if (ts.isIdentifier(e) && e.text === "Infinity") this.imports.add("math"); if (ts.isPropertyAccessExpression(e) && e.getText() === "Math.PI") this.imports.add("math"); return super.raw(e, want); }
  method(o, m, a, t) {
    const s = this.ex(o, 18), x = a.map((q) => (ts.isArrowFunction(q) ? "" : this.ex(q)));
    switch (m) {
      case "push": return [`${s}.append(${x[0]})`, 18];
      case "splice": return [a[2] ? `${s}.insert(${x[0]}, ${x[2]})` : `${s}.pop(${x[0]})`, 18];
      case "pop": return [`${s}.pop()`, 18];
      case "shift": return [`${s}.pop(0)`, 18];
      case "slice": return [`${s}[${x[0] ?? ""}:${x[1] ?? ""}]`, 18];
      case "includes": case "has": return [`${this.ex(a[0], 7)} in ${this.ex(o, 7)}`, 6];
      case "indexOf": return [`${s}.index(${x[0]})`, 18];
      case "reverse": return [`${s}.reverse()`, 18];
      case "get": return [`${s}[${x[0]}]`, 18];
      case "add": return [`${s}.add(${x[0]})`, 18];
      case "set": return [`${s}[${x[0]}] = ${x[1]}`, 0];
      case "delete": return [t.k === "map" ? `del ${s}[${x[0]}]` : `${s}.discard(${x[0]})`, 18];
    }
  }
  tool(n, a, e) {
    const x = a.map((q) => (ts.isArrowFunction(q) ? "" : this.ex(q))), hi = (i, p) => this.ex(a[i], p);
    switch (n) {
      case "fill": return [`[${x[1]}] * ${hi(0, 13)}`, 12];
      case "grid": return [`[[${x[2]}] * ${hi(1, 13)} for _ in range(${x[0]})]`, 18];
      case "lists": return [`[[] for _ in range(${x[0]})]`, 18];
      case "range": return [`list(range(${x[0]}))`, 18];
      case "copy2": return [`[row[:] for row in ${hi(0, 3)}]`, 18];
      case "chars": return [`list(${x[0]})`, 18];
      case "text": return [`"".join(${x[0]})`, 18];
      case "code": return [`ord(${x[0]})`, 18];
      case "chr": case "str": case "sum": return [`${n}(${x[0]})`, 18];
      case "maxOf": return [`max(${x[0]})`, 18];
      case "minOf": return [`min(${x[0]})`, 18];
      case "keys": case "vals": return [`sorted(${x[0]})`, 18];
      case "mod": return [`${hi(0, 12)} % ${hi(1, 13)}`, 12];
      case "popcount": return [`bin(${x[0]}).count("1")`, 18];
      case "u32": return [`${hi(0, 9)} & 0xFFFFFFFF`, 9];
      case "mul32": return [`${hi(0, 12)} * ${hi(1, 13)} & 0xFFFFFFFF`, 9];
      case "xor32": return [`${hi(0, 8)} ^ ${hi(1, 9)}`, 8];
      case "rotl32": return [`(${hi(0, 10)} << ${hi(1, 11)} | ${hi(0, 10)} >> (32 - ${hi(1, 12)})) & 0xFFFFFFFF`, 9];
      case "nextRand": return [`${hi(0, 12)} * 16807 % 2147483647`, 12];
      case "sortAsc": return [`${hi(0, 18)}.sort()`, 18];
      case "sortBy": return [`${hi(0, 18)}.sort(key=lambda ${this.key(a)})`, 18];
    }
    return this.fail(e, "Python にない道具");
  }
  key(a) { const p = a[1].parameters[0].name.text; return this.scope(() => { this.env.set(p, this.ty(a[0]).e); return `${this.name(p)}: ${this.ex(a[1].body)}`; }); }
  whileHead(c) { return `while ${this.ex(c)}:`; }
  close() { return []; }
  nest(s, ind) { const b = super.nest(s, ind); return b.length ? b : [`${this.tab}pass`]; }
  ifs(s, ind) {
    const then = this.scope(() => this.nest(s.thenStatement, ind));
    const out = [`if ${this.ex(s.expression)}:`, ...then];
    let e = s.elseStatement;
    while (e && block(e).some(alive)) {
      if (ts.isIfStatement(e)) { const b = this.scope(() => this.nest(e.thenStatement, ind)); out.push(`elif ${this.ex(e.expression)}:`, ...b); e = e.elseStatement; }
      else { out.push("else:", ...this.scope(() => this.nest(e, ind))); e = null; }
    }
    return out;
  }
  let_(n, t, init) { const empty = ts.isArrayLiteralExpression(init) && !init.elements.length || ts.isNewExpression(init); return [`${this.name(n)}${empty ? `: ${this.typeName(t)}` : ""} = ${this.ex(init, 0, t)}`]; }
  unpack(names, init) { return [`${names.map((n) => (n ? this.name(n) : "_")).join(", ")} = ${this.ex(init)}`]; }
  step(o, op) { return `${this.ex(o)} ${op}= 1`; }
  swap(a, b) { return [`${this.ex(a)}, ${this.ex(b)} = ${this.ex(b)}, ${this.ex(a)}`]; }
  forOf(s, ind) {
    const d = s.initializer.declarations[0].name, t = this.ty(s.expression), src = this.ex(s.expression);
    if (ts.isArrayBindingPattern(d)) { const names = d.elements.map((x) => (ts.isOmittedExpression(x) ? "_" : x.name.text)); names.forEach((n) => this.env.set(n, t.e.e)); return [`for ${names.map((n) => (n.startsWith("$") ? "_" : this.name(n))).join(", ")} in ${src}:`, ...this.nest(s.statement, ind)]; }
    this.env.set(d.text, t.k === "str" ? T.ch : t.e);
    return [`for ${this.name(d.text)} in ${src}:`, ...this.nest(s.statement, ind)];
  }
  forLoop(s, ind) {
    const c = this.counted(s);
    if (!c) return this.openLoop(s, ind);
    this.env.set(c.v, T.int);
    const shift = (e, d) => { const n = Number(e.getText()); if (Number.isInteger(n) && e.getText() !== "") return String(n + d); const s2 = this.ex(e, 11); const m = d > 0 ? s2.match(/^(.*) - 1$/) : s2.match(/^(.*) \+ 1$/); return m ? m[1] : `${s2} ${d > 0 ? "+" : "-"} 1`; };
    const from = this.ex(c.from), to = c.op.endsWith("=") ? shift(c.to, c.down ? -1 : 1) : this.ex(c.to);
    const by = c.by ? `${c.down ? "-" : ""}${this.ex(c.by, 14)}` : c.down ? "-1" : "";
    return [`for ${this.name(c.v)} in range(${[...(from === "0" && !by ? [] : [from]), to, ...(by ? [by] : [])].join(", ")}):`, ...this.nest(s.statement, ind)];
  }
  func(f) {
    const p = f.params.map((q) => `${this.name(q.name)}: ${this.typeName(q.type)}`).join(", ");
    const copies = this.copied(f).map((n) => { const t = this.env.get(n); return `${this.tab}${this.name(n)} = ${t.k === "arr" && t.e.k === "arr" ? `[row[:] for row in ${this.name(n)}]` : t.k === "arr" ? `${this.name(n)}[:]` : `${this.name(n)}.copy()`}`; });
    return [`def ${this.fnName(f.name)}(${p}) -> ${this.typeName(f.ret)}:`, ...copies, ...this.body([...f.node.body.statements], 1)];
  }
  wrap(parts) { return [...(this.imports.size ? [[...this.imports].map((i) => `import ${i}`).join("\n")] : []), ...parts].join("\n\n\n").replace(/^(import .*)\n\n\n/, "$1\n\n"); }
}

// ---------------------------------------------------------------- TypeScript

const TS_HELP = {
  popcount: "/** 1 のビットの数 */\nfunction popcount(x: number): number {\n  let n = 0;\n  for (let v = x; v > 0; v = Math.floor(v / 2)) n += v % 2;\n  return n;\n}",
};
class TypeScript extends Emitter {
  lang = "typescript"; rem = "//"; semi = ";"; INF = "1e9"; INFINITY = "Infinity"; PI = "Math.PI"; tab = "  ";
  constructor(c, d) { super(c, d); this.tab = "  "; }
  chLit(c) { return JSON.stringify(c); }
  opName(op) { return { "==": "===", "!=": "!==" }[op] ?? op; }
  typeName(t) { return { int: "number", float: "number", bool: "boolean", str: "string", ch: "string", void: "void", any: "number" }[t.k] ?? (t.k === "arr" ? `${this.typeName(t.e)}[]` : t.k === "map" ? `Map<${this.typeName(t.a)}, ${this.typeName(t.e)}>` : `Set<${this.typeName(t.e)}>`); }
  at(e) { return `${this.ex(e.expression, 18)}[${this.ex(e.argumentExpression)}]`; }
  len(o) { return [`${this.ex(o, 18)}.${["map", "set"].includes(this.ty(o).k) ? "size" : "length"}`, 18]; }
  idiv(a, b) { return [`Math.floor(${this.ex(a, 12)} / ${this.ex(b, 13)})`, 18]; }
  copy(e) { return `[...${this.ex(e, 18)}]`; }
  lit(v) { return `[${v.join(", ")}]`; }
  fresh(t) { return `new ${t.k === "map" ? `Map<${this.typeName(t.a)}, ${this.typeName(t.e)}>` : `Set<${this.typeName(t.e)}>`}()`; }
  getOr(m, k, d) { return [`${this.ex(m, 18)}.get(${this.ex(k)}) ?? ${this.ex(d, 5)}`, 2.5]; }
  mathCall(m, a) { return [`Math.${m}(${a.map((q) => (ts.isArrowFunction(q) ? "" : this.ex(q))).join(", ")})`, 18]; }
  method(o, m, a) { const bang = ["pop", "shift", "get"].includes(m) ? "!" : ""; return [`${this.ex(o, 18)}.${m}(${a.map((q) => (ts.isArrowFunction(q) ? "" : this.ex(q))).join(", ")})${bang}`, 18]; }
  tool(n, a, e) {
    const x = a.map((q) => (ts.isArrowFunction(q) ? "" : this.ex(q))), hi = (i, p) => this.ex(a[i], p);
    switch (n) {
      case "fill": return [`Array<${this.typeName(this.ty(a[1]))}>(${x[0]}).fill(${x[1]})`, 18];
      case "grid": return [`Array.from({ length: ${x[0]} }, () => Array<${this.typeName(this.ty(a[2]))}>(${x[1]}).fill(${x[2]}))`, 18];
      case "lists": return [`Array.from({ length: ${x[0]} }, ()${this.given ? "" : `: ${this.typeName(this.ty(e).e)}`} => [])`, 18];
      case "range": return [`Array.from({ length: ${x[0]} }, (_, i) => i)`, 18];
      case "copy2": return [`${hi(0, 18)}.map((row) => [...row])`, 18];
      case "chars": return [`[...${x[0]}]`, 18];
      case "text": return [`${hi(0, 18)}.join("")`, 18];
      case "code": return [`${hi(0, 18)}.charCodeAt(0)`, 18];
      case "chr": return [`String.fromCharCode(${x[0]})`, 18];
      case "str": return [`String(${x[0]})`, 18];
      case "sum": return [`${hi(0, 18)}.reduce((s, x) => s + x, 0)`, 18];
      case "maxOf": return [`Math.max(...${x[0]})`, 18];
      case "minOf": return [`Math.min(...${x[0]})`, 18];
      case "keys": return [`[...${hi(0, 18)}.keys()].sort(${this.ty(a[0]).a.k === "int" ? "(x, y) => x - y" : ""})`, 18];
      case "vals": return [`[...${x[0]}].sort(${this.ty(a[0]).e.k === "int" ? "(x, y) => x - y" : ""})`, 18];
      case "mod": return [`((${hi(0, 12)} % ${hi(1, 13)}) + ${hi(1, 11)}) % ${hi(1, 13)}`, 12];
      case "popcount": return [`${this.use("popcount")}(${x[0]})`, 18];
      case "u32": return [`${hi(0, 10)} >>> 0`, 10];
      case "mul32": return [`Math.imul(${x[0]}, ${x[1]}) >>> 0`, 10];
      case "xor32": return [`(${hi(0, 6)} ^ ${hi(1, 7)}) >>> 0`, 10];
      case "rotl32": return [`((${hi(0, 10)} << ${hi(1, 11)}) | (${hi(0, 10)} >>> (32 - ${hi(1, 12)}))) >>> 0`, 10];
      case "nextRand": return [`(${hi(0, 12)} * 16807) % 2147483647`, 12];
      case "sortAsc": return [`${hi(0, 18)}.sort(${["int", "float"].includes(this.ty(a[0]).e.k) ? "(x, y) => x - y" : ""})`, 18];
      case "sortBy": return [`${hi(0, 18)}.sort((x, y) => ${this.keyOf(a, "x")} - ${this.keyOf(a, "y", 12)})`, 18];
    }
    return this.fail(e, "TypeScript にない道具");
  }
  keyOf(a, as, prec = 11) { const p = a[1].parameters[0].name.text; return this.scope(() => { this.env.set(p, this.ty(a[0]).e); const old = this.name; this.name = (n) => (n === p ? as : old.call(this, n)); const s = this.ex(a[1].body, prec); this.name = old; return s; }); }
  let_(n, t, init, isConst) { const vague = this.given && !isPrim(t); return [`${isConst ? "const" : "let"} ${n}${vague ? `: ${this.typeName(t)}` : ""} = ${this.ex(init, 0, t)};`]; }
  unpack(names, init) { return [`const [${names.map((n) => n ?? "").join(", ")}] = ${this.ex(init)};`]; }
  swap(a, b) { return [`[${this.ex(a)}, ${this.ex(b)}] = [${this.ex(b)}, ${this.ex(a)}];`]; }
  forOf(s, ind) {
    const d = s.initializer.declarations[0].name, t = this.ty(s.expression);
    let head;
    if (ts.isArrayBindingPattern(d)) { d.elements.forEach((x) => !ts.isOmittedExpression(x) && this.env.set(x.name.text, t.e.e)); head = `[${d.elements.map((x) => (ts.isOmittedExpression(x) || x.name.text.startsWith("$") ? "" : x.name.text)).join(", ")}]`; } else { this.env.set(d.text, t.k === "str" ? T.ch : t.e); head = d.text; }
    return [`for (const ${head} of ${this.ex(s.expression)}) {`, ...this.nest(s.statement, ind), "}"];
  }
  forLoop(s, ind) { return super.forLoop(s, ind).map((l, i) => (i ? l : l.replace(/^for \(\S+/, "for (let"))); }
  func(f) {
    const copies = this.copied(f).map((n) => { const t = this.env.get(n); return `${this.tab}${n} = ${t.k === "arr" && t.e.k === "arr" ? `${n}.map((row) => [...row])` : t.k === "arr" ? `[...${n}]` : `new ${t.k === "map" ? "Map" : "Set"}(${n})`};`; });
    return [`function ${f.name}(${f.params.map((q) => `${q.name}: ${this.typeName(q.type)}`).join(", ")}): ${this.typeName(f.ret)} {`, ...copies, ...this.body([...f.node.body.statements], 1), "}"];
  }
  wrap(parts) { return [...[...this.helpers].map((h) => TS_HELP[h]), ...parts].join("\n\n"); }
}

// ---------------------------------------------------------------- C++

class Cpp extends Emitter {
  lang = "cpp"; rem = "//"; semi = ";"; INF = "1000000000"; INFINITY = "std::numeric_limits<double>::infinity()"; PI = "std::numbers::pi";
  inc = new Set();
  name(n) { return /^(new|delete|class|struct|union|template|this|auto|register|signed|unsigned|short|long|and|or|not|xor|operator|namespace|using|typename|private|public|friend|inline|export|near|far|small|rand|time|exp|log|y0|y1|j0|j1|std)$/.test(n) ? `${n}_` : n; }
  get I() { return this.big ? "long long" : "int"; }
  typeName(t) {
    if (t.k === "int" || t.k === "any") return this.I;
    const p = { float: "double", bool: "bool", ch: "char", void: "void" }[t.k];
    if (p) return p;
    if (t.k === "str") { this.inc.add("string"); return "std::string"; }
    this.inc.add(t.k === "arr" ? "vector" : t.k);
    return t.k === "arr" ? `std::vector<${this.typeName(t.e)}>` : t.k === "map" ? `std::map<${this.typeName(t.a)}, ${this.typeName(t.e)}>` : `std::set<${this.typeName(t.e)}>`;
  }
  raw(e, want) {
    if (ts.isIdentifier(e) && e.text === "Infinity") this.inc.add("limits");
    if (ts.isPropertyAccessExpression(e) && e.getText() === "Math.PI") this.inc.add("numbers");
    return super.raw(e, want);
  }
  num(e, want) { const s = e.getText(); return want?.k === "float" && !/[.e]/.test(s) ? `${s}.0` : this.big && Number(s) > 2147483647 && !/[.]/.test(s) ? `${s}LL` : s; }
  at(e) { return `${this.ex(e.expression, 18)}[${this.ex(e.argumentExpression)}]`; }
  len(o) { return [`(${this.I})${this.ex(o, 18)}.size()`, 14]; }
  op(op, l, r, a, b, e) {
    if (op === "/" && a.k === "int" && b.k === "int") return ts.isNumericLiteral(r) ? [`${this.ex(l, 12)} / ${this.num(r, T.float)}`, 12] : [`(double)${this.ex(l, 15)} / ${this.ex(r, 13)}`, 12];
    return super.op(op, l, r, a, b, e);
  }
  idiv(a, b) { return [`${this.ex(a, 12)} / ${this.ex(b, 13)}`, 12]; }
  concat(e) { const w = (x, p) => (ts.isStringLiteral(unwrap(x)) ? `std::string(${JSON.stringify(unwrap(x).text)})` : this.ty(x).k === "ch" && this.ty(e.left).k !== "str" ? `std::string(1, ${this.ex(x)})` : this.ex(x, p)); const r = ts.isStringLiteral(unwrap(e.right)) && this.ty(e.left).k === "str" ? JSON.stringify(unwrap(e.right).text) : w(e.right, 12); return [`${w(e.left, 11)} + ${r}`, 11]; }
  copy(e) { return this.ex(e); }
  lit(v, t) { return `${this.typeName(t)}{${v.join(", ")}}`; }
  fresh(t) { return `${this.typeName(t)}{}`; }
  getOr(m, k, d) { return [`${this.ex(m, 18)}.count(${this.ex(k)}) ? ${this.ex(m, 18)}.at(${this.ex(k)}) : ${this.ex(d, 2)}`, 2]; }
  mathCall(m, a, t, at) {
    if (m === "min" || m === "max") {
      this.inc.add("algorithm");
      const plain = at.every((q) => same(q, t)) && !this.big;
      const name = `std::${m}${plain ? "" : `<${this.typeName(t)}>`}`, x = a.map((q) => this.ex(q, 0, t));
      return [a.length > 2 ? `${name}({${x.join(", ")}})` : `${name}(${x.join(", ")})`, 18];
    }
    this.inc.add("cmath");
    const x = a.map((q) => (ts.isArrowFunction(q) ? "" : this.ex(q)));
    if (m === "abs") return [`std::abs(${x[0]})`, 18];
    if (m === "sign") return [`(${this.ex(a[0], 10)} > 0) - (${this.ex(a[0], 10)} < 0)`, 11];
    if (m === "round") return [`(${this.I})std::floor(${this.ex(a[0], 11)} + 0.5)`, 14];
    return ["floor", "ceil", "trunc"].includes(m) ? [`(${this.I})std::${m}(${x[0]})`, 14] : [`std::${m}(${x.join(", ")})`, 18];
  }
  method(o, m, a, t) {
    const s = this.ex(o, 18), x = a.map((q) => this.ex(q, 0, t.k === "map" ? null : t.e));
    if (["slice", "includes", "indexOf"].includes(m) && t.k === "arr" && ts.isCallExpression(unwrap(o))) return this.fail(o, "C++ では、いちど変数に入れてから使う");
    switch (m) {
      case "push": return [`${s}.push_back(${x[0]})`, 18];
      case "splice": return [`${s}.${a[2] ? "insert" : "erase"}(${s}.begin() + ${this.ex(a[0], 12)}${a[2] ? `, ${x[2]}` : ""})`, 18];
      case "slice": return t.k === "str" ? [`${s}.substr(${x[0]}${a[1] ? `, ${this.ex(a[1], 11)} - ${this.ex(a[0], 12)}` : ""})`, 18] : [`${this.typeName(t)}(${s}.begin() + ${this.ex(a[0], 12)}, ${a[1] ? `${s}.begin() + ${this.ex(a[1], 12)}` : `${s}.end()`})`, 18];
      case "includes": if (t.k === "str") return [`${s}.find(${x[0]}) != std::string::npos`, 8]; this.inc.add("algorithm"); return [`std::find(${s}.begin(), ${s}.end(), ${x[0]}) != ${s}.end()`, 8];
      case "indexOf": this.inc.add("algorithm"); return [`(${this.I})(std::find(${s}.begin(), ${s}.end(), ${x[0]}) - ${s}.begin())`, 14];
      case "reverse": this.inc.add("algorithm"); return [`std::reverse(${s}.begin(), ${s}.end())`, 18];
      case "has": return [`${s}.count(${this.ex(a[0])}) > 0`, 9];
      case "get": return [`${s}.at(${this.ex(a[0])})`, 18];
      case "add": return [`${s}.insert(${x[0]})`, 18];
      case "set": return [`${s}[${this.ex(a[0], 0, t.a)}] = ${this.ex(a[1], 0, t.e)}`, 0];
      case "delete": return [`${s}.erase(${this.ex(a[0])})`, 18];
    }
    return this.fail(o, `${m} は文としてだけ使える`);
  }
  /** pop()!・shift()! は、取り出す文と消す文の 2 つになる。 */
  taken(e) { const c = unwrap(e); if (!ts.isCallExpression(c) || !ts.isPropertyAccessExpression(c.expression)) return null; const m = c.expression.name.text; if (m !== "pop" && m !== "shift") return null; const s = this.ex(c.expression.expression, 18); return m === "pop" ? [`${s}.back()`, `${s}.pop_back();`] : [`${s}.front()`, `${s}.erase(${s}.begin());`]; }
  let_(n, t, init) {
    const k = this.taken(init);
    if (k) return [`${this.typeName(t)} ${this.name(n)} = ${k[0]};`, k[1]];
    n = this.name(n);
    if (ts.isArrayLiteralExpression(init) && !init.elements.length || ts.isNewExpression(init)) return [`${this.typeName(t)} ${n};`];
    if (ts.isCallExpression(init) && ts.isIdentifier(init.expression)) {
      const a = init.arguments, q = init.expression.text;
      if (q === "fill") return [`${this.typeName(t)} ${n}(${this.ex(a[0])}, ${this.ex(a[1], 0, t.e)});`];
      if (q === "grid") return [`${this.typeName(t)} ${n}(${this.ex(a[0])}, ${this.typeName(t.e)}(${this.ex(a[1])}, ${this.ex(a[2], 0, t.e.e)}));`];
      if (q === "lists") return [`${this.typeName(t)} ${n}(${this.ex(a[0])});`];
    }
    if (ts.isArrayLiteralExpression(init) && !ts.isSpreadElement(init.elements[0])) return [`${this.typeName(t)} ${n} = ${this.ex(init, 0, t).slice(this.typeName(t).length)};`];
    return [`${this.typeName(t)} ${n} = ${this.ex(init, 0, t)};`];
  }
  assign(l, r) { const k = this.taken(r); return k ? [`${this.ex(l)} = ${k[0]};`, k[1]] : super.assign(l, r); }
  exprStmt(e) { const k = this.taken(e); return k ? [k[1]] : super.exprStmt(e); }
  unpack(names, init, t) { const k = this.taken(init); let s = k ? "" : this.ex(init, 18); const out = [], it = this.item(); if (k || !ts.isIdentifier(unwrap(init))) { out.push(`${this.typeName(t)} ${it} = ${k ? k[0] : s};`); if (k) out.push(k[1]); s = it; } const real = names.map((n, i) => (n ? `${this.name(n)} = ${s}[${i}]` : null)).filter(Boolean); return [...out, `${this.typeName(t.e)} ${real.join(", ")};`]; }
  ex(e, min, want) { if (this.taken(e) && !this.inTaken) { this.inTaken = true; try { return this.fail(e, "pop・shift は、代入か宣言の右辺だけ"); } finally { this.inTaken = false; } } return super.ex(e, min, want); }
  swap(a, b) { this.inc.add("utility"); return [`std::swap(${this.ex(a)}, ${this.ex(b)});`]; }
  tool(n, a, e, want) {
    const x = a.map((q) => (ts.isArrowFunction(q) ? "" : this.ex(q))), hi = (i, p) => this.ex(a[i], p), made = a[0] && unwrap(a[0]);
    let all = `${x[0]}.begin(), ${x[0]}.end()`;
    if (n === "chars" && made && ts.isStringLiteral(made)) {
      if (made.text.length > 12) return this.fail(e, "C++ では、長い文字列は変数に入れてから渡す");
      this.inc.add("vector");
      return [`std::vector<char>{${[...made.text].map((c) => `'${c === "'" || c === "\\" ? "\\" + c : c}'`).join(", ")}}`, 18];
    }
    // 一時的な配列の begin と end は別の物を指すので、もとの配列の範囲で書く
    if (["chars", "text", "sum", "maxOf", "minOf"].includes(n) && ts.isCallExpression(made)) {
      if (!ts.isPropertyAccessExpression(made.expression) || made.expression.name.text !== "slice" || this.ty(made).k !== "arr") return this.fail(e, "C++ では、いちど変数に入れてから渡す");
      if (ts.isCallExpression(unwrap(made.expression.expression))) return this.fail(e, "C++ では、いちど変数に入れてから切り取る");
      const s = this.ex(made.expression.expression, 18), [p, q] = made.arguments;
      all = `${s}.begin() + ${this.ex(p, 12)}, ${q ? `${s}.begin() + ${this.ex(q, 12)}` : `${s}.end()`}`;
    }
    switch (n) {
      case "fill": { const t = want?.k === "arr" ? want : this.ty(e); return [`${this.typeName(t)}(${x[0]}, ${this.ex(a[1], 0, t.e)})`, 18]; }
      case "grid": { const t = want?.k === "arr" ? want : this.ty(e); return [`${this.typeName(t)}(${x[0]}, ${this.typeName(t.e)}(${x[1]}, ${this.ex(a[2], 0, t.e.e)}))`, 18]; }
      case "lists": return [`${this.typeName(want ?? this.ty(e))}(${x[0]})`, 18];
      case "range": return [`${this.use("range")}(${x[0]})`, 18];
      case "copy2": return [x[0], 18];
      case "chars": this.inc.add("vector"); return [`std::vector<char>(${all})`, 18];
      case "text": this.inc.add("string"); return [`std::string(${all})`, 18];
      case "code": return [`(${this.I})${hi(0, 15)}`, 14];
      case "chr": return [`(char)${hi(0, 15)}`, 14];
      case "str": this.inc.add("string"); return this.ty(a[0]).k === "ch" ? [`std::string(1, ${x[0]})`, 18] : this.ty(a[0]).k === "str" ? [x[0], 18] : [`std::to_string(${x[0]})`, 18];
      case "sum": this.inc.add("numeric"); return [`std::accumulate(${all}, ${this.ty(a[0]).e.k === "float" ? "0.0" : this.big ? "0LL" : "0"})`, 18];
      case "maxOf": this.inc.add("algorithm"); return [`*std::max_element(${all})`, 14];
      case "minOf": this.inc.add("algorithm"); return [`*std::min_element(${all})`, 14];
      case "keys": return [`${this.use("keys")}(${x[0]})`, 18];
      case "vals": return [`${this.typeName(this.ty(e))}(${all})`, 18];
      case "mod": if (this.ty(e).k === "float") { this.inc.add("cmath"); return [`std::fmod(std::fmod(${x[0]}, ${x[1]}) + ${hi(1, 12)}, ${x[1]})`, 18]; } return [`(${hi(0, 12)} % ${hi(1, 13)} + ${hi(1, 12)}) % ${hi(1, 13)}`, 12];
      case "popcount": this.inc.add("bit"); return [`std::popcount((unsigned long long)${hi(0, 15)})`, 18];
      case "u32": return [`${hi(0, 8)} & 0xFFFFFFFFLL`, 7];
      case "mul32": return [`(${this.I})((unsigned int)${hi(0, 15)} * (unsigned int)${hi(1, 15)})`, 14];
      case "xor32": return [`${hi(0, 6)} ^ ${hi(1, 7)}`, 6];
      case "rotl32": this.inc.add("bit"); return [`(${this.I})std::rotl((unsigned int)${hi(0, 15)}, (int)${hi(1, 15)})`, 14];
      case "nextRand": return [`${hi(0, 12)} * 16807 % 2147483647`, 12];
      case "sortAsc": this.inc.add("algorithm"); return [`std::sort(${all})`, 18];
      case "sortBy": this.inc.add("algorithm"); return [`std::stable_sort(${all}, [&](const auto& x, const auto& y) { return ${TypeScript.prototype.keyOf.call(this, a, "x", 10)} < ${TypeScript.prototype.keyOf.call(this, a, "y", 10)}; })`, 18];
    }
    return this.fail(e, "C++ にない道具");
  }
  forOf(s, ind) {
    const d = s.initializer.declarations[0].name, t = this.ty(s.expression), src = this.ex(s.expression), e = t.k === "str" ? T.ch : t.e;
    if (ts.isArrayBindingPattern(d)) { const it = this.item(), names = d.elements.map((x) => (ts.isOmittedExpression(x) || x.name.text.startsWith("$") ? null : x.name.text)); d.elements.forEach((x) => !ts.isOmittedExpression(x) && this.env.set(x.name.text, e.e)); return [`for (const auto& ${it} : ${src}) {`, `${this.tab}${this.typeName(e.e)} ${names.map((n, i) => (n ? `${this.name(n)} = ${it}[${i}]` : null)).filter(Boolean).join(", ")};`, ...this.nest(s.statement, ind), "}"]; }
    this.env.set(d.text, e);
    return [`for (${isPrim(e) ? this.typeName(e) : `const ${this.typeName(e)}&`} ${this.name(d.text)} : ${src}) {`, ...this.nest(s.statement, ind), "}"];
  }
  sig(f) { return `${this.typeName(f.ret)} ${f.name}(${f.params.map((p) => (isPrim(p.type) || (this.isMain(f) && f.mut.has(p.name)) || f.reassign?.has(p.name) ? `${this.typeName(p.type)} ${this.name(p.name)}` : f.mut.has(p.name) ? `${this.typeName(p.type)}& ${this.name(p.name)}` : `const ${this.typeName(p.type)}& ${this.name(p.name)}`)).join(", ")})`; }
  func(f) { return [`${this.sig(f)} {`, ...this.body([...f.node.body.statements], 1), "}"]; }
  top(s) { return super.top(s).split("\n").map((l) => `const ${l}`).join("\n"); }
  wrap(parts) {
    const fns = [...this.code.fns.values()], names = fns.map((f) => f.name);
    const early = fns.filter((f, i) => { let hit = false; fns.slice(0, i).forEach((g) => eachLive(g.node.body, (n) => { if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === f.name) hit = true; })); return hit && names.includes(f.name); });
    const help = [];
    if (this.helpers.has("range")) { this.inc.add("vector"); this.inc.add("numeric"); help.push(`// 0, 1, …, n-1\nstd::vector<${this.I}> range(${this.I} n) {\n    std::vector<${this.I}> v(n);\n    std::iota(v.begin(), v.end(), 0);\n    return v;\n}`); }
    if (this.helpers.has("keys")) { this.inc.add("vector"); this.inc.add("map"); help.push("// 小さい順のキー\ntemplate <class K, class V>\nstd::vector<K> keys(const std::map<K, V>& m) {\n    std::vector<K> out;\n    for (const auto& [key, value] : m) out.push_back(key);\n    return out;\n}"); }
    if (early.length) help.push(early.map((f) => this.sig(f) + ";").join("\n"));
    this.includes = [...this.inc].sort();
    return [...(this.includes.length ? [this.includes.map((i) => `#include <${i}>`).join("\n")] : []), ...help, ...parts].join("\n\n");
  }
}

// ---------------------------------------------------------------- C#

class CSharp extends Emitter {
  lang = "csharp"; rem = "//"; semi = ";"; INF = "1_000_000_000"; INFINITY = "double.PositiveInfinity"; PI = "Math.PI";
  get I() { return this.big ? "long" : "int"; }
  name(n) { return /^(in|out|ref|base|lock|params|string|object|is|as|checked|fixed|operator|event|decimal|long|short|byte|new|this|class|struct|delegate|internal|static|using|namespace|default)$/.test(n) ? `@${n}` : n; }
  fnName(n) { return pascal(n); }
  typeName(t) { return { int: this.I, any: this.I, float: "double", bool: "bool", str: "string", ch: "char", void: "void" }[t.k] ?? (t.k === "arr" ? `List<${this.typeName(t.e)}>` : t.k === "map" ? `Dictionary<${this.typeName(t.a)}, ${this.typeName(t.e)}>` : `HashSet<${this.typeName(t.e)}>`); }
  num(e, want) { const s = e.getText(); return want?.k === "float" && !/[.e]/.test(s) ? `${s}.0` : s; }
  ix(e) { return this.big && !ts.isNumericLiteral(e) ? `(int)${this.ex(e, 15)}` : this.ex(e); }
  at(e) { return `${this.ex(e.expression, 18)}[${this.ix(e.argumentExpression)}]`; }
  len(o) { return [`${this.ex(o, 18)}.${this.ty(o).k === "str" ? "Length" : "Count"}`, 18]; }
  op(op, l, r, a, b, e) {
    if (op === "/" && a.k === "int" && b.k === "int") return ts.isNumericLiteral(r) ? [`${this.ex(l, 12)} / ${this.num(r, T.float)}`, 12] : [`(double)${this.ex(l, 15)} / ${this.ex(r, 13)}`, 12];
    if ((op === "<<" || op === ">>") && this.big) return [`${this.ex(l, 10)} ${op} ${this.ix(r)}`, 10];
    if (["<", "<=", ">", ">="].includes(op) && a.k === "str") return [`string.CompareOrdinal(${this.ex(l)}, ${this.ex(r)}) ${op} 0`, 9];
    return super.op(op, l, r, a, b, e);
  }
  concat(e) { const w = (x, p) => (this.ty(x).k === "ch" && this.ty(e.left).k !== "str" ? `${this.ex(x, 18)}.ToString()` : this.ex(x, p)); return [`${w(e.left, 11)} + ${w(e.right, 12)}`, 11]; }
  idiv(a, b) { return [`${this.ex(a, 12)} / ${this.ex(b, 13)}`, 12]; }
  copy(e) { return `new ${this.typeName(this.ty(e))}(${this.ex(e)})`; }
  lit(v, t) { return v.length ? `new ${this.typeName(t)} { ${v.join(", ")} }` : `new ${this.typeName(t)}()`; }
  fresh(t) { return `new ${this.typeName(t)}()`; }
  getOr(m, k, d) { return [`${this.ex(m, 18)}.GetValueOrDefault(${this.ex(k)}, ${this.ex(d)})`, 18]; }
  mathCall(m, a, t) {
    const x = a.map((q) => this.ex(q, 0, m === "min" || m === "max" ? t : null));
    if (m === "min" || m === "max") return [x.reduceRight((r, q) => `Math.${pascal(m)}(${q}, ${r})`), 18];
    if (m === "abs") return [`Math.Abs(${x[0]})`, 18];
    if (m === "sign") return [`Math.Sign(${x[0]})`, 18];
    if (m === "round") return [`(${this.I})Math.Floor(${this.ex(a[0], 11)} + 0.5)`, 14];
    if (m === "hypot") return [`Math.Sqrt(${a.map((q) => `${this.ex(q, 12)} * ${this.ex(q, 13)}`).join(" + ")})`, 18];
    if (["floor", "ceil", "trunc"].includes(m)) return [`(${this.I})Math.${{ floor: "Floor", ceil: "Ceiling", trunc: "Truncate" }[m]}(${x[0]})`, 14];
    return [`Math.${pascal(m)}(${x.join(", ")})`, 18];
  }
  method(o, m, a, t) {
    const s = this.ex(o, 18), x = a.map((q) => this.ex(q, 0, t.k === "map" ? null : t.e));
    switch (m) {
      case "push": return [`${s}.Add(${x[0]})`, 18];
      case "splice": return [a[2] ? `${s}.Insert((int)(${x[0]}), ${x[2]})` : `${s}.RemoveAt((int)(${x[0]}))`, 18];
      case "slice": return t.k === "str" ? [a[1] ? `${s}.Substring(${this.ix(a[0])}, ${this.big ? "(int)(" : ""}${this.ex(a[1], 11)} - ${this.ex(a[0], 12)}${this.big ? ")" : ""})` : `${s}.Substring(${this.ix(a[0])})`, 18] : [`${s}.GetRange(${this.ix(a[0])}, ${this.big ? "(int)(" : ""}${a[1] ? this.ex(a[1], 11) : `${s}.Count`} - ${this.ex(a[0], 12)}${this.big ? ")" : ""})`, 18];
      case "includes": case "has": return [`${s}.${t.k === "map" ? "ContainsKey" : "Contains"}(${this.ex(a[0])})`, 18];
      case "indexOf": return [`${s}.IndexOf(${x[0]})`, 18];
      case "reverse": return [`${s}.Reverse()`, 18];
      case "get": return [`${s}[${this.ex(a[0])}]`, 18];
      case "add": return [`${s}.Add(${x[0]})`, 18];
      case "set": return [`${s}[${this.ex(a[0], 0, t.a)}] = ${this.ex(a[1], 0, t.e)}`, 0];
      case "delete": return [`${s}.Remove(${this.ex(a[0])})`, 18];
    }
    return this.fail(o, `${m} は文としてだけ使える`);
  }
  taken(e) { const c = unwrap(e); if (!ts.isCallExpression(c) || !ts.isPropertyAccessExpression(c.expression)) return null; const m = c.expression.name.text; if (m !== "pop" && m !== "shift") return null; const s = this.ex(c.expression.expression, 18); return m === "pop" ? [`${s}[^1]`, `${s}.RemoveAt(${s}.Count - 1);`] : [`${s}[0]`, `${s}.RemoveAt(0);`]; }
  let_(n, t, init) { const k = this.taken(init); if (k) return [`${this.typeName(t)} ${this.name(n)} = ${k[0]};`, k[1]]; const v = this.ex(init, 0, t); return [`${v.startsWith(`new ${this.typeName(t)}`) ? "var" : this.typeName(t)} ${this.name(n)} = ${v};`]; }
  assign(l, r) { const k = this.taken(r); return k ? [`${this.ex(l)} = ${k[0]};`, k[1]] : super.assign(l, r); }
  exprStmt(e) { const k = this.taken(e); if (k) return [k[1]]; const c = unwrap(e); if (ts.isCallExpression(c) && c.expression.getText() === "sortBy") { const s = this.ex(c.arguments[0]); const p = c.arguments[1].parameters[0].name.text; return this.scope(() => { this.env.set(p, this.ty(c.arguments[0]).e); return [`${s} = ${s}.OrderBy(${p} => ${this.ex(c.arguments[1].body)}).ToList();`]; }); } return super.exprStmt(e); }
  unpack(names, init, t) { const k = this.taken(init); let s = k ? "" : this.ex(init, 18); const out = [], it = this.item(); if (k || !ts.isIdentifier(unwrap(init))) { out.push(`var ${it} = ${k ? k[0] : s};`); if (k) out.push(k[1]); s = it; } return [...out, `${this.typeName(t.e)} ${names.map((n, i) => (n ? `${this.name(n)} = ${s}[${i}]` : null)).filter(Boolean).join(", ")};`]; }
  ex(e, min, want) { return Cpp.prototype.ex.call(this, e, min, want); }
  swap(a, b) { return [`(${this.ex(a)}, ${this.ex(b)}) = (${this.ex(b)}, ${this.ex(a)});`]; }
  tool(n, a, e, want) {
    const x = a.map((q) => (ts.isArrowFunction(q) ? "" : this.ex(q))), hi = (i, p) => this.ex(a[i], p), n0 = () => (this.big ? this.ix(a[0]) : x[0]);
    switch (n) {
      case "fill": { const t = want?.k === "arr" ? want : this.ty(e); return [`Enumerable.Repeat(${t.e.k === "int" && this.big ? "(long)" : ""}${this.ex(a[1], 0, t.e)}, ${n0()}).ToList()`, 18]; }
      case "grid": { const t = want?.k === "arr" ? want : this.ty(e); return [`Enumerable.Range(0, ${n0()}).Select(_ => Enumerable.Repeat(${t.e.e.k === "int" && this.big ? "(long)" : ""}${this.ex(a[2], 0, t.e.e)}, ${this.ix(a[1])}).ToList()).ToList()`, 18]; }
      case "lists": return [`Enumerable.Range(0, ${n0()}).Select(_ => new ${this.typeName((want ?? this.ty(e)).e)}()).ToList()`, 18];
      case "range": return [`Enumerable.Range(0, ${n0()})${this.big ? ".Select(i => (long)i)" : ""}.ToList()`, 18];
      case "copy2": return [`${hi(0, 18)}.Select(row => new ${this.typeName(this.ty(e).e)}(row)).ToList()`, 18];
      case "chars": return [`${hi(0, 18)}.ToList()`, 18];
      case "text": return [`string.Concat(${x[0]})`, 18];
      case "code": return [`(${this.I})${hi(0, 15)}`, 14];
      case "chr": return [`(char)${hi(0, 15)}`, 14];
      case "str": return [`${hi(0, 18)}.ToString()`, 18];
      case "sum": case "maxOf": case "minOf": return [`${hi(0, 18)}.${{ sum: "Sum", maxOf: "Max", minOf: "Min" }[n]}()`, 18];
      case "keys": return [`${hi(0, 18)}.Keys.Order().ToList()`, 18];
      case "vals": return [`${hi(0, 18)}.Order().ToList()`, 18];
      case "mod": return [`(${hi(0, 12)} % ${hi(1, 13)} + ${hi(1, 12)}) % ${hi(1, 13)}`, 12];
      case "popcount": return [`System.Numerics.BitOperations.PopCount((ulong)${hi(0, 15)})`, 18];
      case "u32": return [`${hi(0, 8)} & 0xFFFFFFFFL`, 7];
      case "mul32": return [`(${this.I})((uint)${hi(0, 15)} * (uint)${hi(1, 15)})`, 14];
      case "xor32": return [`${hi(0, 6)} ^ ${hi(1, 7)}`, 6];
      case "rotl32": return [`(${this.I})System.Numerics.BitOperations.RotateLeft((uint)${hi(0, 15)}, (int)${hi(1, 15)})`, 14];
      case "nextRand": return [`${hi(0, 12)} * 16807 % 2147483647`, 12];
      case "sortAsc": return [`${hi(0, 18)}.Sort(${this.ty(a[0]).e.k === "str" ? "string.CompareOrdinal" : ""})`, 18];
    }
    return this.fail(e, "C# にない道具");
  }
  braces(lines) { return lines.flatMap((l) => { const m = l.match(/^(\0?)(\s*)(\} )?(.*) \{$/); if (!m || /^(\0?\s*)(.*\bnew\b.*)$/.test(l) && l.includes("{ ")) return [l]; const [, z, s, end, head] = m; return [...(end ? [`${z}${s}}`] : []), `${z}${s}${head}`, `${z}${s}{`]; }); }
  forOf(s, ind) {
    const d = s.initializer.declarations[0].name, t = this.ty(s.expression), src = this.ex(s.expression), e = t.k === "str" ? T.ch : t.e;
    if (ts.isArrayBindingPattern(d)) { const it = this.item(), names = d.elements.map((x) => (ts.isOmittedExpression(x) || x.name.text.startsWith("$") ? null : x.name.text)); d.elements.forEach((x) => !ts.isOmittedExpression(x) && this.env.set(x.name.text, e.e)); return [`foreach (var ${it} in ${src}) {`, `${this.tab}${this.typeName(e.e)} ${names.map((n, i) => (n ? `${this.name(n)} = ${it}[${i}]` : null)).filter(Boolean).join(", ")};`, ...this.nest(s.statement, ind), "}"]; }
    this.env.set(d.text, e);
    return [`foreach (${this.typeName(e)} ${this.name(d.text)} in ${src}) {`, ...this.nest(s.statement, ind), "}"];
  }
  func(f) {
    const copies = this.copied(f).map((n) => { const t = this.env.get(n); return `${this.tab}${this.name(n)} = ${t.k === "arr" && t.e.k === "arr" ? `${this.name(n)}.Select(row => new ${this.typeName(t.e)}(row)).ToList()` : `new ${this.typeName(t)}(${this.name(n)})`};`; });
    return this.braces([`static ${this.typeName(f.ret)} ${this.fnName(f.name)}(${f.params.map((p) => `${this.typeName(p.type)} ${this.name(p.name)}`).join(", ")}) {`, ...copies, ...this.body([...f.node.body.statements], 1), "}"]);
  }
  top(s) { return super.top(s).split("\n").map((l) => `static readonly ${l.replace(/^var (\S+) = new (.+?>)(\(| \{)/, "$2 $1 = new $2$3")}`).join("\n"); }
  wrap(parts) { return parts.join("\n\n"); }
}

// ---------------------------------------------------------------- Rust

class Rust extends Emitter {
  lang = "rust"; rem = "//"; semi = ";"; INF = "1_000_000_000"; INFINITY = "f64::INFINITY"; PI = "std::f64::consts::PI";
  uses = new Set();
  get I() { return this.big ? "i64" : "i32"; }
  name(n) { const s = snake(n); return /^(fn|in|match|type|ref|move|loop|impl|mod|use|where|box|final|yield|as|dyn|priv|gen|try)$/.test(s) ? `${s}_` : s; }
  fnName(n) { return snake(n); }
  typeName(t) {
    if (t.k === "map") this.uses.add("BTreeMap"); if (t.k === "set") this.uses.add("BTreeSet");
    return { int: this.I, any: this.I, float: "f64", bool: "bool", str: "String", ch: "char", void: "()" }[t.k] ?? (t.k === "arr" ? `Vec<${this.typeName(t.e)}>` : t.k === "map" ? `BTreeMap<${this.typeName(t.a)}, ${this.typeName(t.e)}>` : `BTreeSet<${this.typeName(t.e)}>`);
  }
  num(e, want) { const s = e.getText(); return want?.k === "float" && !/[.e]/.test(s) ? `${s}.0` : s; }
  strLit(s, want) { return want?.k === "str" ? `${JSON.stringify(s)}.to_string()` : JSON.stringify(s); }
  /** 小数が求められている所の整数は、型を直して書く。 */
  raw(e, want) {
    const u = unwrap(e);
    if (want?.k === "float" && !ts.isNumericLiteral(u) && !ts.isArrayLiteralExpression(u) && !ts.isConditionalExpression(u) && this.ty(u).k === "int") {
      if (ts.isPrefixUnaryExpression(u) && ts.isNumericLiteral(u.operand)) return super.raw(u, want);
      return [`${this.ex(u, 14)} as f64`, 13];
    }
    if (want?.k === "str" && this.ty(u).k === "ch") return [`${this.ex(u, 18)}.to_string()`, 18];
    return super.raw(e, want);
  }
  ix(e) { if (ts.isNumericLiteral(e)) return e.text; return `${this.ex(e, 14)} as usize`; }
  at(e) { return this.ty(e.expression).k === "str" ? `${this.ex(e.expression, 18)}.as_bytes()[${this.ix(e.argumentExpression)}] as char` : `${this.ex(e.expression, 18)}[${this.ix(e.argumentExpression)}]`; }
  len(o) { return [`${this.ex(o, 18)}.len() as ${this.I}`, 13]; }
  unary(e, want) { if (e.operator === K.TildeToken) return [`!${this.ex(e.operand, 15)}`, 14]; const op = e.operator === K.ExclamationToken ? "!" : "-"; return [`${op}${this.ex(e.operand, 15, op === "-" ? want : null)}`, 14]; }
  cond(e, want) { return [`if ${this.ex(e.condition)} { ${this.val(e.whenTrue, want)} } else { ${this.val(e.whenFalse, want)} }`, 0]; }
  op(op, l, r, a, b) {
    const p = this.prec[op];
    const pr = { "&": 9, "^": 8, "|": 7, "==": 6, "!=": 6, "<": 6, "<=": 6, ">": 6, ">=": 6, "&&": 4, "||": 3 }[op] ?? p;
    if (op === "&&" || op === "||") return [`${this.ex(l, pr)} ${op} ${this.ex(r, pr + 1)}`, pr];
    if (a.k === "str" && b.k === "str" && CMP.has(op)) { const w = (x) => (ts.isStringLiteral(unwrap(x)) ? JSON.stringify(unwrap(x).text) : `${this.ex(x, 18)}[..]`); const both = !ts.isStringLiteral(unwrap(l)) && !ts.isStringLiteral(unwrap(r)); return [both ? `${w(l)} ${op} ${w(r)}` : ts.isStringLiteral(unwrap(r)) ? `${this.ex(l, 7)} ${op} ${w(r)}` : `${w(l)} ${op} ${this.ex(r, 7)}`, pr]; }
    const f = op === "/" || a.k === "float" || b.k === "float" ? T.float : null;
    let left = this.ex(l, CMP.has(op) ? pr + 1 : pr, f);
    // `x as i32 < y` は型の引数と読まれるので、括弧で囲む
    if ((op === "<" || op === "<<") && / as [a-z0-9]+$/.test(left)) left = `(${left})`;
    return [`${left} ${op} ${this.ex(r, pr + 1, f)}`, pr];
  }
  concat(e) { const parts = []; const walk = (x) => { const u = unwrap(x); if (ts.isBinaryExpression(u) && u.operatorToken.kind === K.PlusToken && this.ty(u).k === "str") { walk(u.left); walk(u.right); } else parts.push(u); }; walk(e); return [`format!("${parts.map((p) => (ts.isStringLiteral(p) ? p.text.replace(/[{}]/g, "$&$&").replace(/"/g, '\\"') : "{}")).join("")}"${parts.filter((p) => !ts.isStringLiteral(p)).map((p) => `, ${this.ex(p)}`).join("")})`, 18]; }
  idiv(a, b) { return [`${this.ex(a, 12)} / ${this.ex(b, 13)}`, 12]; }
  fresh(t) { return t.k === "map" ? (this.uses.add("BTreeMap"), "BTreeMap::new()") : (this.uses.add("BTreeSet"), "BTreeSet::new()"); }
  copy(e) { const s = this.ex(e, 18), u = unwrap(e); return ts.isIdentifier(u) && this.slices.has(u.text) ? `${s}.to_vec()` : `${s}.clone()`; }
  lit(v) { return `vec![${v.join(", ")}]`; }
  // 小数だけの初めの値は、後の .max() や .abs() で型が決まらないので、型を書いておく
  f64(v) { return /^-?\d+\.\d+$/.test(v) ? `${v}_f64` : v; }
  /** 値として渡す。変数や要素の配列・文字列は複製する。 */
  val(e, want) {
    const u = unwrap(e), t = this.ty(u);
    if (!isPrim(t) && (ts.isIdentifier(u) || ts.isElementAccessExpression(u))) {
      if (t.k === "str" && ts.isIdentifier(u) && this.refs.has(u.text)) return `${this.ex(u, 18)}.to_string()`;
      return this.copy(u);
    }
    if (!isPrim(t) && ts.isCallExpression(u) && u.expression.name?.text === "get") return `${this.ex(u, 18)}.clone()`;
    return this.ex(e, 0, want);
  }
  ret(e) { const u = unwrap(e); if (ts.isIdentifier(u) && !isPrim(this.ty(u)) && !this.refs.has(u.text)) return this.ex(u); return this.val(e, this.fn.ret); }
  arg(x, p, f) {
    if (isPrim(p.type)) return this.ex(x, 0, p.type);
    const u = unwrap(x), mut = f.mut.has(p.name) && !this.isMain(f);
    const isRef = ts.isIdentifier(u) && this.refs.has(u.text);
    if (p.type.k === "str" && ts.isStringLiteral(u)) return JSON.stringify(u.text);
    return isRef ? this.ex(u) : `&${mut ? "mut " : ""}${this.ex(x, 15, p.type)}`;
  }
  call(e, want) {
    const f = ts.isIdentifier(e.expression) ? this.code.fns.get(e.expression.text) : null;
    if (!f || this.isMain(f)) return super.call(e, want);
    const taken = e.arguments.filter((_, i) => f.mut.has(f.params[i].name)).map((x) => root(x)), pre = [];
    const args = e.arguments.map((x, i) => {
      const p = f.params[i], text = this.arg(x, p, f);
      let uses = false;
      if (!f.mut.has(p.name) && !ts.isIdentifier(unwrap(x))) each(x, (n) => { if (ts.isIdentifier(n) && taken.includes(n.text)) uses = true; });
      if (!uses) return text;
      const own = this.env.has(p.name) ? `${this.name(p.name)}_now` : this.name(p.name);
      pre.push(`let ${own} = ${isPrim(p.type) ? text : this.val(x, p.type)};`);
      return isPrim(p.type) ? own : `&${own}`;
    });
    const line = `${this.fnName(f.name)}(${args.join(", ")})`;
    if (!pre.length) return [line, 18];
    if (this.pre) { this.pre.push(...pre); return [line, 18]; }
    return [`{ ${pre.join(" ")} ${line} }`, 18];
  }
  /** 文の中の呼び出しなら、取り出した引数を前の行に書く。 */
  before(fn) { const old = this.pre; this.pre = []; const lines = fn(), out = [...this.pre, ...lines]; this.pre = old; return out; }
  exprStmt(e) { return this.before(() => super.exprStmt(e)); }
  decl(d, c) { return this.before(() => super.decl(d, c)); }
  getOr(m, k, d) { return [`${this.ex(m, 18)}.get(${this.key(k)}).cloned().unwrap_or(${this.val(d, this.ty(m).e)})`, 18]; }
  key(k) { const u = unwrap(k); return ts.isStringLiteral(u) && this.ty(u).k === "str" ? JSON.stringify(u.text) : ts.isIdentifier(u) && this.refs.has(u.text) ? this.ex(u) : `&${((s) => (s.endsWith(" as char") ? `(${s})` : s))(this.ex(k, 15))}`; }
  mathCall(m, a, t, at) {
    const o = (x, w) => this.ex(x, 18, w);
    const lit = (x, w) => { const s = this.ex(x, 0, w), u = unwrap(x); return ts.isNumericLiteral(u) || (ts.isPrefixUnaryExpression(u) && ts.isNumericLiteral(u.operand)) ? `${s.startsWith("-") ? `(${s}` : s}${w.k === "float" ? "_f64" : `_${this.I}`}${s.startsWith("-") ? ")" : ""}` : this.ex(x, 18, w); };
    if (m === "min" || m === "max") { const [f, ...r] = a; return [`${lit(f, t)}${r.map((x) => `.${m}(${this.ex(x, 0, t)})`).join("")}`, 18]; }
    if (m === "abs") return [`${lit(a[0], t)}.abs()`, 18];
    if (m === "sign") return at[0].k === "int" ? [`${o(a[0])}.signum()`, 18] : [`${this.use("sign")}(${this.ex(a[0])})`, 18];
    const F = T.float;
    if (m === "round") return [`(${this.ex(a[0], 11, F)} + 0.5).floor() as ${this.I}`, 13];
    if (["floor", "ceil", "trunc"].includes(m)) return [`${lit(a[0], F)}.${m}() as ${this.I}`, 13];
    const name = { log: "ln", pow: "powf" }[m] ?? m;
    return [`${lit(a[0], F)}.${name}(${a.slice(1).map((x) => this.ex(x, 0, F)).join(", ")})`, 18];
  }
  method(o, m, a, t, e) {
    const s = this.ex(o, 18);
    switch (m) {
      case "push": return [`${this.place(o)}.push(${this.val(a[0], t.e)})`, 18];
      case "pop": return [`${this.place(o)}.pop().unwrap()`, 18];
      case "shift": return [`${this.place(o)}.remove(0)`, 18];
      case "splice": return [a[2] ? `${this.place(o)}.insert(${this.ix(a[0])}, ${this.val(a[2], t.e)})` : `${this.place(o)}.remove(${this.ix(a[0])})`, 18];
      case "slice": return [`${s}[${a[0] ? this.ix(a[0]) : ""}..${a[1] ? this.ix(a[1]) : ""}].${t.k === "str" ? "to_string" : "to_vec"}()`, 18];
      case "includes": return t.k === "str" ? [`${s}.contains(${this.ex(a[0])})`, 18] : [`${s}.contains(${this.key(a[0])})`, 18];
      case "indexOf": if (t.k === "str") return [`${s}.find(${this.ex(a[0])}).unwrap() as ${this.I}`, 13]; return [`${s}.iter().position(|v| ${isPrim(t.e ?? T.ch) ? `*v == ${this.ex(a[0], 7)}` : `v == ${this.key(a[0])}`}).unwrap() as ${this.I}`, 13];
      case "reverse": return [`${this.place(o)}.reverse()`, 18];
      case "has": return [`${s}.${t.k === "map" ? "contains_key" : "contains"}(${this.key(a[0])})`, 18];
      case "get": return [`${s}[${this.key(a[0])}]`, 18];
      case "add": return [`${this.place(o)}.insert(${this.val(a[0], t.e)})`, 18];
      case "set": return [`${this.place(o)}.insert(${this.val(a[0], t.a)}, ${this.val(a[1], t.e)})`, 18];
      case "delete": return [`${this.place(o)}.remove(${this.key(a[0])})`, 18];
    }
    return this.fail(e, "Rust にないメソッド");
  }
  /** 書きかえる場所。map の中身は get_mut で取り出す。 */
  place(l) {
    const u = unwrap(l);
    if (ts.isElementAccessExpression(u)) return `${this.place(u.expression)}[${this.ix(u.argumentExpression)}]`;
    if (ts.isCallExpression(u) && u.expression.name?.text === "get") return `${this.place(u.expression.expression)}.get_mut(${this.key(u.arguments[0])}).unwrap()`;
    return this.ex(u, 18);
  }
  tool(n, a, e, want) {
    const hi = (i, p, w) => this.ex(a[i], p, w);
    switch (n) {
      case "fill": { const t = want?.k === "arr" ? want : this.ty(e); return [`vec![${this.f64(this.val(a[1], t.e))}; ${this.ix(a[0])}]`, 18]; }
      case "grid": { const t = want?.k === "arr" ? want : this.ty(e); return [`vec![vec![${this.f64(this.val(a[2], t.e.e))}; ${this.ix(a[1])}]; ${this.ix(a[0])}]`, 18]; }
      case "lists": return [`vec![Vec::new(); ${this.ix(a[0])}]`, 18];
      case "range": return [`(0..${this.ex(a[0], 13)}).collect::<Vec<${this.I}>>()`, 18];
      case "copy2": return [this.copy(a[0]), 18];
      case "chars": return [`${hi(0, 18)}.chars().collect::<Vec<char>>()`, 18];
      case "text": return [`${hi(0, 18)}.iter().collect::<String>()`, 18];
      case "code": return [`${hi(0, 14)} as ${this.I}`, 13];
      case "chr": return [`${hi(0, 14)} as u8 as char`, 13];
      case "str": return [`${hi(0, 18)}.to_string()`, 18];
      case "sum": return [`${hi(0, 18)}.iter().sum::<${this.typeName(this.ty(e))}>()`, 18];
      case "maxOf": return this.ty(e).k === "float" ? [`${hi(0, 18)}.iter().cloned().fold(f64::NEG_INFINITY, f64::max)`, 18] : [`*${hi(0, 18)}.iter().max().unwrap()`, 14];
      case "minOf": return this.ty(e).k === "float" ? [`${hi(0, 18)}.iter().cloned().fold(f64::INFINITY, f64::min)`, 18] : [`*${hi(0, 18)}.iter().min().unwrap()`, 14];
      case "keys": return [`${hi(0, 18)}.keys().cloned().collect::<${this.typeName(this.ty(e))}>()`, 18];
      case "vals": return [`${hi(0, 18)}.iter().cloned().collect::<${this.typeName(this.ty(e))}>()`, 18];
      case "mod": { const t = this.ty(e); return [`${hi(0, 18, t)}.rem_euclid(${this.ex(a[1], 0, t)})`, 18]; }
      case "popcount": return [`(${hi(0, 13)} as ${this.I.replace("i", "u")}).count_ones() as ${this.I}`, 13];
      case "u32": return [`${hi(0, 9)} & 0xFFFF_FFFF`, 9];
      case "mul32": return [`(${hi(0, 14)} as u32).wrapping_mul(${hi(1, 14)} as u32) as ${this.I}`, 13];
      case "xor32": return [`${hi(0, 8)} ^ ${hi(1, 9)}`, 8];
      case "rotl32": return [`(${hi(0, 14)} as u32).rotate_left(${hi(1, 14)} as u32) as ${this.I}`, 13];
      case "nextRand": return [`${hi(0, 12)} * 16807 % 2147483647`, 12];
      case "sortAsc": return this.ty(a[0]).e.k === "float" ? [`${this.place(a[0])}.sort_by(|x, y| x.partial_cmp(y).unwrap())`, 18] : [`${this.place(a[0])}.sort()`, 18];
      case "sortBy": {
        const p = a[1].parameters[0].name.text, et = this.ty(a[0]).e;
        return this.scope(() => {
          this.env.set(p, et);
          if (!isPrim(et)) this.refs.add(p);
          const bar = isPrim(et) ? "&" : "";
          if (this.ty(a[1].body).k !== "float") return [`${this.place(a[0])}.sort_by_key(|${bar}${this.name(p)}| ${this.ex(a[1].body)})`, 18];
          const by = (q) => { const old = this.name; this.name = (z) => (z === p ? q : old.call(this, z)); const r = this.ex(a[1].body, 18); this.name = old; return r; };
          return [`${this.place(a[0])}.sort_by(|${bar}x, ${bar}y| ${by("x")}.partial_cmp(&${by("y")}).unwrap())`, 18];
        });
      }
    }
    return this.fail(e, "Rust にない道具");
  }
  // ---- 文
  mutated(n) {
    if (this.fn === null) return false;
    let hit = false;
    eachLive(this.fn.node.body, (x) => {
      if (ts.isBinaryExpression(x) && x.operatorToken.kind >= K.FirstAssignment && x.operatorToken.kind <= K.LastAssignment) { for (const l of ts.isArrayLiteralExpression(x.left) ? x.left.elements : [x.left]) if (root(l) === n) hit = true; }
      else if ((ts.isPostfixUnaryExpression(x) || ts.isPrefixUnaryExpression(x)) && [K.PlusPlusToken, K.MinusMinusToken].includes(x.operator)) { if (root(x.operand) === n) hit = true; }
      else if (ts.isCallExpression(x)) {
        if (ts.isPropertyAccessExpression(x.expression) && MUTATORS.has(x.expression.name.text) && root(x.expression.expression) === n) hit = true;
        if (ts.isIdentifier(x.expression)) { if (SORTS.has(x.expression.text) && root(x.arguments[0]) === n) hit = true; const g = this.code.fns.get(x.expression.text); if (g) g.params.forEach((p, i) => { if (g.mut.has(p.name) && !this.isMain(g) && root(x.arguments[i]) === n) hit = true; }); }
      }
    });
    return hit;
  }
  let_(n, t, init) { const vague = (ts.isArrayLiteralExpression(init) && !init.elements.length) || ts.isNewExpression(init) || (ts.isCallExpression(init) && ["lists"].includes(init.expression.getText())) || (ts.isArrayLiteralExpression(init) && t.k === "arr" && t.e.k === "arr" && t.e.e.k === "float"); const num = !vague && (t.k === "int" || t.k === "float") && this.mutated(n); this.refs.delete(n); return [`let ${this.mutated(n) ? "mut " : ""}${this.name(n)}${vague || (num && ts.isNumericLiteral(ts.isPrefixUnaryExpression(init) ? init.operand : init)) ? `: ${this.typeName(t)}` : ""} = ${this.val(init, t)};`]; }
  unpack(names, init) { const u = unwrap(init), simple = ts.isIdentifier(u) || ts.isElementAccessExpression(u), s = simple ? this.ex(u, 18) : "item"; const pat = names.map((n) => (n ? `${this.mutated(n) ? "mut " : ""}${this.name(n)}` : null)).filter(Boolean), vals = names.map((n, i) => (n ? `${s}[${i}]${isPrim(this.ty(init).e) ? "" : ".clone()"}` : null)).filter(Boolean); return [...(simple ? [] : [`let item = ${this.ex(init)};`]), pat.length === 1 ? `let ${pat[0]} = ${vals[0]};` : `let (${pat.join(", ")}) = (${vals.join(", ")});`]; }
  step(o, op) { return `${this.place(o)} ${op}= 1;`; }
  assign(l, r) { const u = unwrap(l); if (ts.isIdentifier(u) && this.refs.has(u.text) && !this.fn.mut.has(u.text)) this.fail(l, "引数の配列を入れかえられない"); return super.assign(l, r); }
  compound(op, l, r) {
    if (op === "+" && this.ty(l).k === "str") { const u = unwrap(r); return this.ty(r).k === "ch" ? [`${this.place(l)}.push(${this.ex(r)});`] : [`${this.place(l)}.push_str(${ts.isStringLiteral(u) ? JSON.stringify(u.text) : `&${this.ex(r, 15)}`});`]; }
    return [`${this.place(l)} ${op}= ${this.ex(r, 0, this.ty(l))};`];
  }
  swap(a, b) {
    const x = unwrap(a), y = unwrap(b);
    if (ts.isElementAccessExpression(x) && ts.isElementAccessExpression(y)) {
      if (x.expression.getText() === y.expression.getText()) return [`${this.place(x.expression)}.swap(${this.ix(x.argumentExpression)}, ${this.ix(y.argumentExpression)});`];
      return [`let held = ${this.val(x)};`, `${this.place(x)} = ${this.val(y)};`, `${this.place(y)} = held;`];
    }
    return [`std::mem::swap(&mut ${this.place(x)}, &mut ${this.place(y)});`];
  }
  whileHead(c) { this.pre = null; return c.kind === K.TrueKeyword ? "loop {" : `while ${this.ex(c)} {`; }
  ifs(s, ind) { return super.ifs(s, ind).map((l) => (/^(if|\} else if) \(/.test(l) ? l.replace(/^(if|\} else if) \((.*)\) \{$/, "$1 $2 {") : l)); }
  forOf(s, ind) {
    const d = s.initializer.declarations[0].name, t = this.ty(s.expression), u = unwrap(s.expression), e = t.k === "str" ? T.ch : t.e;
    const got = ts.isCallExpression(u) && u.expression.name?.text === "get", place = ts.isIdentifier(u) || ts.isElementAccessExpression(u) || got;
    let changed = false;
    const r = root(u);
    eachLive(s.statement, (n) => { if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && MUTATORS.has(n.expression.name.text) && root(n.expression.expression) === r) changed = true; if (ts.isBinaryExpression(n) && n.operatorToken.kind === K.EqualsToken && root(n.left) === r) changed = true; });
    const src = t.k === "str" ? `${this.ex(u, 18)}.chars()` : !place ? this.ex(u) : changed ? (got ? `${this.ex(u, 18)}.clone()` : this.copy(u)) : ts.isIdentifier(u) && this.refs.has(u.text) ? this.ex(u) : `&${this.ex(u, 15)}`;
    const owned = t.k === "str" || !place || changed;
    if (ts.isArrayBindingPattern(d)) { const names = d.elements.map((x) => (ts.isOmittedExpression(x) || x.name.text.startsWith("$") ? null : x.name.text)); d.elements.forEach((x) => !ts.isOmittedExpression(x) && this.env.set(x.name.text, e.e)); const pat = names.map((n) => (n ? this.name(n) : null)).filter(Boolean), v = names.map((n, i) => (n ? `item[${i}]${isPrim(e.e) ? "" : ".clone()"}` : null)).filter(Boolean); return [`for item in ${src} {`, `${this.tab}let ${pat.length > 1 ? `(${pat.join(", ")})` : pat[0]} = ${v.length > 1 ? `(${v.join(", ")})` : v[0]};`, ...this.nest(s.statement, ind), "}"]; }
    this.env.set(d.text, e);
    const keep = this.refs;
    if (!isPrim(e) && !owned) this.refs = new Set([...keep, d.text]);
    const mut = isPrim(e) && !(s.initializer.flags & ts.NodeFlags.Const) && this.mutated(d.text) ? "mut " : "";
    const out = [`for ${isPrim(e) && !owned ? "&" : ""}${mut}${this.name(d.text)} in ${src} {`, ...this.nest(s.statement, ind), "}"];
    this.refs = keep;
    return out;
  }
  forLoop(s, ind) {
    const c = this.counted(s);
    if (!c) return this.openLoop(s, ind);
    this.env.set(c.v, T.int);
    const p = (e) => this.ex(e, 10);
    let r;
    if (!c.down) r = `${p(c.from)}..${c.op === "<=" ? "=" : ""}${p(c.to)}`;
    else r = c.op === ">=" ? `${p(c.to)}..=${p(c.from)}` : `${this.ex(c.to, 11)} + 1..=${p(c.from)}`;
    r = r.replace(/(-?\d+) \+ 1\.\./, (_, n) => `${Number(n) + 1}..`);
    if (c.down) r = `(${r}).rev()`;
    if (c.by) r = `${c.down ? r : `(${r})`}.step_by(${this.ix(c.by)})`;
    return [`for ${this.name(c.v)} in ${r} {`, ...this.nest(s.statement, ind), "}"];
  }
  func(f) {
    this.slices = new Set(f.params.filter((p) => p.type.k === "arr" && (!f.mut.has(p.name))).map((p) => p.name));
    const copies = this.copied(f), lines = [];
    const ps = f.params.map((p) => {
      const n = this.name(p.name), again = f.reassign?.has(p.name);
      if (isPrim(p.type)) return `${this.mutated(p.name) ? "mut " : ""}${n}: ${this.typeName(p.type)}`;
      if (p.type.k === "str") { if (this.mutated(p.name)) { lines.push(`let mut ${n} = ${n}.to_string();`); this.refs.delete(p.name); } return `${n}: &str`; }
      const T0 = p.type.k === "arr" ? `[${this.typeName(p.type.e)}]` : this.typeName(p.type);
      if (copies.includes(p.name) || again) { lines.push(`let mut ${n} = ${n}.${p.type.k === "arr" ? "to_vec" : "clone"}();`); this.refs.delete(p.name); this.slices.delete(p.name); return `${n}: &${T0}`; }
      if (f.mut.has(p.name)) return `${n}: &mut ${this.typeName(p.type)}`;
      return `${n}: &${T0}`;
    });
    return [`fn ${this.fnName(f.name)}(${ps.join(", ")})${f.ret.k === "void" ? "" : ` -> ${this.typeName(f.ret)}`} {`, ...lines.map((l) => this.tab + l), ...this.tail(this.body([...f.node.body.statements], 1)), "}"];
  }
  /** 最後の return は、式だけにする。 */
  tail(lines) { const last = lines.at(-1); const m = last?.match(/^(    )return (.*);$/); return m ? [...lines.slice(0, -1), m[1] + m[2]] : lines; }
  top(s) {
    return s.declarationList.declarations.map((d) => {
      const t = parseType(d.type) ?? this.ty(d.initializer), n = d.name.text;
      this.env.set(n, t);
      const type = (q) => (q.k === "arr" ? `&[${type(q.e)}]` : q.k === "str" ? "&str" : this.typeName(q));
      const lit = (e, q) => { const u = unwrap(e); return ts.isArrayLiteralExpression(u) ? `&[${u.elements.map((x) => lit(x, q.e)).join(", ")}]` : ts.isStringLiteral(u) && q.k === "str" ? JSON.stringify(u.text) : this.ex(u, 0, q); };
      if (t.k === "arr") (this.fixed ??= new Set()).add(n);
      return `const ${this.name(n)}: ${type(t)} = ${lit(d.initializer, t)};`;
    }).join("\n");
  }
  emit() { this.refs = new Set(); this.slices = new Set(); return super.emit(); }
  wrap(parts) { const help = this.helpers.has("sign") ? ["fn sign(x: f64) -> i32 {\n    (x > 0.0) as i32 - (x < 0.0) as i32\n}"] : []; return [...(this.uses.size ? [`use std::collections::${this.uses.size > 1 ? `{${[...this.uses].sort().join(", ")}}` : [...this.uses][0]};`] : []), ...help, ...parts].join("\n\n"); }
}

export const LANGS = { python: Python, typescript: TypeScript, cpp: Cpp, rust: Rust, csharp: CSharp };

/** C# では、内側の範囲で外側と同じ変数名を使えない。内側の名前に番号を付けて、読みかえた元のコードを返す。 */
function renameInner(source) {
  const sf = ts.createSourceFile("card.ts", source, ts.ScriptTarget.Latest, true), edits = [];
  const taken = new Set();
  each(sf, (n) => { if (ts.isIdentifier(n)) taken.add(n.text); });
  const names = (list) => list.declarations.flatMap((d) => (ts.isIdentifier(d.name) ? [d.name.text] : d.name.elements.filter(ts.isBindingElement).map((e) => e.name.text)));
  const own = (n) => {
    if (ts.isFunctionDeclaration(n) || ts.isArrowFunction(n)) return n.parameters.filter((p) => ts.isIdentifier(p.name)).map((p) => p.name.text);
    if ((ts.isForStatement(n) || ts.isForOfStatement(n)) && n.initializer && ts.isVariableDeclarationList(n.initializer)) return names(n.initializer);
    if (ts.isBlock(n)) return n.statements.filter((s) => ts.isVariableStatement(s) && alive(s)).flatMap((s) => names(s.declarationList));
    return [];
  };
  const visit = (n, outer, map) => {
    if (ts.isStatement(n) && !alive(n)) return;
    if (ts.isIdentifier(n)) {
      const isProperty = (ts.isPropertyAccessExpression(n.parent) || ts.isPropertyAssignment(n.parent)) && n.parent.name === n;
      if (map.has(n.text) && !isProperty) edits.push([n.getStart(sf), n.end, map.get(n.text)]);
      return;
    }
    const mine = own(n);
    if (mine.length) {
      map = new Map(map);
      for (const v of mine) {
        map.delete(v);
        if (!outer.has(v)) continue;
        let k = 2;
        while (taken.has(`${v}${k}`)) k++;
        map.set(v, `${v}${k}`);
      }
      outer = new Set([...outer, ...mine]);
    }
    ts.forEachChild(n, (c) => visit(c, outer, map));
  };
  visit(sf, new Set(), new Map());
  return edits.sort((x, y) => y[0] - x[0]).reduce((t, [from, to, v]) => t.slice(0, from) + v + t.slice(to), source);
}

/** card は { id, main(関数の名前), big }。各言語の実装例と、動かして比べるための材料を返す。 */
export function transpile(card, source) {
  const code = readCode(source), out = {};
  if (!code.fns.has(card.main)) throw new Error(`${card.id}: ${card.main} がない`);
  for (const [lang, Cls] of Object.entries(LANGS)) {
    const em = new Cls(card, lang === "csharp" ? readCode(renameInner(source)) : code);
    out[lang] = { code: em.emit(), em };
  }
  return { langs: out, main: code.fns.get(card.main) };
}

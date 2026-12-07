// Safe, zero-dependency in-browser Python subset interpreter for educational coding & test cases.

export interface PythonTestResult {
  passed: boolean;
  actual: unknown;
  error?: string;
}

export interface PythonRunResult {
  success: boolean;
  stdout: string;
  stderr: string;
  testResults?: PythonTestResult[];
}

type TokenType =
  | 'NEWLINE'
  | 'INDENT'
  | 'DEDENT'
  | 'NUMBER'
  | 'STRING'
  | 'FSTRING'
  | 'IDENT'
  | 'OP'
  | 'PUNC'
  | 'EOF';

interface Token {
  type: TokenType;
  value: string;
  line: number;
}

class PyRuntimeError extends Error {
  line: number;
  constructor(message: string, line = 1) {
    super(`Line ${line}: ${message}`);
    this.line = line;
  }
}

class ReturnSignal {
  value: unknown;
  constructor(value: unknown) {
    this.value = value;
  }
}
class BreakSignal {}
class ContinueSignal {}

const KEYWORDS = new Set([
  'def',
  'return',
  'if',
  'elif',
  'else',
  'for',
  'in',
  'while',
  'break',
  'continue',
  'pass',
  'and',
  'or',
  'not',
  'is',
  'True',
  'False',
  'None',
]);

function tokenize(source: string): Token[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const tokens: Token[] = [];
  const indentStack: number[] = [0];

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const rawLine = lines[lineIdx];
    const lineNum = lineIdx + 1;

    // Count leading spaces (convert tabs to 4 spaces)
    let pos = 0;
    let indent = 0;
    while (pos < rawLine.length && (rawLine[pos] === ' ' || rawLine[pos] === '\t')) {
      indent += rawLine[pos] === '\t' ? 4 : 1;
      pos += 1;
    }

    // Skip blank lines or comment-only lines
    if (pos >= rawLine.length || rawLine[pos] === '#') {
      continue;
    }

    const prevIndent = indentStack[indentStack.length - 1];
    if (indent > prevIndent) {
      indentStack.push(indent);
      tokens.push({ type: 'INDENT', value: '', line: lineNum });
    } else if (indent < prevIndent) {
      while (indentStack.length > 1 && indent < indentStack[indentStack.length - 1]) {
        indentStack.pop();
        tokens.push({ type: 'DEDENT', value: '', line: lineNum });
      }
      if (indent !== indentStack[indentStack.length - 1]) {
        throw new PyRuntimeError('IndentationError: unindent does not match outer indentation level', lineNum);
      }
    }

    // Scan tokens on this line
    while (pos < rawLine.length) {
      const ch = rawLine[pos];
      if (ch === ' ' || ch === '\t') {
        pos += 1;
        continue;
      }
      if (ch === '#') {
        break;
      }

      // f-string or regular string
      const isFString = (ch === 'f' || ch === 'F') && (rawLine[pos + 1] === '"' || rawLine[pos + 1] === "'");
      if (isFString || ch === '"' || ch === "'") {
        const quote = isFString ? rawLine[pos + 1] : ch;
        pos += isFString ? 2 : 1;
        let strVal = '';
        let closed = false;
        while (pos < rawLine.length) {
          const c = rawLine[pos];
          if (c === '\\' && pos + 1 < rawLine.length) {
            const nxt = rawLine[pos + 1];
            if (nxt === 'n') strVal += '\n';
            else if (nxt === 't') strVal += '\t';
            else strVal += nxt;
            pos += 2;
            continue;
          }
          if (c === quote) {
            pos += 1;
            closed = true;
            break;
          }
          strVal += c;
          pos += 1;
        }
        if (!closed) {
          throw new PyRuntimeError('SyntaxError: unterminated string literal', lineNum);
        }
        tokens.push({
          type: isFString ? 'FSTRING' : 'STRING',
          value: strVal,
          line: lineNum,
        });
        continue;
      }

      // Numbers
      if (/\d/.test(ch)) {
        let numStr = '';
        while (pos < rawLine.length && /[\d.]/.test(rawLine[pos])) {
          numStr += rawLine[pos++];
        }
        tokens.push({ type: 'NUMBER', value: numStr, line: lineNum });
        continue;
      }

      // Identifiers / Keywords
      if (/[A-Za-z_]/.test(ch)) {
        let ident = '';
        while (pos < rawLine.length && /[A-Za-z0-9_]/.test(rawLine[pos])) {
          ident += rawLine[pos++];
        }
        tokens.push({ type: 'IDENT', value: ident, line: lineNum });
        continue;
      }

      // Two-char operators
      const two = rawLine.slice(pos, pos + 2);
      if (['==', '!=', '<=', '>=', '//', '**', '+=', '-=', '*=', '/=', '%='].includes(two)) {
        tokens.push({ type: 'OP', value: two, line: lineNum });
        pos += 2;
        continue;
      }

      if ('+-*/%<>='.includes(ch)) {
        tokens.push({ type: 'OP', value: ch, line: lineNum });
        pos += 1;
        continue;
      }

      if ('()[]{}:,.'.includes(ch)) {
        tokens.push({ type: 'PUNC', value: ch, line: lineNum });
        pos += 1;
        continue;
      }

      throw new PyRuntimeError(`SyntaxError: unexpected character '${ch}'`, lineNum);
    }

    tokens.push({ type: 'NEWLINE', value: '\n', line: lineNum });
  }

  while (indentStack.length > 1) {
    indentStack.pop();
    tokens.push({ type: 'DEDENT', value: '', line: lines.length });
  }
  tokens.push({ type: 'EOF', value: '', line: lines.length });
  return tokens;
}

// AST nodes
type Expr =
  | { kind: 'lit'; value: unknown; line: number }
  | { kind: 'fstring'; template: string; line: number }
  | { kind: 'var'; name: string; line: number }
  | { kind: 'list'; items: Expr[]; line: number }
  | { kind: 'tuple'; items: Expr[]; line: number }
  | { kind: 'dict'; entries: [Expr, Expr][]; line: number }
  | { kind: 'unary'; op: string; expr: Expr; line: number }
  | { kind: 'bin'; op: string; left: Expr; right: Expr; line: number }
  | { kind: 'ternary'; cond: Expr; ifTrue: Expr; ifFalse: Expr; line: number }
  | { kind: 'call'; callee: Expr; args: Expr[]; kwargs: Record<string, Expr>; line: number }
  | { kind: 'attr'; obj: Expr; name: string; line: number }
  | { kind: 'index'; obj: Expr; index: Expr; line: number }
  | { kind: 'slice'; obj: Expr; start: Expr | null; end: Expr | null; step: Expr | null; line: number };

type Stmt =
  | { kind: 'expr'; expr: Expr; line: number }
  | { kind: 'assign'; target: Expr; value: Expr; op: string; line: number }
  | { kind: 'return'; value: Expr | null; line: number }
  | { kind: 'break'; line: number }
  | { kind: 'continue'; line: number }
  | { kind: 'pass'; line: number }
  | { kind: 'if'; branches: { cond: Expr | null; body: Stmt[] }[]; line: number }
  | { kind: 'while'; cond: Expr; body: Stmt[]; line: number }
  | { kind: 'for'; targets: string[]; iter: Expr; body: Stmt[]; line: number }
  | { kind: 'def'; name: string; params: { name: string; defaultVal: Expr | null }[]; body: Stmt[]; line: number };

class Parser {
  private tokens: Token[];
  private pos = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(offset = 0): Token {
    return this.tokens[this.pos + offset] ?? this.tokens[this.tokens.length - 1];
  }

  private advance(): Token {
    const t = this.peek();
    this.pos += 1;
    return t;
  }

  private match(type: TokenType, value?: string): boolean {
    const t = this.peek();
    if (t.type !== type) return false;
    if (value !== undefined && t.value !== value) return false;
    this.pos += 1;
    return true;
  }

  private expect(type: TokenType, value?: string): Token {
    const t = this.peek();
    if (t.type !== type || (value !== undefined && t.value !== value)) {
      throw new PyRuntimeError(
        `SyntaxError: expected ${value ?? type}, got '${t.value || t.type}'`,
        t.line
      );
    }
    this.pos += 1;
    return t;
  }

  parseProgram(): Stmt[] {
    const stmts: Stmt[] = [];
    while (this.peek().type !== 'EOF') {
      if (this.match('NEWLINE')) continue;
      stmts.push(this.parseStmt());
    }
    return stmts;
  }

  private parseBlock(): Stmt[] {
    this.expect('PUNC', ':');
    if (this.peek().type !== 'NEWLINE') {
      // Single-line suite e.g. `if x: return True`
      const single = this.parseSimpleStmt();
      return [single];
    }
    this.expect('NEWLINE');
    this.expect('INDENT');
    const stmts: Stmt[] = [];
    while (this.peek().type !== 'DEDENT' && this.peek().type !== 'EOF') {
      if (this.match('NEWLINE')) continue;
      stmts.push(this.parseStmt());
    }
    this.match('DEDENT');
    return stmts;
  }

  private parseStmt(): Stmt {
    const t = this.peek();
    if (t.type === 'IDENT') {
      if (t.value === 'def') return this.parseDef();
      if (t.value === 'if') return this.parseIf();
      if (t.value === 'while') return this.parseWhile();
      if (t.value === 'for') return this.parseFor();
    }
    return this.parseSimpleStmt();
  }

  private parseSimpleStmt(): Stmt {
    const t = this.peek();
    let stmt: Stmt;
    if (t.type === 'IDENT' && t.value === 'return') {
      this.advance();
      const val =
        this.peek().type === 'NEWLINE' || this.peek().type === 'EOF'
          ? null
          : this.parseTupleOrExpr();
      stmt = { kind: 'return', value: val, line: t.line };
    } else if (t.type === 'IDENT' && t.value === 'break') {
      this.advance();
      stmt = { kind: 'break', line: t.line };
    } else if (t.type === 'IDENT' && t.value === 'continue') {
      this.advance();
      stmt = { kind: 'continue', line: t.line };
    } else if (t.type === 'IDENT' && t.value === 'pass') {
      this.advance();
      stmt = { kind: 'pass', line: t.line };
    } else {
      const expr = this.parseTupleOrExpr();
      const opTok = this.peek();
      if (
        opTok.type === 'OP' &&
        ['=', '+=', '-=', '*=', '/=', '%=', '//='].includes(opTok.value)
      ) {
        this.advance();
        const value = this.parseTupleOrExpr();
        stmt = { kind: 'assign', target: expr, value, op: opTok.value, line: t.line };
      } else {
        stmt = { kind: 'expr', expr, line: t.line };
      }
    }
    if (this.peek().type === 'NEWLINE') this.advance();
    return stmt;
  }

  private parseDef(): Stmt {
    const start = this.expect('IDENT', 'def');
    const name = this.expect('IDENT').value;
    this.expect('PUNC', '(');
    const params: { name: string; defaultVal: Expr | null }[] = [];
    while (!this.match('PUNC', ')')) {
      const pName = this.expect('IDENT').value;
      if (this.match('PUNC', ':')) {
        // Optional type annotation: skip until ',' or '=' or ')'
        this.parseExpr();
      }
      let defaultVal: Expr | null = null;
      if (this.match('OP', '=')) {
        defaultVal = this.parseExpr();
      }
      params.push({ name: pName, defaultVal });
      if (!this.match('PUNC', ',')) {
        this.expect('PUNC', ')');
        break;
      }
    }
    if (this.match('OP', '-')) {
      // Optional `-> ReturnType` hint
      if (this.match('OP', '>')) {
        this.parseExpr();
      }
    }
    const body = this.parseBlock();
    return { kind: 'def', name, params, body, line: start.line };
  }

  private parseIf(): Stmt {
    const start = this.expect('IDENT', 'if');
    const branches: { cond: Expr | null; body: Stmt[] }[] = [];
    const firstCond = this.parseExpr();
    const firstBody = this.parseBlock();
    branches.push({ cond: firstCond, body: firstBody });

    while (this.peek().type === 'IDENT' && this.peek().value === 'elif') {
      this.advance();
      const cond = this.parseExpr();
      const body = this.parseBlock();
      branches.push({ cond, body });
    }
    if (this.peek().type === 'IDENT' && this.peek().value === 'else') {
      this.advance();
      const body = this.parseBlock();
      branches.push({ cond: null, body });
    }
    return { kind: 'if', branches, line: start.line };
  }

  private parseWhile(): Stmt {
    const start = this.expect('IDENT', 'while');
    const cond = this.parseExpr();
    const body = this.parseBlock();
    return { kind: 'while', cond, body, line: start.line };
  }

  private parseFor(): Stmt {
    const start = this.expect('IDENT', 'for');
    const targets: string[] = [this.expect('IDENT').value];
    while (this.match('PUNC', ',')) {
      targets.push(this.expect('IDENT').value);
    }
    this.expect('IDENT', 'in');
    const iter = this.parseExpr();
    const body = this.parseBlock();
    return { kind: 'for', targets, iter, body, line: start.line };
  }

  private parseTupleOrExpr(): Expr {
    const first = this.parseExpr();
    if (this.peek().type === 'PUNC' && this.peek().value === ',') {
      const items: Expr[] = [first];
      while (this.match('PUNC', ',')) {
        if (
          this.peek().type === 'NEWLINE' ||
          this.peek().type === 'EOF' ||
          this.peek().type === 'OP'
        ) {
          break;
        }
        items.push(this.parseExpr());
      }
      return { kind: 'tuple', items, line: first.line };
    }
    return first;
  }

  private parseExpr(): Expr {
    const expr = this.parseOr();
    if (this.peek().type === 'IDENT' && this.peek().value === 'if') {
      this.advance();
      const cond = this.parseOr();
      this.expect('IDENT', 'else');
      const ifFalse = this.parseExpr();
      return { kind: 'ternary', cond, ifTrue: expr, ifFalse, line: expr.line };
    }
    return expr;
  }

  private parseOr(): Expr {
    let left = this.parseAnd();
    while (this.peek().type === 'IDENT' && this.peek().value === 'or') {
      const op = this.advance();
      left = { kind: 'bin', op: 'or', left, right: this.parseAnd(), line: op.line };
    }
    return left;
  }

  private parseAnd(): Expr {
    let left = this.parseNot();
    while (this.peek().type === 'IDENT' && this.peek().value === 'and') {
      const op = this.advance();
      left = { kind: 'bin', op: 'and', left, right: this.parseNot(), line: op.line };
    }
    return left;
  }

  private parseNot(): Expr {
    if (this.peek().type === 'IDENT' && this.peek().value === 'not') {
      const op = this.advance();
      return { kind: 'unary', op: 'not', expr: this.parseNot(), line: op.line };
    }
    return this.parseCmp();
  }

  private parseCmp(): Expr {
    let left = this.parseAdd();
    while (true) {
      const t = this.peek();
      if (t.type === 'OP' && ['==', '!=', '<', '<=', '>', '>='].includes(t.value)) {
        this.advance();
        left = { kind: 'bin', op: t.value, left, right: this.parseAdd(), line: t.line };
      } else if (t.type === 'IDENT' && t.value === 'in') {
        this.advance();
        left = { kind: 'bin', op: 'in', left, right: this.parseAdd(), line: t.line };
      } else if (
        t.type === 'IDENT' &&
        t.value === 'not' &&
        this.peek(1).type === 'IDENT' &&
        this.peek(1).value === 'in'
      ) {
        this.advance();
        this.advance();
        left = { kind: 'bin', op: 'not in', left, right: this.parseAdd(), line: t.line };
      } else if (t.type === 'IDENT' && t.value === 'is') {
        this.advance();
        if (this.peek().type === 'IDENT' && this.peek().value === 'not') {
          this.advance();
          left = { kind: 'bin', op: 'is not', left, right: this.parseAdd(), line: t.line };
        } else {
          left = { kind: 'bin', op: 'is', left, right: this.parseAdd(), line: t.line };
        }
      } else {
        break;
      }
    }
    return left;
  }

  private parseAdd(): Expr {
    let left = this.parseMul();
    while (this.peek().type === 'OP' && ['+', '-'].includes(this.peek().value)) {
      const op = this.advance();
      left = { kind: 'bin', op: op.value, left, right: this.parseMul(), line: op.line };
    }
    return left;
  }

  private parseMul(): Expr {
    let left = this.parseUnary();
    while (this.peek().type === 'OP' && ['*', '/', '//', '%'].includes(this.peek().value)) {
      const op = this.advance();
      left = { kind: 'bin', op: op.value, left, right: this.parseUnary(), line: op.line };
    }
    return left;
  }

  private parseUnary(): Expr {
    const t = this.peek();
    if (t.type === 'OP' && (t.value === '-' || t.value === '+')) {
      this.advance();
      return { kind: 'unary', op: t.value, expr: this.parseUnary(), line: t.line };
    }
    return this.parsePower();
  }

  private parsePower(): Expr {
    const base = this.parsePostfix();
    if (this.peek().type === 'OP' && this.peek().value === '**') {
      const op = this.advance();
      return { kind: 'bin', op: '**', left: base, right: this.parseUnary(), line: op.line };
    }
    return base;
  }

  private parsePostfix(): Expr {
    let expr = this.parsePrimary();
    while (true) {
      if (this.match('PUNC', '(')) {
        const args: Expr[] = [];
        const kwargs: Record<string, Expr> = {};
        while (!this.match('PUNC', ')')) {
          if (
            this.peek().type === 'IDENT' &&
            this.peek(1).type === 'OP' &&
            this.peek(1).value === '='
          ) {
            const key = this.advance().value;
            this.advance();
            kwargs[key] = this.parseExpr();
          } else {
            args.push(this.parseExpr());
          }
          if (!this.match('PUNC', ',')) {
            this.expect('PUNC', ')');
            break;
          }
        }
        expr = { kind: 'call', callee: expr, args, kwargs, line: expr.line };
      } else if (this.match('PUNC', '.')) {
        const name = this.expect('IDENT').value;
        expr = { kind: 'attr', obj: expr, name, line: expr.line };
      } else if (this.match('PUNC', '[')) {
        let start: Expr | null = null;
        if (!this.match('PUNC', ':')) {
          start = this.parseExpr();
          if (!this.match('PUNC', ':')) {
            this.expect('PUNC', ']');
            expr = { kind: 'index', obj: expr, index: start, line: expr.line };
            continue;
          }
        }
        let end: Expr | null = null;
        if (this.peek().type !== 'PUNC' || (this.peek().value !== ':' && this.peek().value !== ']')) {
          end = this.parseExpr();
        }
        let step: Expr | null = null;
        if (this.match('PUNC', ':')) {
          if (this.peek().type !== 'PUNC' || this.peek().value !== ']') {
            step = this.parseExpr();
          }
        }
        this.expect('PUNC', ']');
        expr = { kind: 'slice', obj: expr, start, end, step, line: expr.line };
      } else {
        break;
      }
    }
    return expr;
  }

  private parsePrimary(): Expr {
    const t = this.peek();
    if (t.type === 'NUMBER') {
      this.advance();
      const val = t.value.includes('.') ? parseFloat(t.value) : parseInt(t.value, 10);
      return { kind: 'lit', value: val, line: t.line };
    }
    if (t.type === 'STRING') {
      this.advance();
      return { kind: 'lit', value: t.value, line: t.line };
    }
    if (t.type === 'FSTRING') {
      this.advance();
      return { kind: 'fstring', template: t.value, line: t.line };
    }
    if (t.type === 'IDENT') {
      this.advance();
      if (t.value === 'True') return { kind: 'lit', value: true, line: t.line };
      if (t.value === 'False') return { kind: 'lit', value: false, line: t.line };
      if (t.value === 'None') return { kind: 'lit', value: null, line: t.line };
      if (KEYWORDS.has(t.value)) {
        throw new PyRuntimeError(`SyntaxError: unexpected keyword '${t.value}'`, t.line);
      }
      return { kind: 'var', name: t.value, line: t.line };
    }
    if (this.match('PUNC', '(')) {
      if (this.match('PUNC', ')')) {
        return { kind: 'tuple', items: [], line: t.line };
      }
      const first = this.parseExpr();
      if (this.match('PUNC', ',')) {
        const items: Expr[] = [first];
        while (!this.match('PUNC', ')')) {
          items.push(this.parseExpr());
          if (!this.match('PUNC', ',')) {
            this.expect('PUNC', ')');
            break;
          }
        }
        return { kind: 'tuple', items, line: t.line };
      }
      this.expect('PUNC', ')');
      return first;
    }
    if (this.match('PUNC', '[')) {
      const items: Expr[] = [];
      while (!this.match('PUNC', ']')) {
        items.push(this.parseExpr());
        if (!this.match('PUNC', ',')) {
          this.expect('PUNC', ']');
          break;
        }
      }
      return { kind: 'list', items, line: t.line };
    }
    if (this.match('PUNC', '{')) {
      const entries: [Expr, Expr][] = [];
      while (!this.match('PUNC', '}')) {
        const key = this.parseExpr();
        this.expect('PUNC', ':');
        const val = this.parseExpr();
        entries.push([key, val]);
        if (!this.match('PUNC', ',')) {
          this.expect('PUNC', '}');
          break;
        }
      }
      return { kind: 'dict', entries, line: t.line };
    }
    throw new PyRuntimeError(`SyntaxError: invalid syntax near '${t.value || t.type}'`, t.line);
  }
}

function isTruthy(val: unknown): boolean {
  if (val === null || val === undefined || val === false) return false;
  if (typeof val === 'number') return val !== 0;
  if (typeof val === 'string') return val.length > 0;
  if (Array.isArray(val)) return val.length > 0;
  if (val instanceof Set || val instanceof Map) return val.size > 0;
  if (typeof val === 'object') return Object.keys(val).length > 0;
  return Boolean(val);
}

function pyEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, i) => pyEqual(v, b[i]));
  }
  if (
    a &&
    b &&
    typeof a === 'object' &&
    typeof b === 'object' &&
    !Array.isArray(a) &&
    !Array.isArray(b)
  ) {
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    return (
      ka.length === kb.length &&
      ka.every((k) => pyEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
    );
  }
  return false;
}

function formatPyValue(val: unknown, insideContainer = false): string {
  if (val === null || val === undefined) return 'None';
  if (val === true) return 'True';
  if (val === false) return 'False';
  if (typeof val === 'string') return insideContainer ? `'${val}'` : val;
  if (typeof val === 'number') return String(val);
  if (Array.isArray(val)) return `[${val.map((v) => formatPyValue(v, true)).join(', ')}]`;
  if (val instanceof Set) return `{${Array.from(val).map((v) => formatPyValue(v, true)).join(', ')}}`;
  if (typeof val === 'object') {
    const entries = Object.entries(val as Record<string, unknown>).map(
      ([k, v]) => `'${k}': ${formatPyValue(v, true)}`
    );
    return `{${entries.join(', ')}}`;
  }
  return String(val);
}

type Env = Record<string, unknown>;
type Callable = (...args: unknown[]) => unknown;

export function runPythonInSandbox(params: {
  code: string;
  functionName?: string;
  testCases?: { args: unknown[]; expected: unknown }[];
}): PythonRunResult {
  const stdoutLines: string[] = [];
  let steps = 0;
  let recursionDepth = 0;
  const MAX_STEPS = 50000;
  const MAX_DEPTH = 200;

  const tick = (line: number) => {
    steps += 1;
    if (steps > MAX_STEPS) {
      throw new PyRuntimeError('Execution step limit exceeded (possible infinite loop)', line);
    }
  };

  const globalEnv: Env = {
    print: (...args: unknown[]) => {
      stdoutLines.push(args.map((a) => formatPyValue(a, false)).join(' '));
      return null;
    },
    len: (x: unknown) => {
      if (typeof x === 'string' || Array.isArray(x)) return x.length;
      if (x instanceof Set) return x.size;
      if (x && typeof x === 'object') return Object.keys(x).length;
      throw new Error('object has no len()');
    },
    range: (...args: number[]) => {
      let start = 0;
      let stop = 0;
      let step = 1;
      if (args.length === 1) stop = args[0];
      else if (args.length === 2) {
        start = args[0];
        stop = args[1];
      } else if (args.length === 3) {
        start = args[0];
        stop = args[1];
        step = args[2];
      }
      if (step === 0) throw new Error('range() arg 3 must not be zero');
      const res: number[] = [];
      if (step > 0) {
        for (let i = start; i < stop; i += step) {
          res.push(i);
          if (res.length > 10000) break;
        }
      } else {
        for (let i = start; i > stop; i += step) {
          res.push(i);
          if (res.length > 10000) break;
        }
      }
      return res;
    },
    int: (x: unknown) => {
      const n = parseInt(String(x), 10);
      if (Number.isNaN(n)) throw new Error(`invalid literal for int(): '${x}'`);
      return n;
    },
    float: (x: unknown) => {
      const n = parseFloat(String(x));
      if (Number.isNaN(n)) throw new Error(`could not convert string to float: '${x}'`);
      return n;
    },
    str: (x: unknown) => formatPyValue(x, false),
    bool: (x: unknown) => isTruthy(x),
    abs: (x: number) => Math.abs(x),
    round: (x: number, digits = 0) => {
      const factor = Math.pow(10, digits);
      return Math.round(x * factor) / factor;
    },
    min: (...args: unknown[]) => {
      const list = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
      if (list.length === 0) throw new Error('min() arg is an empty sequence');
      return Math.min(...(list as number[]));
    },
    max: (...args: unknown[]) => {
      const list = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
      if (list.length === 0) throw new Error('max() arg is an empty sequence');
      return Math.max(...(list as number[]));
    },
    sum: (arr: number[], init = 0) => arr.reduce((a, b) => a + b, init),
    sorted: (arr: unknown[]) => [...(arr as number[])].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)),
    reversed: (arr: unknown[]) => [...arr].reverse(),
    enumerate: (arr: unknown[], start = 0) => arr.map((v, i) => [i + start, v]),
    list: (x: unknown) => {
      if (x === undefined) return [];
      if (typeof x === 'string') return x.split('');
      if (Array.isArray(x)) return [...x];
      if (x instanceof Set) return Array.from(x);
      return [];
    },
    set: (x?: unknown) => {
      if (x === undefined) return new Set();
      if (Array.isArray(x) || typeof x === 'string') return new Set(x as Iterable<unknown>);
      return new Set();
    },
    dict: () => ({}),
    type: (x: unknown) => ({
      __name__:
        x === null
          ? 'NoneType'
          : typeof x === 'boolean'
            ? 'bool'
            : typeof x === 'number'
              ? Number.isInteger(x)
                ? 'int'
                : 'float'
              : typeof x === 'string'
                ? 'str'
                : Array.isArray(x)
                  ? 'list'
                  : 'dict',
    }),
  };

  const scopes: Env[] = [globalEnv];

  const lookup = (name: string, line: number): unknown => {
    for (let i = scopes.length - 1; i >= 0; i--) {
      if (Object.prototype.hasOwnProperty.call(scopes[i], name)) {
        return scopes[i][name];
      }
    }
    throw new PyRuntimeError(`NameError: name '${name}' is not defined`, line);
  };

  const assignVar = (name: string, val: unknown) => {
    scopes[scopes.length - 1][name] = val;
  };

  const evalExpr = (expr: Expr): unknown => {
    tick(expr.line);
    switch (expr.kind) {
      case 'lit':
        return expr.value;
      case 'fstring': {
        return expr.template.replace(/\{([^}]+)\}/g, (_, inner) => {
          const innerTokens = tokenize(inner);
          const innerAst = new Parser(innerTokens).parseProgram();
          if (innerAst.length === 1 && innerAst[0].kind === 'expr') {
            return formatPyValue(evalExpr(innerAst[0].expr), false);
          }
          return '';
        });
      }
      case 'var':
        return lookup(expr.name, expr.line);
      case 'list':
        return expr.items.map(evalExpr);
      case 'tuple':
        return expr.items.map(evalExpr);
      case 'dict': {
        const obj: Record<string, unknown> = {};
        for (const [k, v] of expr.entries) {
          obj[String(evalExpr(k))] = evalExpr(v);
        }
        return obj;
      }
      case 'unary': {
        const v = evalExpr(expr.expr);
        if (expr.op === '-') return -(v as number);
        if (expr.op === '+') return +(v as number);
        if (expr.op === 'not') return !isTruthy(v);
        return v;
      }
      case 'ternary':
        return isTruthy(evalExpr(expr.cond)) ? evalExpr(expr.ifTrue) : evalExpr(expr.ifFalse);
      case 'bin': {
        if (expr.op === 'and') {
          const l = evalExpr(expr.left);
          return isTruthy(l) ? evalExpr(expr.right) : l;
        }
        if (expr.op === 'or') {
          const l = evalExpr(expr.left);
          return isTruthy(l) ? l : evalExpr(expr.right);
        }
        const l = evalExpr(expr.left);
        const r = evalExpr(expr.right);
        switch (expr.op) {
          case '+':
            if (Array.isArray(l) && Array.isArray(r)) return [...l, ...r];
            return (l as number) + (r as number);
          case '-':
            return (l as number) - (r as number);
          case '*':
            if (typeof l === 'string' && typeof r === 'number') return l.repeat(Math.max(0, r));
            if (Array.isArray(l) && typeof r === 'number') {
              const out: unknown[] = [];
              for (let i = 0; i < r; i++) out.push(...l);
              return out;
            }
            return (l as number) * (r as number);
          case '/':
            if (r === 0) throw new PyRuntimeError('ZeroDivisionError: division by zero', expr.line);
            return (l as number) / (r as number);
          case '//':
            if (r === 0) throw new PyRuntimeError('ZeroDivisionError: integer division by zero', expr.line);
            return Math.floor((l as number) / (r as number));
          case '%':
            if (r === 0) throw new PyRuntimeError('ZeroDivisionError: modulo by zero', expr.line);
            return (((l as number) % (r as number)) + (r as number)) % (r as number);
          case '**':
            return Math.pow(l as number, r as number);
          case '==':
            return pyEqual(l, r);
          case '!=':
            return !pyEqual(l, r);
          case '<':
            return (l as number) < (r as number);
          case '<=':
            return (l as number) <= (r as number);
          case '>':
            return (l as number) > (r as number);
          case '>=':
            return (l as number) >= (r as number);
          case 'is':
            return l === r;
          case 'is not':
            return l !== r;
          case 'in':
            if (typeof r === 'string') return r.includes(String(l));
            if (Array.isArray(r)) return r.some((x) => pyEqual(x, l));
            if (r instanceof Set) return r.has(l);
            if (r && typeof r === 'object') return Object.prototype.hasOwnProperty.call(r, String(l));
            return false;
          case 'not in':
            if (typeof r === 'string') return !r.includes(String(l));
            if (Array.isArray(r)) return !r.some((x) => pyEqual(x, l));
            if (r instanceof Set) return !r.has(l);
            if (r && typeof r === 'object') return !Object.prototype.hasOwnProperty.call(r, String(l));
            return true;
        }
        return null;
      }
      case 'attr': {
        const obj = evalExpr(expr.obj);
        if (Array.isArray(obj)) {
          if (expr.name === 'append') return (v: unknown) => { obj.push(v); return null; };
          if (expr.name === 'pop') return (idx?: number) => idx === undefined ? obj.pop() : obj.splice(idx, 1)[0];
          if (expr.name === 'reverse') return () => { obj.reverse(); return null; };
          if (expr.name === 'sort') return () => { obj.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)); return null; };
          if (expr.name === 'copy') return () => [...obj];
          if (expr.name === 'index') return (v: unknown) => obj.findIndex((x) => pyEqual(x, v));
          if (expr.name === 'count') return (v: unknown) => obj.filter((x) => pyEqual(x, v)).length;
        }
        if (typeof obj === 'string') {
          if (expr.name === 'lower') return () => obj.toLowerCase();
          if (expr.name === 'upper') return () => obj.toUpperCase();
          if (expr.name === 'strip') return () => obj.trim();
          if (expr.name === 'split') return (sep?: string) => sep === undefined ? obj.trim().split(/\s+/) : obj.split(sep);
          if (expr.name === 'join') return (items: unknown[]) => items.map(String).join(obj);
          if (expr.name === 'replace') return (a: string, b: string) => obj.split(a).join(b);
          if (expr.name === 'startswith') return (p: string) => obj.startsWith(p);
          if (expr.name === 'endswith') return (s: string) => obj.endsWith(s);
          if (expr.name === 'isalnum') return () => /^[a-zA-Z0-9]+$/.test(obj);
          if (expr.name === 'isalpha') return () => /^[a-zA-Z]+$/.test(obj);
          if (expr.name === 'isdigit') return () => /^[0-9]+$/.test(obj);
        }
        if (obj instanceof Set) {
          if (expr.name === 'add') return (v: unknown) => { obj.add(v); return null; };
          if (expr.name === 'remove') return (v: unknown) => { obj.delete(v); return null; };
        }
        if (obj && typeof obj === 'object') {
          const rec = obj as Record<string, unknown>;
          if (expr.name === 'get') return (k: string, def: unknown = null) => (k in rec ? rec[k] : def);
          if (expr.name === 'keys') return () => Object.keys(rec);
          if (expr.name === 'values') return () => Object.values(rec);
          if (expr.name === 'items') return () => Object.entries(rec);
          if (expr.name in rec) return rec[expr.name];
        }
        throw new PyRuntimeError(`AttributeError: object has no attribute '${expr.name}'`, expr.line);
      }
      case 'index': {
        const obj = evalExpr(expr.obj);
        const idx = evalExpr(expr.index);
        if (typeof obj === 'string' || Array.isArray(obj)) {
          let i = idx as number;
          if (i < 0) i = obj.length + i;
          if (i < 0 || i >= obj.length) {
            throw new PyRuntimeError('IndexError: index out of range', expr.line);
          }
          return obj[i];
        }
        if (obj && typeof obj === 'object') {
          const key = String(idx);
          if (!(key in obj)) {
            throw new PyRuntimeError(`KeyError: '${key}'`, expr.line);
          }
          return (obj as Record<string, unknown>)[key];
        }
        throw new PyRuntimeError('TypeError: object is not subscriptable', expr.line);
      }
      case 'slice': {
        const obj = evalExpr(expr.obj);
        if (typeof obj !== 'string' && !Array.isArray(obj)) {
          throw new PyRuntimeError('TypeError: object is not sliceable', expr.line);
        }
        const len = obj.length;
        const step = expr.step ? (evalExpr(expr.step) as number) : 1;
        if (step === 0) throw new PyRuntimeError('ValueError: slice step cannot be zero', expr.line);
        let start = expr.start
          ? (evalExpr(expr.start) as number)
          : step > 0
            ? 0
            : len - 1;
        let end = expr.end
          ? (evalExpr(expr.end) as number)
          : step > 0
            ? len
            : -len - 1;
        if (start < 0) start += len;
        if (end < 0 && expr.end !== null) end += len;

        const out: unknown[] = [];
        if (step > 0) {
          start = Math.max(0, start);
          end = Math.min(len, end);
          for (let i = start; i < end; i += step) out.push(obj[i]);
        } else {
          start = Math.min(len - 1, start);
          const stopIdx = expr.end === null ? -1 : Math.max(-1, end);
          for (let i = start; i > stopIdx; i += step) out.push(obj[i]);
        }
        return typeof obj === 'string' ? out.join('') : out;
      }
      case 'call': {
        const fn = evalExpr(expr.callee);
        if (typeof fn !== 'function') {
          throw new PyRuntimeError('TypeError: object is not callable', expr.line);
        }
        const evaluatedArgs = expr.args.map(evalExpr);
        try {
          return (fn as Callable)(...evaluatedArgs);
        } catch (err) {
          if (err instanceof PyRuntimeError) throw err;
          throw new PyRuntimeError(err instanceof Error ? err.message : 'Call failed', expr.line);
        }
      }
    }
  };

  const execBlock = (stmts: Stmt[]) => {
    for (const stmt of stmts) {
      execStmt(stmt);
    }
  };

  const assignTarget = (target: Expr, val: unknown, op: string, line: number) => {
    if (target.kind === 'var') {
      if (op === '=') {
        assignVar(target.name, val);
      } else {
        const current = lookup(target.name, line);
        const next = applyAugOp(current, val, op, line);
        assignVar(target.name, next);
      }
      return;
    }
    if (target.kind === 'tuple') {
      if (!Array.isArray(val) || val.length !== target.items.length) {
        throw new PyRuntimeError('ValueError: cannot unpack values', line);
      }
      target.items.forEach((item, idx) => assignTarget(item, val[idx], '=', line));
      return;
    }
    if (target.kind === 'index') {
      const container = evalExpr(target.obj);
      const idx = evalExpr(target.index);
      if (Array.isArray(container)) {
        let i = idx as number;
        if (i < 0) i += container.length;
        if (i < 0 || i >= container.length) {
          throw new PyRuntimeError('IndexError: list assignment index out of range', line);
        }
        container[i] = op === '=' ? val : applyAugOp(container[i], val, op, line);
        return;
      }
      if (container && typeof container === 'object') {
        const key = String(idx);
        const rec = container as Record<string, unknown>;
        rec[key] = op === '=' ? val : applyAugOp(rec[key], val, op, line);
        return;
      }
    }
    throw new PyRuntimeError('SyntaxError: invalid assignment target', line);
  };

  const applyAugOp = (a: unknown, b: unknown, op: string, line: number): unknown => {
    switch (op) {
      case '+=':
        return (a as number) + (b as number);
      case '-=':
        return (a as number) - (b as number);
      case '*=':
        return (a as number) * (b as number);
      case '/=':
        if (b === 0) throw new PyRuntimeError('ZeroDivisionError: division by zero', line);
        return (a as number) / (b as number);
      case '//=':
        if (b === 0) throw new PyRuntimeError('ZeroDivisionError: division by zero', line);
        return Math.floor((a as number) / (b as number));
      case '%=':
        return (a as number) % (b as number);
      default:
        return b;
    }
  };

  const execStmt = (stmt: Stmt) => {
    tick(stmt.line);
    switch (stmt.kind) {
      case 'pass':
        return;
      case 'break':
        throw new BreakSignal();
      case 'continue':
        throw new ContinueSignal();
      case 'return':
        throw new ReturnSignal(stmt.value ? evalExpr(stmt.value) : null);
      case 'expr':
        evalExpr(stmt.expr);
        return;
      case 'assign': {
        const val = evalExpr(stmt.value);
        assignTarget(stmt.target, val, stmt.op, stmt.line);
        return;
      }
      case 'if': {
        for (const branch of stmt.branches) {
          if (branch.cond === null || isTruthy(evalExpr(branch.cond))) {
            execBlock(branch.body);
            break;
          }
        }
        return;
      }
      case 'while': {
        while (isTruthy(evalExpr(stmt.cond))) {
          try {
            execBlock(stmt.body);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
        return;
      }
      case 'for': {
        const iterable = evalExpr(stmt.iter);
        const items: unknown[] =
          typeof iterable === 'string'
            ? iterable.split('')
            : Array.isArray(iterable)
              ? iterable
              : iterable instanceof Set
                ? Array.from(iterable)
                : iterable && typeof iterable === 'object'
                  ? Object.keys(iterable)
                  : [];

        for (const item of items) {
          if (stmt.targets.length === 1) {
            assignVar(stmt.targets[0], item);
          } else {
            if (!Array.isArray(item) || item.length !== stmt.targets.length) {
              throw new PyRuntimeError('ValueError: cannot unpack loop item', stmt.line);
            }
            stmt.targets.forEach((name, idx) => assignVar(name, item[idx]));
          }
          try {
            execBlock(stmt.body);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
        return;
      }
      case 'def': {
        const fn: Callable = (...callArgs: unknown[]) => {
          recursionDepth += 1;
          if (recursionDepth > MAX_DEPTH) {
            recursionDepth -= 1;
            throw new PyRuntimeError('RecursionError: maximum recursion depth exceeded', stmt.line);
          }
          const localEnv: Env = {};
          stmt.params.forEach((p, idx) => {
            if (idx < callArgs.length) {
              localEnv[p.name] = callArgs[idx];
            } else if (p.defaultVal) {
              localEnv[p.name] = evalExpr(p.defaultVal);
            } else {
              throw new PyRuntimeError(
                `TypeError: ${stmt.name}() missing required argument '${p.name}'`,
                stmt.line
              );
            }
          });
          scopes.push(localEnv);
          try {
            execBlock(stmt.body);
            return null;
          } catch (sig) {
            if (sig instanceof ReturnSignal) {
              return sig.value;
            }
            throw sig;
          } finally {
            scopes.pop();
            recursionDepth -= 1;
          }
        };
        assignVar(stmt.name, fn);
        return;
      }
    }
  };

  try {
    const tokens = tokenize(params.code);
    const program = new Parser(tokens).parseProgram();
    execBlock(program);

    if (params.functionName && params.testCases) {
      const targetFn = globalEnv[params.functionName];
      if (typeof targetFn !== 'function') {
        return {
          success: false,
          stdout: stdoutLines.join('\n'),
          stderr: `Function '${params.functionName}' not found. Define 'def ${params.functionName}(...):'`,
        };
      }

      const testResults: PythonTestResult[] = [];
      for (const tc of params.testCases) {
        try {
          steps = 0;
          const clonedArgs = JSON.parse(JSON.stringify(tc.args)) as unknown[];
          const actual = (targetFn as Callable)(...clonedArgs);
          const passed = pyEqual(actual, tc.expected);
          testResults.push({ passed, actual });
        } catch (err) {
          testResults.push({
            passed: false,
            actual: null,
            error: err instanceof Error ? err.message : 'Runtime error during test case',
          });
        }
      }

      const allPassed = testResults.every((r) => r.passed);
      return {
        success: allPassed,
        stdout: stdoutLines.join('\n'),
        stderr: '',
        testResults,
      };
    }

    return {
      success: true,
      stdout: stdoutLines.join('\n'),
      stderr: '',
    };
  } catch (err) {
    return {
      success: false,
      stdout: stdoutLines.join('\n'),
      stderr: err instanceof Error ? err.message : 'Python execution failed.',
    };
  }
}

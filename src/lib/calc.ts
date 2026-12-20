// a small safe evaluator for the search bar: + - * / ( ) and decimals, nothing else
export function calc(input: string): number | null {
  const q = input.replace(/÷/g, '/').replace(/×/g, '*').replace(/−/g, '-').trim();
  if (!/^[\d\s.+*/()-]+$/.test(q) || !/\d\s*[-+*/]\s*\(?\d/.test(q)) {
    return null;
  }
  let i = 0;
  const peek = () => {
    while (q[i] === ' ') {
      i++;
    }
    return q[i];
  };
  const expr = (): number => {
    let v = term();
    for (let c = peek(); c === '+' || c === '-'; c = peek()) {
      i++;
      const r = term();
      v = c === '+' ? v + r : v - r;
    }
    return v;
  };
  const term = (): number => {
    let v = unary();
    for (let c = peek(); c === '*' || c === '/'; c = peek()) {
      i++;
      const r = unary();
      v = c === '*' ? v * r : v / r;
    }
    return v;
  };
  const unary = (): number => {
    if (peek() === '-') {
      i++;
      return -unary();
    }
    if (peek() === '+') {
      i++;
      return unary();
    }
    return atom();
  };
  const atom = (): number => {
    if (peek() === '(') {
      i++;
      const v = expr();
      if (peek() !== ')') {
        throw new Error('paren');
      }
      i++;
      return v;
    }
    const m = /^\d*\.?\d+|^\d+\.?/.exec(q.slice(i));
    if (!m) {
      throw new Error('number');
    }
    i += m[0].length;
    return parseFloat(m[0]);
  };
  try {
    const v = expr();
    peek();
    if (i < q.length || !Number.isFinite(v)) {
      return null;
    }
    return +v.toFixed(6);
  } catch {
    return null;
  }
}

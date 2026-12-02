/**
 * Mathless — Daily 8-character equation puzzle bank & safe arithmetic evaluator.
 */
(function (global) {
  const EQUATIONS = [
    '12+35=47', '28+16=44', '45-19=26', '63-27=36', '14*3=42',
    '9*8-14=58', '64/8+9=17', '7*9-15=48', '84/7+6=18', '15+29=44',
    '72/8+5=14', '6*7+13=55', '96/6-7=9', '5*14=70', '18+46=64',
    '81/9+8=17', '4*17=68', '92-38=54', '8*7-19=37', '54/6+9=18',
    '23+48=71', '76-29=47', '9*6+18=72', '48/4+7=19', '39+24=63',
    '8*9-25=47', '56/7+8=16', '34+58=92', '85-47=38', '6*9-16=38',
    '75/5+4=19', '19+63=82', '91-46=45', '7*8+19=75', '60/5+8=20',
    '27+38=65', '74-36=38', '8*6+27=75', '90/6-8=7', '42+39=81',
    '9*7-28=35', '63/9+7=14', '58+27=85', '83-49=34', '7*7+16=65',
    '45/5+9=18', '29+47=76', '68-29=39', '8*8-19=45', '72/9+6=14',
    '16+57=73', '94-58=36', '6*8+17=65', '84/6+5=19', '35+49=84',
    '9*9-24=57', '54/9+8=14', '47+36=83', '79-42=37', '5*9+28=73'
  ].filter((e) => e.length === 8);

  function evalExpr(expr) {
    if (!/^\d+([+\-*/]\d+)*$/.test(expr)) return null;
    const tokens = expr.match(/\d+|[+\-*/]/g);
    if (!tokens) return null;
    // Check no leading zeros like "05"
    for (let i = 0; i < tokens.length; i += 2) {
      if (tokens[i].length > 1 && tokens[i][0] === '0') return null;
    }
    // Pass 1: * and /
    const stack = [Number(tokens[0])];
    for (let i = 1; i < tokens.length; i += 2) {
      const op = tokens[i];
      const next = Number(tokens[i + 1]);
      if (op === '*') stack[stack.length - 1] *= next;
      else if (op === '/') {
        if (next === 0) return null;
        stack[stack.length - 1] /= next;
      } else {
        stack.push(op, next);
      }
    }
    // Pass 2: + and -
    let res = stack[0];
    for (let i = 1; i < stack.length; i += 2) {
      res = stack[i] === '+' ? res + stack[i + 1] : res - stack[i + 1];
    }
    return Number.isFinite(res) ? res : null;
  }

  function validateEquation(str) {
    const parts = str.split('=');
    if (parts.length !== 2 || !parts[0] || !parts[1]) return { ok: false, reason: 'Equation must include one =' };
    if (!/^\d+$/.test(parts[1])) return { ok: false, reason: 'Right side must be a whole number' };
    if (parts[1].length > 1 && parts[1][0] === '0') return { ok: false, reason: 'No leading zeros' };
    const leftVal = evalExpr(parts[0]);
    if (leftVal === null) return { ok: false, reason: 'Invalid math expression' };
    const rightVal = Number(parts[1]);
    if (Math.abs(leftVal - rightVal) > 1e-9) return { ok: false, reason: `${parts[0]} equals ${Number(leftVal.toFixed(2))}, not ${rightVal}` };
    return { ok: true };
  }

  global.MATHLESS_DATA = {
    equations: EQUATIONS,
    validateEquation
  };
})(window);

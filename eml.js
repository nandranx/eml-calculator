const EML = (() => {
  class Complex {
    constructor(re, im = 0) {
      this.re = re;
      this.im = im;
    }

    static from(value) {
      return value instanceof Complex ? value : new Complex(value, 0);
    }

    add(other) {
      other = Complex.from(other);
      return new Complex(this.re + other.re, this.im + other.im);
    }

    sub(other) {
      other = Complex.from(other);
      return new Complex(this.re - other.re, this.im - other.im);
    }

    mul(other) {
      other = Complex.from(other);
      return new Complex(
        this.re * other.re - this.im * other.im,
        this.re * other.im + this.im * other.re,
      );
    }

    div(other) {
      other = Complex.from(other);
      const d = other.re * other.re + other.im * other.im;
      return new Complex(
        (this.re * other.re + this.im * other.im) / d,
        (this.im * other.re - this.re * other.im) / d,
      );
    }

    exp() {
      if (this.im === 0) {
        return new Complex(Math.exp(this.re), 0);
      }
      const er = Math.exp(this.re);
      return new Complex(er * Math.cos(this.im), er * Math.sin(this.im));
    }

    log() {
      if (this.im === 0) {
        if (this.re > 0) return new Complex(Math.log(this.re), 0);
        if (this.re === 0) return new Complex(-Infinity, 0);
        return new Complex(Math.log(-this.re), Math.PI);
      }
      return new Complex(Math.log(Math.hypot(this.re, this.im)), Math.atan2(this.im, this.re));
    }

    pow(other) {
      return this.log().mul(other).exp();
    }
  }

  function simplify(z) {
    z = Complex.from(z);
    return Math.abs(z.im) < 1e-10 ? z.re : z;
  }

  function raw(value) {
    return Complex.from(value);
  }

  function emlRaw(x, y) {
    x = raw(x);
    y = raw(y);
    return x.exp().sub(y.log());
  }

  function oneRaw() {
    return raw(1);
  }

  function expRaw(x) {
    return emlRaw(x, oneRaw());
  }

  function lnRaw(x) {
    return emlRaw(oneRaw(), emlRaw(emlRaw(oneRaw(), x), oneRaw()));
  }

  function subtractRaw(x, y) {
    return emlRaw(lnRaw(x), expRaw(y));
  }

  function zeroRaw() {
    return subtractRaw(oneRaw(), oneRaw());
  }

  function negateRaw(x) {
    return subtractRaw(zeroRaw(), x);
  }

  function addRaw(x, y) {
    return subtractRaw(x, negateRaw(y));
  }

  function twoRaw() {
    return addRaw(oneRaw(), oneRaw());
  }

  function reciprocalRaw(x) {
    return expRaw(negateRaw(lnRaw(x)));
  }

  function multiplyRaw(x, y) {
    return expRaw(addRaw(lnRaw(x), lnRaw(y)));
  }

  function divideRaw(x, y) {
    return expRaw(subtractRaw(lnRaw(x), lnRaw(y)));
  }

  function powerRaw(x, y) {
    return expRaw(multiplyRaw(y, lnRaw(x)));
  }

  function wrap1(fn) {
    return (x) => simplify(fn(x));
  }

  function wrap2(fn) {
    return (x, y) => simplify(fn(x, y));
  }

  const unary = {
    identity: wrap1((x) => lnRaw(expRaw(x))),
    negate: wrap1(negateRaw),
    reciprocal: wrap1(reciprocalRaw),
    exp: wrap1(expRaw),
    ln: wrap1(lnRaw),
    square: wrap1((x) => powerRaw(x, twoRaw())),
    sqrt: wrap1((x) => powerRaw(x, reciprocalRaw(twoRaw()))),
  };

  const binary = {
    add: wrap2(addRaw),
    subtract: wrap2(subtractRaw),
    multiply: wrap2(multiplyRaw),
    divide: wrap2(divideRaw),
    power: wrap2(powerRaw),
    logBase: wrap2((base, value) => divideRaw(lnRaw(value), lnRaw(base))),
  };

  const constants = {
    one: () => simplify(oneRaw()),
    zero: () => simplify(zeroRaw()),
    two: () => simplify(twoRaw()),
    e: () => simplify(emlRaw(oneRaw(), oneRaw())),
  };

  const formulas = {
    constants: {
      one: {
        regular: '1',
        paperFormula: '1',
        paperWhy: 'Use the primitive constant 1 directly.',
      },
      zero: {
        regular: '0',
        paperFormula: '1 - 1',
        paperWhy: 'Build 0 from the primitive constant 1 by subtraction.',
      },
      two: {
        regular: '2',
        paperFormula: '1 + 1',
        paperWhy: 'Build 2 from the primitive constant 1 by addition.',
      },
      e: {
        regular: 'e',
        paperFormula: 'e^{a}-\\ln(b)',
        paperWorking: '\\operatorname{eml}(1,1)=e^{1}-\\ln(1)',
        paperWhy: 'Choose a=1 and b=1, so the operator becomes e^{1}-\\ln(1)=e.',
      },
    },
    unary: {
      identity: {
        regular: 'x',
        paperFormula: '\\ln(e^{x})',
        paperWhy: 'Apply \\ln to e^{x} to recover x.',
      },
      negate: {
        regular: '-x',
        paperFormula: '0 - x',
        paperWhy: 'Negation is subtraction from 0.',
      },
      reciprocal: {
        regular: '\\frac{1}{x}',
        paperFormula: 'e^{-\\ln(x)}',
        paperWhy: 'Use x^{-1}=e^{-\\ln(x)} to express the reciprocal through exp and ln.',
      },
      exp: {
        regular: 'e^{x}',
        paperFormula: 'e^{x}-\\ln(1)',
        paperWhy: 'Choose the second input as 1 so the log term vanishes.',
      },
      ln: {
        regular: '\\ln(x)',
        paperFormula: '\\operatorname{eml}(1,\\operatorname{eml}(\\operatorname{eml}(1,x),1))',
        paperWhy: 'This EML composition cancels the exponential parts and isolates \\ln(x).',
      },
      square: {
        regular: 'x^{2}',
        paperFormula: 'e^{2\\ln(x)}',
        paperWhy: 'Use the power identity x^{n}=e^{n\\ln(x)} with n=2.',
      },
      sqrt: {
        regular: '\\sqrt{x}',
        paperFormula: 'e^{\\frac{1}{2}\\ln(x)}',
        paperWhy: 'A square root is the one-half power.',
      },
    },
    binary: {
      add: {
        regular: 'x + y',
        paperFormula: 'x-(-y)',
        paperWhy: 'Rewrite addition as subtraction of a negation.',
      },
      subtract: {
        regular: 'x - y',
        paperFormula: '\\operatorname{eml}(\\ln(x),e^{y})',
        paperWhy: 'Plug a=\\ln(x) and b=e^{y} into the EML operator.',
      },
      multiply: {
        regular: 'x \\times y',
        paperFormula: 'e^{\\ln(x)+\\ln(y)}',
        paperWhy: 'Convert multiplication into addition in log space, then exponentiate back.',
      },
      divide: {
        regular: '\\frac{x}{y}',
        paperFormula: 'e^{\\ln(x)-\\ln(y)}',
        paperWhy: 'Convert division into subtraction in log space, then exponentiate back.',
      },
      power: {
        regular: 'x^{y}',
        paperFormula: 'e^{y\\ln(x)}',
        paperWhy: 'Rebuild powers through exp and ln.',
      },
      logBase: {
        regular: '\\log_{x}(y)',
        paperFormula: '\\frac{\\ln(y)}{\\ln(x)}',
        paperWhy: 'Use change of base to express the logarithm with natural logs.',
      },
    },
  };

  const labels = {
    unary: {
      identity: 'identity(x)',
      negate: '-x',
      reciprocal: '1/x',
      exp: 'exp(x)',
      ln: 'ln(x)',
      square: 'x²',
      sqrt: 'sqrt(x)',
    },
    binary: {
      add: 'x + y',
      subtract: 'x - y',
      multiply: 'x × y',
      divide: 'x / y',
      power: 'x ^ y',
      logBase: 'log_x(y)',
    },
  };

  return {
    Complex,
    eml: wrap2(emlRaw),
    unary,
    binary,
    constants,
    formulas,
    labels,
    prettyFormula(formula, vars = {}) {
      if (!formula) return '';
      let out = formula;
      if (Object.prototype.hasOwnProperty.call(vars, 'x')) {
        out = out.replaceAll('x', `{${vars.x}}`);
      }
      if (Object.prototype.hasOwnProperty.call(vars, 'y')) {
        out = out.replaceAll('y', `{${vars.y}}`);
      }
      return out;
    },
    paperSteps(kind, key, x, y) {
      const stepMap = {
        constants: {
          one: ['1'],
          zero: ['1-1', '=0'],
          two: ['1+1', '=2'],
          e: ['\\operatorname{eml}(1,1)', '=e^{1}-\\ln(1)', '=e-0', '=e'],
        },
        unary: {
          identity: [`\\ln(e^{${x}})`, `=${this.format(unary.identity(x))}`],
          negate: [`0-(${x})`, `=${this.format(unary.negate(x))}`],
          reciprocal: [`e^{-\\ln(${x})}`, `=${this.format(unary.reciprocal(x))}`],
          exp: [`\\operatorname{eml}(${x},1)`, `=e^{${x}}-\\ln(1)`, `=${this.format(unary.exp(x))}`],
          ln: [`\\operatorname{eml}(1,\\operatorname{eml}(\\operatorname{eml}(1,${x}),1))`, `=${this.format(unary.ln(x))}`],
          square: [`e^{2\\ln(${x})}`, `=${this.format(unary.square(x))}`],
          sqrt: [`e^{\\frac{1}{2}\\ln(${x})}`, `=${this.format(unary.sqrt(x))}`],
        },
        binary: {
          add: [`(${x})-(-(${y}))`, `=${this.format(binary.add(x, y))}`],
          subtract: [`\\operatorname{eml}(\\ln(${x}),e^{${y}})`, `=${this.format(binary.subtract(x, y))}`],
          multiply: [`e^{\\ln(${x})+\\ln(${y})}`, `=${this.format(binary.multiply(x, y))}`],
          divide: [`e^{\\ln(${x})-\\ln(${y})}`, `=${this.format(binary.divide(x, y))}`],
          power: [`e^{(${y})\\ln(${x})}`, `=${this.format(binary.power(x, y))}`],
          logBase: [`\\frac{\\ln(${y})}{\\ln(${x})}`, `=${this.format(binary.logBase(x, y))}`],
        },
      };
      return stepMap[kind]?.[key] ?? [];
    },
    format(value) {
      value = simplify(value);
      if (typeof value === 'number') return value;
      const sign = value.im >= 0 ? '+' : '-';
      return `${value.re} ${sign} ${Math.abs(value.im)}i`;
    },
  };
})();

if (typeof module !== 'undefined') {
  module.exports = EML;
}

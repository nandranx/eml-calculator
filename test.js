const EML = require('./eml.js');

function approxEqual(a, b, eps = 1e-8) {
  return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));
}

const tests = [
  ['one', EML.constants.one(), 1],
  ['zero', EML.constants.zero(), 0],
  ['two', EML.constants.two(), 2],
  ['e', EML.constants.e(), Math.E],
  ['identity', EML.unary.identity(2.5), 2.5],
  ['negate', EML.unary.negate(3), -3],
  ['reciprocal', EML.unary.reciprocal(4), 0.25],
  ['exp', EML.unary.exp(2), Math.exp(2)],
  ['ln', EML.unary.ln(5), Math.log(5)],
  ['square', EML.unary.square(3), 9],
  ['sqrt', EML.unary.sqrt(9), 3],
  ['add', EML.binary.add(2, 3), 5],
  ['subtract', EML.binary.subtract(7, 2), 5],
  ['multiply', EML.binary.multiply(3, 4), 12],
  ['divide', EML.binary.divide(12, 3), 4],
  ['power', EML.binary.power(2, 5), 32],
  ['logBase', EML.binary.logBase(2, 8), 3],
];

let failures = 0;
for (const [name, got, expected] of tests) {
  if (!approxEqual(got, expected)) {
    failures += 1;
    console.error(`FAIL ${name}: got ${got}, expected ${expected}`);
  } else {
    console.log(`PASS ${name}: ${got}`);
  }
}

if (failures > 0) {
  process.exit(1);
}

console.log(`All ${tests.length} tests passed.`);

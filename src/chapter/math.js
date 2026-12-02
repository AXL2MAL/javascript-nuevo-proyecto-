// Limited arithmetic grammar. Every reduction records a visible step.
const operators = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
  "/": (a, b) => a / b,
  "%": (a, b) => a % b,
};
const priority = { "+": 1, "-": 1, "*": 2, "/": 2, "%": 2 };
export function evaluateArithmetic(source) {
  if (!source.trim() || source.length > 180)
    throw Error("Escribe entre 1 y 180 caracteres.");
  const pattern = /\s*(?:(\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|[()+*/%-])/iy;
  const tokens = [];
  const input = source.trim();
  while (pattern.lastIndex < input.length) {
    const match = pattern.exec(input);
    if (!match)
      throw Error("Usa números, operadores aritméticos y paréntesis.");
    tokens.push(match[0].trim());
  }
  let index = 0;
  const steps = [];
  function atom() {
    const token = tokens[index++];
    if (token === "-") {
      const operand = atom();
      steps.push({ operation: "−(" + operand + ")", result: -operand });
      return -operand;
    }
    if (token === "(") {
      const value = expression(1);
      if (tokens[index++] !== ")") throw Error("Falta cerrar un paréntesis.");
      return value;
    }
    if (!token || !/^\d|^\./.test(token)) throw Error("Se esperaba un número.");
    return Number(token);
  }
  function expression(minimum) {
    let left = atom();
    while (priority[tokens[index]] >= minimum) {
      const op = tokens[index++];
      const right = expression(priority[op] + 1);
      const result = operators[op](left, right);
      steps.push({ operation: left + " " + op + " " + right, result });
      left = result;
    }
    return left;
  }
  const value = expression(1);
  if (index !== tokens.length)
    throw Error("Hay un operador o un paréntesis fuera de lugar.");
  return { value, steps };
}
export const format = (value) =>
  typeof value === "string"
    ? JSON.stringify(value)
    : Object.is(value, -0)
      ? "-0"
      : String(value);

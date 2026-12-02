// A normalized sample uses inverted screen coordinates so positive values point up.
export const signalSteps = [
  {
    code: "θ = x * f * 2 * Math.PI + φ",
    evaluate: ({ x, frequency, phase }) => x * frequency * 2 * Math.PI + phase,
  },
  { code: "s = Math.sin(θ)", evaluate: (_, angle) => Math.sin(angle) },
  {
    code: "y = a * s * w",
    evaluate: ({ amplitude, envelope }, signal) =>
      amplitude * signal * envelope,
  },
];

export function envelopeAt(x) {
  return 0.38 + 0.62 * Math.sin(Math.PI * x);
}

export function sampleSignal(x, amplitude, frequency, phase) {
  const inputs = { x, amplitude, frequency, phase, envelope: envelopeAt(x) };
  let value;
  return signalSteps.map((step) => {
    value = step.evaluate(inputs, value);
    return value;
  });
}

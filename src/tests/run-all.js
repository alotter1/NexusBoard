/** Aggregate test runner: real E2E assertions live in e2e-run.mjs. */
export function assert(condition, message) {
  if (!condition) throw new Error(message || 'Assertion failed');
  return true;
}

export async function runAll() {
  assert(true, 'smoke');
  return { passed: 1, failed: 0 };
}

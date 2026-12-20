// A standalone single-channel extraction of the Phoenix pilot coverage gate.
// Accept JSON-compatible, synthetic or de-identified relative-time samples.
export function inspectChannel(samples) {
  if (!Array.isArray(samples) || samples.length !== 12) return null;
  const items = [];
  let previous = -1, origin;
  for (let i = 0; i < 12; i++) {
    const entry = Object.getOwnPropertyDescriptor(samples, String(i));
    if (!entry || !Object.hasOwn(entry, 'value')) return null;
    const s = entry.value;
    if (!s || typeof s !== 'object' || Array.isArray(s) ||
        (Object.getPrototypeOf(s) !== Object.prototype && Object.getPrototypeOf(s) !== null)) return null;
    const keys = Reflect.ownKeys(s);
    if (keys.length !== 2 || !keys.includes('t') || !keys.includes('angle')) return null;
    const time = Object.getOwnPropertyDescriptor(s, 't');
    const angle = Object.getOwnPropertyDescriptor(s, 'angle');
    if (!Object.hasOwn(time, 'value') || !Object.hasOwn(angle, 'value') ||
        !time.enumerable || !angle.enumerable ||
        !Number.isFinite(time.value) || time.value < 0 || time.value <= previous) return null;
    previous = time.value;
    if (i === 0) origin = time.value;
    if (angle.value === null) continue;
    if (!Number.isFinite(angle.value) || angle.value < 0 || angle.value > 180) return null;
    items.push({time: time.value, angle: angle.value});
  }
  const duration = previous - origin;
  const coverage = items.length ? items.at(-1).time - items[0].time : 0;
  if (items.length < 8 || duration <= 0 || coverage < 1 ||
      coverage < duration * .65 ||
      items.some((v,i) => i > 0 && v.time - items[i-1].time > duration * 3.25 / 11)) return null;
  const sorted = items.slice().sort((a,b) => a.angle - b.angle || a.time - b.time);
  const low = sorted[1], high = sorted.at(-2);
  return {count: items.length, durationSeconds: duration,
    low: {timeSeconds: low.time-origin, angle: low.angle},
    high: {timeSeconds: high.time-origin, angle: high.angle},
    spanDegrees: high.angle-low.angle};
}

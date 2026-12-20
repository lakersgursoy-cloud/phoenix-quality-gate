// Derived from the Phoenix inspectChannel pilot quality gate.
// Accepts only synthetic or de-identified, relative-time angle samples.
// This is a quality flag, not a biomechanical accuracy or performance score.
export function inspectChannel(samples) {
  if (!Array.isArray(samples) || samples.length !== 12) return null;
  const items = [];
  let previous = -1;
  for (const s of samples) {
    if (!s || typeof s !== 'object' || Array.isArray(s) ||
        Object.keys(s).some(k => k !== 't' && k !== 'angle') ||
        !Object.hasOwn(s,'t') || !Object.hasOwn(s,'angle') ||
        !Number.isFinite(s.t) || s.t < 0 || s.t <= previous) return null;
    previous = s.t;
    if (s.angle === null) continue;
    if (!Number.isFinite(s.angle) || s.angle < 0 || s.angle > 180) return null;
    items.push({time:s.t,angle:s.angle});
  }
  const duration = samples[11].t - samples[0].t;
  if (items.length < 8 || duration <= 0 ||
      items.at(-1).time - items[0].time < 1 ||
      items.at(-1).time - items[0].time < duration * .65 ||
      items.some((v,i)=>i>0 && v.time-items[i-1].time > duration*3.25/11)) return null;
  const sorted = items.slice().sort((a,b)=>a.angle-b.angle || a.time-b.time);
  const low = sorted[1], high = sorted.at(-2), origin = samples[0].t;
  return {count:items.length, durationSeconds:duration,
    low:{timeSeconds:low.time-origin, angle:low.angle},
    high:{timeSeconds:high.time-origin, angle:high.angle},
    spanDegrees:high.angle-low.angle};
}

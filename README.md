# Phoenix Quality Gate

A dependency-free JavaScript extraction of the Eye of the Phoenix pilot's single-channel temporal coverage gate, from Çukurambar Spor Kulübü (ÇSK), Ankara, Türkiye. Project lead: Yiğit Gürsoy.

## What it does

A conservative engineering rule for rejecting incomplete sampled angle observations before a coach considers them. It handles 12 single-channel samples, not video or pose estimation. It does not evaluate athlete performance or technique.

Input: JSON-compatible array of exactly 12 plain objects, each containing only `t` (nonnegative, finite, strictly increasing, relative clip time in seconds) and `angle` (finite degrees 0–180 or `null` for a missing observation).

Output: `null` for rejected data, or a numeric summary of count, duration, trimmed low/high observed angles with times relative to the first sample, and trimmed angle span. Results are not confidence scores.

## Run locally

Requires Node.js 22 or 24 for the supported CI matrix. No installation or network is required.

```sh
npm test
node synthetic.mjs
```

```js
import { inspectChannel } from './index.mjs';
const synthetic = Array.from({ length: 12 }, (_, i) => ({ t: i * .25, angle: 50 + i * 3 }));
console.log(inspectChannel(synthetic)); // count 12, duration 2.75 s, trimmed span 27 degrees
```

## Quality rule

* At least 8 observed angles.
* Time between the first and last observation is at least 1 s and at least 65% of the full sample duration.
* No gap between consecutive observations exceeds 3.25 nominal intervals (duration / 11).
* Sort by angle, break ties by observation time, trim one extreme at each end.

These are unchanged pilot coverage thresholds, not an ideal joint-angle range or evidence of accuracy. The single-channel input and output schema is isolated from the private pilot. The tests cover all 4096 missingness patterns on a regular grid, malformed inputs, gaps, range and timing boundaries, rejections and time-origin invariance. Synthetic fixtures do not establish real-world measurement validity.

## Privacy, scope and limitations

No athlete data, video, model, account, backend, identifiers, credentials, or private repository history is included. The module uses no network or persistent storage and returns only relative-time numeric summaries. Callers must provide synthetic or appropriately de-identified clip-relative samples; the input schema is not anonymization or a sandbox for adversarial JavaScript objects. Do not submit identifiable or sensitive data. Passing the gate does not establish measurement accuracy, anatomical validity, swimming technique, safety, or readiness for clinical or talent-selection use. Coach review, capture conditions and independent validation are required.

The MIT license applies only to the files in this standalone repository, not the private Eye of the Phoenix system, branding, or athlete records. See LICENSE and CITATION.cff.

Source repository: https://github.com/lakersgursoy-cloud/phoenix-quality-gate

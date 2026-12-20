# Phoenix Quality Gate
A small, dependency-free JavaScript extraction of the Eye of the Phoenix pilot's temporal coverage gate, from Çukurambar Spor Kulübü (ÇSK), Ankara, Türkiye. Project lead: Yiğit Gürsoy.

## Purpose
Reject weak or incomplete angle observations before a coach considers them. Input consists solely of 12 samples with relative time in seconds and a two-dimensional joint angle in degrees (or null for a missing observation). It does not detect poses, process footage, identify people, or score athletes.

## Run
```sh
npm test
```
```js
import {inspectChannel} from './index.mjs';
const synthetic = Array.from({length:12},(_,i)=>({t:i*.3,angle:50+i*3}));
console.log(inspectChannel(synthetic)); // 12 observed samples, trimmed span 27 degrees
```
At least 8 observed samples, a time span of at least 1 s and 65% of the clip duration, and no gap over 3.25 nominal intervals are required. One extreme is trimmed at each end. Null means do not use the measurement. The output is not a confidence percentage or clinical/technical assessment.

## Privacy and limits
No footage, names, records, models, API credentials, private infrastructure, or real athlete data are included. Do not submit identifiable data. This module uses no network or storage. Its thresholds are engineering heuristics, not independently validated swimming biomechanics; passing the gate does not establish measurement accuracy. Use coach review and appropriate capture conditions. No medical, talent-selection or performance claims.

License: MIT. This release covers only the files in this standalone module, not the private Eye of the Phoenix system, branding, or any athlete records.

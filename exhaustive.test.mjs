import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectChannel} from './index.mjs';

const sequence = (step=.25, offset=0) =>
  Array.from({length:12}, (_,i) => ({t:offset+i*step, angle:20+i*10}));

// All subsets of 12 positions. With regular .25 s spacing, the pilot gate
// allows a jump of no more than three sample intervals.
for (let mask=0; mask<4096; mask++) {
  test('coverage mask '+mask.toString(2).padStart(12,'0'), () => {
    const positions = Array.from({length:12},(_,i)=>i).filter(i=>mask & (1<<i));
    const input = sequence().map((s,i)=>({...s,angle:(mask & (1<<i))?s.angle:null}));
    const expected = positions.length>=8 &&
      (positions.at(-1)-positions[0])*.25>=1 &&
      (positions.at(-1)-positions[0])>=11*.65 &&
      positions.slice(1).every((v,i)=>v-positions[i]<=3);
    const actual = inspectChannel(input);
    if (!expected) assert.equal(actual,null);
    else {
      assert.equal(actual.count,positions.length);
      assert.equal(actual.durationSeconds,2.75);
      assert.equal(actual.low.timeSeconds,positions[1]*.25);
      assert.equal(actual.high.timeSeconds,positions.at(-2)*.25);
      assert.equal(actual.spanDegrees,(positions.at(-2)-positions[1])*10);
    }
  });
}
test('exact one-second accepted, below one second rejected',()=>{
  const exact=Array.from({length:12},(_,i)=>({t:i/11,angle:90}));
  assert.equal(inspectChannel(exact).durationSeconds,1);
  assert.equal(inspectChannel(exact.map(s=>({...s,t:s.t*.999}))),null);
});
test('constant and tied angles are deterministic',()=>{
  const x=sequence().map(s=>({...s,angle:90}));
  const r=inspectChannel(x);
  assert.equal(r.spanDegrees,0);
  assert.equal(r.low.timeSeconds,.25);
  assert.equal(r.high.timeSeconds,2.5);
});
test('angle boundary 0 and 180 allowed',()=>{
  const x=sequence();x[1].angle=0;x[9].angle=180;
  assert.ok(inspectChannel(x));
});
test('nonfinite, negative, nonnumeric time rejected',()=>{
  for(const t of [Infinity,NaN,-1,'0',null,undefined]){
    const x=sequence();x[0].t=t;assert.equal(inspectChannel(x),null);
  }
});
test('sparse array, missing props, non-plain objects rejected',()=>{
  const sparse=sequence();delete sparse[3];assert.equal(inspectChannel(sparse),null);
  const missing=sequence();delete missing[2].angle;assert.equal(inspectChannel(missing),null);
  const inherited=sequence();inherited[0]=Object.create({t:0,angle:20});assert.equal(inspectChannel(inherited),null);
  const extra=sequence();Object.defineProperty(extra[0],'id',{value:'synthetic'});assert.equal(inspectChannel(extra),null);
  const symbol=sequence();symbol[0][Symbol('id')]='synthetic';assert.equal(inspectChannel(symbol),null);
});
test('accessors rejected without invoking them',()=>{
  const input=sequence();Object.defineProperty(input[0],'angle',{enumerable:true,get(){throw new Error('not read')}});
  assert.equal(inspectChannel(input),null);
  Object.defineProperty(input,0,{get(){throw new Error('not read')}});
  assert.equal(inspectChannel(input),null);
});
test('source input untouched, results contain only numeric summaries',()=>{
  const input=sequence().map(s=>Object.freeze(s));Object.freeze(input);
  const before=JSON.stringify(input);const r=inspectChannel(input);
  assert.equal(JSON.stringify(input),before);
  assert.deepEqual(Object.keys(r).sort(),['count','durationSeconds','high','low','spanDegrees']);
  assert.deepEqual(Object.keys(r.low).sort(),['angle','timeSeconds']);
  assert.deepEqual(Object.keys(r.high).sort(),['angle','timeSeconds']);
});
test('translation invariance (relative output)',()=>{
  assert.deepEqual(inspectChannel(sequence(.25,1024)),inspectChannel(sequence(.25,0)));
});
test('irregular timestamp gap rejected even with complete observations',()=>{
  const x=sequence();for(let i=6;i<12;i++)x[i].t+=3;
  assert.equal(inspectChannel(x),null);
});

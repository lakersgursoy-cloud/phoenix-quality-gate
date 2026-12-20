import { inspectChannel } from './index.mjs';

const samples = Array.from({length:12}, (_,i) => ({t:i*.25,angle:50+i*3}));
console.log(JSON.stringify(inspectChannel(samples), null, 2));

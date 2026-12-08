import assert from 'node:assert/strict';
import {fanSlots,wrapFanIndex,gestureDirection,textureItems} from '../js/texture-fan.js';
import {productById} from '../js/data.js';
assert.equal(wrapFanIndex(-1),3);
assert.equal(wrapFanIndex(4),0);
assert.equal(wrapFanIndex(9),1);
for(let active=0;active<4;active++){
 const poses=fanSlots(active),selected=poses[active];
 assert.deepEqual(poses.map(p=>p.slot).sort((a,b)=>a-b),[-1.5,-.5,.5,1.5]);
 assert.equal(selected.slot,-.5);
 assert.equal(selected.depth,Math.max(...poses.map(p=>p.depth)));
 assert.ok(selected.scale>1&&selected.lift<0);
 assert.equal(productById(textureItems[active].id).id,textureItems[active].id);
}
assert.equal(gestureDirection(-100,10),1);
assert.equal(gestureDirection(100,10),-1);
assert.equal(gestureDirection(30,0),0);
assert.equal(gestureDirection(70,100),0);
assert.equal(gestureDirection(42,0),-1);
console.log('PASS texture fan state, unique positions, selected depth, product mapping, swipe thresholds.');

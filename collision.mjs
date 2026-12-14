import assert from 'node:assert/strict'
import {Scene} from 'three'
import {build} from './world.js'
globalThis.document={createElement:()=>({getContext(){return new Proxy({canvas:this},{get:(o,k)=>o[k]||(()=>{})})}})}
const canWalk=build(new Scene())
assert(!canWalk(0,0))
assert(!canWalk(-42,-28))
assert(!canWalk(18,18))
assert(!canWalk(0,62))
for(const [x,z,X,Z] of [[-11,39,-11,9],[-11,9,-43,9],[-43,9,-43,2],[-43,2,-40,-19],[-40,-19,22,-19]]){
 for(let j=0;j<=500;j++)assert(canWalk(x+(X-x)*j/500,z+(Z-z)*j/500))
}

"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const T=require("./timeline-engine.js");
const base=()=>[T.createClip({id:"a",assetId:"asset-a",sourceDuration:12,start:2})];
test("creates clips with source and timeline bounds",()=>{const c=base()[0];assert.equal(c.duration,12);assert.equal(c.start,2);});
test("splits a clip without losing source continuity",()=>{const parts=T.splitClip(base(),"a",8,"b");assert.equal(parts.length,2);assert.equal(parts[0].duration,6);assert.equal(parts[1].sourceIn,6);assert.equal(parts[1].start,8);assert.equal(parts[0].sourceOut,parts[1].sourceIn);});
test("rejects split points outside clip",()=>{assert.throws(()=>T.splitClip(base(),"a",2,"b"),RangeError);assert.throws(()=>T.splitClip(base(),"a",14,"b"),RangeError);});
test("trims the start while preserving source alignment",()=>{const clips=T.trimClip(base(),"a","start",5);assert.equal(clips[0].start,5);assert.equal(clips[0].sourceIn,3);assert.equal(clips[0].duration,9);});
test("trims the end",()=>{const clips=T.trimClip(base(),"a","end",9);assert.equal(clips[0].sourceOut,7);assert.equal(clips[0].duration,7);});
test("maps timeline time to source time",()=>{const c=base()[0];assert.equal(T.sourceTimeAt(c,7),5);assert.equal(T.locateClip([c],8).id,"a");assert.equal(T.locateClip([c],14),null);});
test("calculates total timeline duration",()=>{const clips=[T.createClip({id:"a",sourceDuration:4,start:0}),T.createClip({id:"b",sourceDuration:3,start:7})];assert.equal(T.timelineDuration(clips),10);});
test("rejects invalid ranges and duplicate IDs",()=>{assert.throws(()=>T.createClip({id:"x",sourceDuration:3,sourceIn:2,sourceOut:1}),RangeError);assert.throws(()=>T.validateTimeline([...base(),...base()]),/duplicate/);});

test("clip volume defaults to full volume and validates the range",()=>{
 const clip=T.createClip({id:"volume",sourceDuration:10});
 assert.equal(clip.volume,1);
 assert.equal(T.createClip({id:"quiet",sourceDuration:10,volume:0}).volume,0);
 assert.equal(T.createClip({id:"half",sourceDuration:10,volume:.5}).volume,.5);
 assert.throws(()=>T.createClip({id:"too-loud",sourceDuration:10,volume:1.1}),/volume/);
 assert.throws(()=>T.createClip({id:"negative",sourceDuration:10,volume:-.1}),/volume/);
});

test("clip fades default to zero and validate their duration",()=>{
 const base={id:"fade",sourceDuration:10};
 assert.equal(T.createClip(base).fadeIn,0);
 assert.equal(T.createClip(base).fadeOut,0);
 const clip=T.createClip({...base,fadeIn:2,fadeOut:3});
 assert.equal(clip.fadeIn,2);
 assert.equal(clip.fadeOut,3);
 assert.throws(()=>T.createClip({...base,fadeIn:-1}),/fade/);
 assert.throws(()=>T.createClip({...base,fadeOut:11}),/fade/);
});

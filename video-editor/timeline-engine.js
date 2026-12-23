(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.ToolwiseTimeline=factory();})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const EPSILON=0.000001;
  function finite(value,name){if(!Number.isFinite(value))throw new TypeError(name+" must be a finite number");}
  function createClip(input){
    if(!input||typeof input.id!=="string"||!input.id)throw new TypeError("clip id is required");
    finite(input.sourceDuration,"sourceDuration");
    const sourceDuration=Math.max(0,input.sourceDuration);
    const sourceIn=input.sourceIn===undefined?0:input.sourceIn;
    const sourceOut=input.sourceOut===undefined?sourceDuration:input.sourceOut;
    const start=input.start===undefined?0:input.start;
    finite(sourceIn,"sourceIn");finite(sourceOut,"sourceOut");finite(start,"start");
    if(sourceIn<0||sourceOut>sourceDuration+EPSILON||sourceOut-sourceIn<=EPSILON||start<0)throw new RangeError("clip bounds are invalid");
    const volume=input.volume===undefined?1:input.volume;finite(volume,"volume");if(volume<0||volume>1)throw new RangeError("volume must be between 0 and 1");\n    const fadeIn=input.fadeIn===undefined?0:input.fadeIn,fadeOut=input.fadeOut===undefined?0:input.fadeOut;finite(fadeIn,"fadeIn");finite(fadeOut,"fadeOut");if(fadeIn<0||fadeOut<0||fadeIn>sourceOut-sourceIn||fadeOut>sourceOut-sourceIn)throw new RangeError("fade durations must be within clip duration");
    return Object.freeze({id:input.id,assetId:input.assetId||input.id,kind:input.kind||"video",start,sourceIn,sourceOut,sourceDuration,duration:sourceOut-sourceIn,volume,fadeIn,fadeOut});
  }
  function sort(clips){return clips.slice().sort((a,b)=>a.start-b.start||a.id.localeCompare(b.id));}
  function timelineDuration(clips){return clips.reduce((end,c)=>Math.max(end,c.start+c.duration),0);}
  function splitClip(clips,id,atTimelineTime,nextId){
    finite(atTimelineTime,"split time");
    const original=clips.find(c=>c.id===id);if(!original)throw new Error("clip not found");
    const offset=atTimelineTime-original.start;
    if(offset<=EPSILON||offset>=original.duration-EPSILON)throw new RangeError("split point must be inside the clip");
    const left=createClip({...original,sourceOut:original.sourceIn+offset});
    const right=createClip({...original,id:nextId,sourceIn:original.sourceIn+offset,start:atTimelineTime});
    return sort(clips.filter(c=>c.id!==id).concat(left,right));
  }
  function trimClip(clips,id,edge,value){
    finite(value,"trim value");
    const original=clips.find(c=>c.id===id);if(!original)throw new Error("clip not found");
    let sourceIn=original.sourceIn,sourceOut=original.sourceOut,start=original.start;
    if(edge==="start"){const delta=value-start;sourceIn+=delta;start=value;}
    else if(edge==="end"){sourceOut=original.sourceIn+value-original.start;}
    else throw new TypeError("edge must be start or end");
    const updated=createClip({...original,sourceIn,sourceOut,start});
    return sort(clips.filter(c=>c.id!==id).concat(updated));
  }
  function locateClip(clips,time){finite(time,"timeline time");return sort(clips).find(c=>time>=c.start&&time<c.start+c.duration)||null;}
  function sourceTimeAt(clip,timelineTime){finite(timelineTime,"timeline time");if(!clip||timelineTime<clip.start||timelineTime>clip.start+clip.duration)throw new RangeError("time is outside clip");return clip.sourceIn+(timelineTime-clip.start);}
  function validateTimeline(clips){
    if(!Array.isArray(clips))throw new TypeError("clips must be an array");
    const ids=new Set();for(const c of clips){if(ids.has(c.id))throw new Error("duplicate clip id: "+c.id);ids.add(c.id);createClip(c);}
    return true;
  }
  return Object.freeze({createClip,sort,timelineDuration,splitClip,trimClip,locateClip,sourceTimeAt,validateTimeline});
});
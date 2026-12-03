import {ref,nextTick,onMounted,onBeforeUnmount} from 'vue';
export const clampZoom=value=>Math.max(.3,Math.min(2.5,value));
export function useTrendViewport(){
 const viewer=ref(null),scroller=ref(null),zoom=ref(1),expanded=ref(false),landscape=ref(false),hint=ref(''),busy=ref(false);
 let pinch=null,oldOverflow='',suppressUntil=0;
 async function setZoom(value,point){const el=scroller.value;if(!el)return;const z=clampZoom(value),r=el.getBoundingClientRect(),rotated=landscape.value&&window.innerHeight>window.innerWidth,x=point?(rotated?point.y-r.top:point.x-r.left):el.clientWidth/2,y=point?(rotated?r.right-point.x:point.y-r.top):el.clientHeight/2,ratio=z/zoom.value,left=(el.scrollLeft+x)*ratio-x,top=(el.scrollTop+y)*ratio-y;zoom.value=z;await nextTick();el.scrollLeft=left;el.scrollTop=top;}
 function touchStart(e){if(e.touches.length===2){e.preventDefault();const [a,b]=e.touches;pinch={distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),zoom:zoom.value};suppressUntil=Date.now()+700;}}
 function touchMove(e){if(e.touches.length===2){e.preventDefault();if(!pinch){touchStart(e);return;}const [a,b]=e.touches;setZoom(pinch.zoom*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/Math.max(1,pinch.distance),{x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2});suppressUntil=Date.now()+700;}}
 function touchEnd(){pinch=null;}
 function clickGuard(e){if(Date.now()<suppressUntil){e.preventDefault();e.stopPropagation();}}
 // Use an in-page viewer so mobile browsers need no fullscreen or orientation permission.
 function restore(){if(!expanded.value)return;expanded.value=false;landscape.value=false;document.body.style.overflow=oldOverflow;}
 async function enter(horizontal=false){if(busy.value)return;busy.value=true;hint.value='';try{if(!expanded.value){oldOverflow=document.body.style.overflow;expanded.value=true;document.body.style.overflow='hidden';}landscape.value=horizontal;await nextTick();}finally{busy.value=false;}}
 async function leave(){restore();await nextTick();}
 function key(e){if(e.key==='Escape'&&expanded.value)leave();}
 onMounted(()=>{const el=scroller.value;el.addEventListener('touchstart',touchStart,{passive:false});el.addEventListener('touchmove',touchMove,{passive:false});el.addEventListener('touchend',touchEnd);el.addEventListener('touchcancel',touchEnd);el.addEventListener('click',clickGuard,true);document.addEventListener('keydown',key);});
 onBeforeUnmount(()=>{const el=scroller.value;el?.removeEventListener('touchstart',touchStart);el?.removeEventListener('touchmove',touchMove);el?.removeEventListener('touchend',touchEnd);el?.removeEventListener('touchcancel',touchEnd);el?.removeEventListener('click',clickGuard,true);document.removeEventListener('keydown',key);restore();});
 return {viewer,scroller,zoom,expanded,landscape,hint,busy,setZoom,enter,leave};
}


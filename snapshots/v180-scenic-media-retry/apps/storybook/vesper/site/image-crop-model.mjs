// Returns pixel edges within the source, keeping the chosen focus as close to the crop centre as possible.
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export const formats=[
 {id:'wide',name:'Wide',ratio:16/9,display:'16:9'},
 {id:'square',name:'Square',ratio:1,display:'1:1'},
 {id:'portrait',name:'Portrait',ratio:4/5,display:'4:5'},
];
export function cropWindow(width,height,ratio,focus){
 if(![width,height,ratio].every(n=>Number.isFinite(n)&&n>0))throw new RangeError('Invalid image dimensions or frame');
 const x=Number.isFinite(focus?.x)?clamp(focus.x,0,1):0.5;
 const y=Number.isFinite(focus?.y)?clamp(focus.y,0,1):0.5;
 const w=Math.min(width,height*ratio);
 const h=Math.min(height,width/ratio);
 return {x:clamp(x*width-w/2,0,width-w),y:clamp(y*height-h/2,0,height-h),width:w,height:h};
}
export function cropObjectPosition(width,height,crop){
 const dx=width-crop.width,dy=height-crop.height;
 const x=dx>1e-8?clamp(crop.x/dx,0,1)*100:50;
 const y=dy>1e-8?clamp(crop.y/dy,0,1)*100:50;
 return {x,y};
}


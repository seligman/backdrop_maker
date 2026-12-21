// An in-memory worker avoids blocking the controls. The same renderer works
// synchronously if the browser does not allow workers from a local file.
function canvasOf(width){
  const el=document.createElement('canvas');el.width=width;el.height=width*9/16;return el;
}
let workerUrl=null;
try{
  if(window.Worker&&window.OffscreenCanvas&&window.OffscreenCanvas.prototype.transferToImageBitmap){
    const source=subdue.toString()+'\n'+paint.toString()+'\nonmessage=function(e){const {width,state}=e.data;try{const canvas=new OffscreenCanvas(width,width*9/16);paint(canvas,state);const image=canvas.transferToImageBitmap();postMessage({image},[image])}catch(error){postMessage({error:String(error)})}}';
    workerUrl=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
  }
}catch{}
function localDraw(job){
  setTimeout(()=>{
    if(!job.valid()){job.done(null);return}
    try{const image=canvasOf(job.width);paint(image,job.state);job.done(image)}catch(e){job.fail(e)}
  },0);
}
// Renderers made with the same queue share its jobs, the first free one taking the next: the gallery's two
// tile workers, so that no tile waits behind a slow one (All The Colors) while the other worker is idle.
function renderer(queue=[],wake=[]){
  let worker=null,busy=false;
  wake.push(next);
  function next(){
    if(busy)return;
    while(queue.length&&!queue[0].valid())queue.shift().done(null);
    const job=queue.shift();if(!job)return;
    busy=true;
    const finish=()=>{busy=false;next()};
    const local=()=>localDraw({...job,done:result=>{job.done(result);finish()},fail:e=>{job.fail(e);finish()}});
    // A worker that cannot start or dies takes every renderer to the main thread; one failed paint only retries here.
    const fallback=()=>{if(worker)worker.terminate();worker=null;workerUrl=null;local()};
    if(!workerUrl){fallback();return}
    try{
      if(!worker)worker=new Worker(workerUrl);
      worker.onerror=e=>{e.preventDefault();fallback()};
      worker.onmessage=e=>{
        if(e.data.error){local();return}
        job.done(e.data.image);finish();
      };
      worker.postMessage({state:job.state,width:job.width});
    }catch{fallback()}
  }
  return (state,width,valid=()=>true)=>new Promise((done,fail)=>{queue.push({state:clone(state),width,valid,done,fail});for(const w of wake)w()});
}
function put(el,image){
  if(el.width!==image.width||el.height!==image.height){el.width=image.width;el.height=image.height}
  el.getContext('2d',{alpha:false}).drawImage(image,0,0);image.close?.();
}
const tileJobs=[],tileWake=[],tileRender=[renderer(tileJobs,tileWake),renderer(tileJobs,tileWake)],liveRender=renderer(),quickRender=renderer(),pngRender=renderer();
const thumbCache=new Map();
let thumbIndex=0;
// Store a single unmodified thumbnail per design variation. The gallery can
// then switch between all three finishes without regenerating its artwork.
const normalVersion=st=>({...st,subdued:false,darkText:false});
const imageKey=st=>key(st.subdued?st:normalVersion(st));
const queuedTiles=new WeakMap();
const nearView='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  for(const entry of entries){
    const box=entry.target;
    if(!entry.isIntersecting||!box.isConnected||!queuedTiles.has(box))continue;
    nearView.unobserve(box);
    tileImage(box,queuedTiles.get(box));
    queuedTiles.delete(box);
  }
},{rootMargin:'400px 0px'}):null;
function scheduleTile(box,state){
  box.style.background=state.subdued?(state.darkText?'#e9e9ec':'#18191f'):'linear-gradient(130deg,'+state.colors[0]+','+state.colors[1]+')';
  if(nearView){queuedTiles.set(box,state);nearView.observe(box)}
  else tileImage(box,state);
}
function tileImage(box,state){
  const normal=normalVersion(state),id=key(normal);
  const use=canvas=>{
    let c=canvas;
    if(state.subdued||canvas.isConnected){
      c=canvasOf(canvas.width);put(c,canvas);
      if(state.subdued)subdue(c,state.darkText);
    }
    box.replaceChildren(c);box.classList.add('ready');
  };
  if(thumbCache.has(id)){
    const hit=thumbCache.get(id);thumbCache.delete(id);thumbCache.set(id,hit);
    use(hit);return;
  }
  const wanted=()=>box.isConnected&&!$('#galleryPage').hidden;
  tileRender[thumbIndex++%2](normal,640,wanted).then(image=>{
    if(!image)return;
    const c=canvasOf(image.width);put(c,image);
    thumbCache.set(id,c);
    if(thumbCache.size>60)thumbCache.delete(thumbCache.keys().next().value);
    if(wanted())use(c);
  }).catch(report);
}

function report(error){console.error(error);say('Could not draw the wallpaper. Try resetting this design.')}
const preview=$('#preview');
let version=0,pageVersion=0,paintTimer,delayTimer,lastFull='',readyPaint=null,startPending=null,displayed=0,previewAt=0;
// How long each design last took at full size here: slow ones show a quick draft first.
const drawTime=new Map();
function requestPreview(drag=false){
  if(pageOn()){++version;updatePage(drag);return}
  const serial=++version,page=pageVersion,obj=clone(active.state),width=previewWidth();
  previewAt=width;
  const id=imageKey(obj)+':'+width;
  const valid=()=>version===serial&&!$('#editPage').hidden;
  const busy=$('.processing');
  clearTimeout(paintTimer);clearTimeout(delayTimer);busy.hidden=true;
  startPending=null;readyPaint=null;
  if(lastFull===id){displayed=serial;return}
  delayTimer=setTimeout(()=>{if(valid())busy.hidden=false},360);
  // All The Colors grows one grid however small the picture, and each worker keeps its own: its drafts are
  // drawn by the worker that holds the grid (in a tenth of a second or so), and only while a control is dragged.
  const oneGrid=obj.id==='allcolors';
  const render=async(size)=>{
    try{
      const t0=performance.now(),image=await (size===width||oneGrid?liveRender:quickRender)(obj,size,valid);
      if(!image)return;
      if(size===width)drawTime.set(obj.id+':'+width,performance.now()-t0);
      // During a drag keep showing the most recent completed draft.
      // Never replace a finished image with an older pass or another design.
      if(pageVersion!==page||displayed>=serial||(!valid()&&size===width)){image.close?.();return}
      put(preview,image);lastFull=size===width?id:'';
      if(size===width)displayed=serial;
    }catch(e){if(valid())report(e)}
    finally{if(valid()&&size===width){busy.hidden=true;clearTimeout(delayTimer)}}
  };
  const cost=drawTime.get(obj.id+':'+width)??(['marble','paper','silk','galaxy','coast','rings'].includes(obj.id)?1e3:0);
  if(drag||!oneGrid&&(width>2560||cost>160)){
    // Keep controls responsive and refine to native resolution after input settles.
    render(drag?736:896);
    startPending=()=>{
      clearTimeout(paintTimer);startPending=null;
      if(valid())readyPaint=render(width);
    };
    paintTimer=setTimeout(startPending,drag?160:85);
  }else{readyPaint=render(width)}
}
function thumbIntoPreview(state){
  const c=thumbCache.get(key(normalVersion(state)));lastFull='';
  if(c){put(preview,c);if(state.subdued)subdue(preview,state.darkText)}
  else{
    preview.width=960;preview.height=540;
    const g=preview.getContext('2d');g.fillStyle=state.colors[0];g.fillRect(0,0,960,540);
  }
}

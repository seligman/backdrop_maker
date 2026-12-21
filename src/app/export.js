// PNG sizes. The engine draws a 16:9 picture, so any other shape is the part of the 16:9 picture that
// covers it, centred unless the frame on the preview is moved; the preview marks that part.
const SIZES=[
  ['Desktop',[[1366,768,'HD laptop'],[1440,900,'Laptop, 16:10'],[1920,1080,'Full HD'],[1920,1200,'WUXGA, 16:10'],[2560,1440,'QHD'],
    [2560,1600,'WQXGA, 16:10'],[2560,1664,'MacBook Air 13″'],[2880,1864,'MacBook Air 15″'],[3024,1964,'MacBook Pro 14″'],
    [3456,2234,'MacBook Pro 16″'],[3440,1440,'Ultrawide'],[3840,2160,'4K UHD'],[5120,1440,'Super ultrawide'],[5120,2880,'5K'],[6016,3384,'6K']]],
  ['iPhone',[[750,1334,'iPhone SE'],[1170,2532,'iPhone 12, 13, 14, 16e'],[1179,2556,'iPhone 14 Pro, 15, 16'],[1206,2622,'iPhone 16 Pro, 17, 17 Pro, 18 Pro'],
    [1260,2736,'iPhone Air'],[1284,2778,'iPhone 12 Pro Max, 13 Pro Max, 14 Plus'],[1290,2796,'iPhone 14 Pro Max, 15 Plus, 15 Pro Max, 16 Plus'],
    [1320,2868,'iPhone 16 Pro Max, 17 Pro Max, 18 Pro Max'],[1398,2034,'iPhone Duo, outer screen'],
    [2670,1878,'iPhone Duo, inner screen (open)']]],
  ['Android',[[1080,2340,'Galaxy S24, S25'],[1080,2400,'Full HD+, 20:9'],[1080,2424,'Pixel 9, 10'],[1280,2856,'Pixel 9 Pro, 10 Pro'],
    [1344,2992,'Pixel 9 Pro XL, 10 Pro XL'],[1440,3120,'Galaxy S Ultra']]]
];
const MIN_SIDE=160,MAX_SIDE=8192,PREVIEW_MAX=3840;
const PHONES=new Set(SIZES.filter(([group])=>group!=='Desktop').flatMap(([,list])=>list.map(([w,h])=>w+'x'+h)));
const side=n=>Math.min(MAX_SIDE,Math.max(MIN_SIDE,Math.round(n)));
const sizeName=(w,h)=>w+' × '+h;
const resolution=$('#resolution'),sizeText=$('#sizeText'),customBox=$('#customSize'),customW=$('#customW'),customH=$('#customH');
let custom=(a=>Array.isArray(a)&&a.length===2&&a.every(n=>Number.isFinite(n))?a.map(side):[2560,1440])(load('customSize',null));
// Chrome and Edge fold the page's zoom into devicePixelRatio but not into screen.width (Firefox
// scales both and Safari neither), so divide it out there, when the window's width bears it out.
const ZOOMS=[.25,1/3,.5,2/3,.75,.8,.9,1,1.1,1.25,1.5,1.75,2,2.5,3,4,5];
function pageZoom(){
  if(!navigator.userAgentData||!outerWidth||!innerWidth)return 1;
  const z=ZOOMS.reduce((a,b)=>Math.abs(outerWidth-innerWidth*b)<Math.abs(outerWidth-innerWidth*a)?b:a);
  // Browser chrome only adds width: a restored window on Windows counts its 8 px borders in outerWidth, and
  // innerWidth is whole CSS pixels. A side panel or docked developer tools leave more than that: don't guess then.
  // A real zoom also leaves a window at least as tall as the zoomed page, and an OS scale of at least 1, except that
  // ChromeOS's Display size goes down to 0.84 on screens up to 1920 px (so 2600 leaves room for odd panels); below 1
  // the window's rounding to whole device pixels can also leave outerWidth up to a pixel shorter.
  const gap=outerWidth-innerWidth*z,os=devicePixelRatio/z;
  return gap>=-1-z&&gap<=17+z&&outerHeight>=innerHeight*z-z&&(os>.99||os>.83&&
    navigator.userAgentData.platform==='Chrome OS'&&Math.max(screen.width,screen.height)*os<2600)?z:1;
}
// The screen in device pixels; a preset within a few pixels (either way round) is taken to be what it is.
function measureDisplay(){
  const r=(window.devicePixelRatio||1)/pageZoom();
  let w=side(screen.width*r),h=side(screen.height*r);
  // A phone's wallpaper is upright whichever way it is held (Android turns screen.width with the phone, iOS doesn't).
  if(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600&&w>h)[w,h]=[h,w];
  for(const [,list] of SIZES)for(const [a,b] of list){
    if(Math.abs(a-w)<=4&&Math.abs(b-h)<=4)return [a,b];
    if(Math.abs(b-w)<=4&&Math.abs(a-h)<=4)return [b,a];
  }
  return [w,h];
}
// One measured value serves the label, the crop mark, the preview and the export, so they can't disagree.
let display=measureDisplay();
const displaySize=()=>[...display];
function sizeOf(v){
  if(v==='display')return displaySize();
  if(v==='custom')return [...custom];
  const m=/^(\d+)x(\d+)$/.exec(v);return m?[+m[1],+m[2]]:[1920,1080];
}
function chosenSize(){return sizeOf(resolution.value)}
// The 16:9 picture that covers w × h, its width a multiple of 16 so its height is whole.
function coverOf(w,h){const cw=Math.ceil(Math.max(w,h*16/9)/16)*16;return {w:cw,h:cw*9/16}}
// Up to PREVIEW_MAX the preview is the export's own picture, so Export reuses it. Past that the export
// is drawn on its own anyway, so the preview need only be as sharp as this screen (in the lightbox too).
const previewWidth=()=>{
  const [w,h]=chosenSize(),cw=coverOf(w,h).w;if(cw<=PREVIEW_MAX)return cw;
  const shown=Math.ceil(Math.max(...display)/16)*16;
  return Math.min(PREVIEW_MAX,Math.max(1920,shown));
};
// Where w × h sits in its cover, in cover pixels, whole pixels so nothing is resampled. The part sits where the frame
// was left, centred by default; an axis with no travel is always centred.
function cropIn(w,h,at=active?.crop){const c=coverOf(w,h),mx=w/c.w<=.99,my=h/c.h<=.99,fx=mx&&at?at.x:.5,fy=my&&at?at.y:.5;return {c,x:Math.floor((c.w-w)*fx),y:Math.floor((c.h-h)*fy),fx,fy,mx,my}}
// Whether this browser can draw a canvas this big (Safari on iPhone and iPad stops at 16.7 million pixels).
const fitCache=new Map();
function canvasFits(w,h){
  const k=w+'x'+h;if(fitCache.has(k))return fitCache.get(k);
  let ok=false;
  try{
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d');
    if(g){g.fillStyle='#fff';g.fillRect(w-1,h-1,1,1);ok=g.getImageData(w-1,h-1,1,1).data[3]===255}
    c.width=c.height=0;
  }catch{ok=false}
  fitCache.set(k,ok);return ok;
}
// The widest 16:9 picture up to `width` that the browser can draw.
function drawableWidth(width){
  let w=width;
  while(w>1920&&!canvasFits(w,w*9/16))w=Math.max(1920,Math.floor(w*.85/16)*16);
  return w;
}
function fillSizes(){
  const opt=(value,text)=>{const o=document.createElement('option');o.value=value;o.textContent=text;return o};
  const [dw,dh]=displaySize();
  resolution.replaceChildren(opt('display','This display · '+sizeName(dw,dh)));
  for(const [group,list] of SIZES){
    const g=document.createElement('optgroup');g.label=group;
    for(const [w,h,label] of list)g.append(opt(w+'x'+h,sizeName(w,h)+' · '+label));
    resolution.append(g);
  }
  resolution.append(opt('custom','Custom size…'));
}
function refreshDisplay(){
  display=measureDisplay();
  const o=resolution.querySelector('option[value="display"]'),[w,h]=display,text='This display · '+sizeName(w,h);
  const changed=o.textContent!==text;
  if(changed){o.textContent=text;if(resolution.value==='display')showSize()}
  // Past PREVIEW_MAX the preview is as sharp as the screen: a move to a sharper screen redraws it.
  if(active&&!$('#editPage').hidden&&(changed&&resolution.value==='display'||!pageOn()&&previewWidth()>previewAt))requestPreview();
}
function placeMark(){
  const [w,h]=chosenSize(),{c,x,y,mx,my}=cropIn(w,h),mark=$('#cropMark');
  // A crop under 1% each way (1366 × 768 in its 1376 × 774 cover) is not worth marking.
  mark.hidden=!mx&&!my;
  Object.assign(mark.style,{left:x/c.w*100+'%',top:y/c.h*100+'%',width:w/c.w*100+'%',height:h/c.h*100+'%',touchAction:mx&&my?'none':mx?'pan-y':'pan-x'});
}
function showSize(){
  const [w,h]=chosenSize(),isCustom=resolution.value==='custom';
  sizeText.textContent=isCustom?'Custom':sizeName(w,h);
  $('#dockSize').textContent=sizeName(w,h);
  $('#sizeIcon').innerHTML=icon(h>w||PHONES.has(w+'x'+h)?'phone':'monitor');
  customBox.hidden=!isCustom;
  if(isCustom){customW.value=custom[0];customH.value=custom[1]}
  placeMark();
  label(resolution,'PNG size: '+(isCustom?'custom, ':'')+sizeName(w,h));
}
const cropMark=$('#cropMark');let dragCrop=null,lastTap=null;
// The frame's spot is the session's; a saved variation showing it keeps it too.
const keepCrop=()=>{const i=savedIndex(active.state);if(i>=0){saved[i].crop={...active.crop};store('saved',saved)}};
cropMark.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||!active)return;
  e.preventDefault();cropMark.setPointerCapture(e.pointerId);
  const [w,h]=chosenSize(),{c,fx,fy,mx,my}=cropIn(w,h),r=art.getBoundingClientRect();
  dragCrop={id:e.pointerId,x:e.clientX,y:e.clientY,fx,fy,mx,my,tx:r.width*(c.w-w)/c.w,ty:r.height*(c.h-h)/c.h,moved:false};
};
cropMark.onpointermove=e=>{
  const d=dragCrop;if(d?.id!==e.pointerId)return;
  const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.moved&&Math.hypot(dx,dy)<=6)return;d.moved=true;
  const clamp=v=>Math.min(1,Math.max(0,v));
  if(d.mx)active.crop.x=clamp(d.fx+dx/d.tx);if(d.my)active.crop.y=clamp(d.fy+dy/d.ty);
  placeMark();
};
cropMark.onpointerup=e=>{
  const d=dragCrop;if(d?.id!==e.pointerId||d.moved)return;
  if(lastTap&&e.timeStamp-lastTap.t<300&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<30){lastTap=null;active.crop={x:.5,y:.5};placeMark();keepCrop()}
  else lastTap={t:e.timeStamp,x:e.clientX,y:e.clientY};
};
cropMark.onlostpointercapture=()=>{if(dragCrop?.moved)keepCrop();dragCrop=null};
// From the keyboard: the arrows move the frame along the axes it can move on (Shift for bigger steps), Home centres it.
// A saved variation keeps the spot when the key comes up, so a held key doesn't rewrite the saved list at each repeat.
cropMark.onkeydown=e=>{
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!active||!dir&&e.key!=='Home'||e.altKey||e.ctrlKey||e.metaKey)return;
  e.preventDefault();
  const [w,h]=chosenSize(),{mx,my}=cropIn(w,h),amount=e.shiftKey ? .2 : .05,move=(v,d)=>Math.min(1,Math.max(0,+(v+d*amount).toFixed(4)));
  if(!dir)active.crop={x:.5,y:.5};
  else{if(mx)active.crop.x=move(active.crop.x,dir[0]);if(my)active.crop.y=move(active.crop.y,dir[1])}
  placeMark();rememberSoon();
};
cropMark.onkeyup=e=>{if(active&&/^(Arrow(Left|Right|Up|Down)|Home)$/.test(e.key))keepCrop()};
fillSizes();
{
  const stored=load('size',null),old=load('width',null);
  const wanted=typeof stored==='string'?stored:old===3840?'3840x2160':old===1920?'1920x1080':'display';
  resolution.value=wanted;
  if(resolution.value!==wanted)resolution.value='display';
}
showSize();
// Picking Custom with the pointer moves on to its width; arrowing through the closed menu stays on the menu.
let sizeByPointer=false;
resolution.addEventListener('pointerdown',()=>{sizeByPointer=true});
resolution.addEventListener('keydown',()=>{sizeByPointer=false});
resolution.onchange=()=>{store('size',resolution.value);showSize();requestPreview();if(resolution.value==='custom'&&sizeByPointer)customW.focus()};
resolution.addEventListener('pointerdown',refreshDisplay);resolution.addEventListener('focus',refreshDisplay);
window.addEventListener('resize',refreshDisplay);
// Moving the window to another screen: Chromium tells the screen; elsewhere a change of pixel ratio or of
// screen size shows it.
screen.addEventListener?.('change',refreshDisplay);
(function watchRatio(){matchMedia('(resolution: '+(window.devicePixelRatio||1)+'dppx)').addEventListener('change',()=>{refreshDisplay();watchRatio()},{once:true})})();
(function watchScreen(){
  const w=screen.width,h=screen.height;   // whole numbers of a size that can be fractional, so a range
  matchMedia('(min-device-width: '+(w-.5)+'px) and (max-device-width: '+(w+.5)+'px) and (min-device-height: '+(h-.5)+'px) and (max-device-height: '+(h+.5)+'px)')
    .addEventListener('change',()=>{refreshDisplay();watchScreen()},{once:true});
})();
// Chromium gives a tab loaded in the background no outer size until it is shown (a new window, now and then, none for
// its first moments), so pageZoom() can't see the zoom yet, and no event comes when the size does: look again each
// frame (frames wait while the tab is hidden) until it has one.
if(navigator.userAgentData&&(!outerWidth||!outerHeight))requestAnimationFrame(function sized(){outerWidth&&outerHeight?refreshDisplay():requestAnimationFrame(sized)});
for(const [input,i] of [[customW,0],[customH,1]]){
  input.onchange=()=>{
    // The leading number, so "2560 px", " 1440", "1,920", "1.920", "10.000" and "1 920" read as meant; anything else,
    // "1e4" too, leaves the size as it was. NFKC turns full-width digits into 0-9 and no-break or thin spaces into spaces.
    const m=/^((?:\d{1,3}(?=[.'’])|\d)([. '’])\d{3}(?:\2\d{3})*(?!\d)|\d[\d,]*)(.*)$/s.exec(input.value.normalize('NFKC').trim());
    const n=m&&!/^(?:\.\d*)?[eE][+-]?\d/.test(m[3])?+m[1].replace(/\D/g,''):NaN;
    const next=Number.isFinite(n)&&n>0?side(n):custom[i];
    if(next===custom[i]){input.value=custom[i];return}
    custom[i]=next;store('customSize',custom);
    showSize();requestPreview();
  };
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();input.onchange()}};
}
const coarse=matchMedia('(pointer:coarse)'),sheet=$('#sheet');let sheetFiles=[],sheetUrls=[],sheetFrom=null;
function download({blob,name}){const url=URL.createObjectURL(blob),a=document.createElement('a');a.download=name;a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
// shortcut: a pause between downloads, as Chromium can drop anchor downloads started together; upgrade to a zip only if a set grows past a handful.
async function downloadAll(files){for(const [i,f] of files.entries()){if(i)await new Promise(r=>setTimeout(r,250));download(f)}}
// A phone keeps a picture from a long press on it (Save to Photos); a download there lands in Files.
function deliver(files,message){
  if(!coarse.matches){downloadAll(files);say(message);return}
  for(const u of sheetUrls)URL.revokeObjectURL(u);
  sheetFiles=files;sheetUrls=files.map(f=>URL.createObjectURL(f.blob));
  $('#sheetPics').replaceChildren(...files.map((f,i)=>{const fig=document.createElement('figure');fig.innerHTML='<img alt=""><figcaption></figcaption>';fig.firstChild.src=sheetUrls[i];fig.lastChild.textContent=sizeName(f.w,f.h);return fig}));
  $('#sheetHint').textContent=files.length>1?'Touch and hold a picture, then Save to Photos':'Touch and hold the picture, then Save to Photos';
  $('#sheetNote').textContent=message;
  const shared=files.map(f=>new File([f.blob],f.name,{type:'image/png'})),share=$('#sheetShare');
  share.hidden=!navigator.canShare?.({files:shared});
  share.onclick=()=>navigator.share({files:shared}).catch(e=>{if(e.name!=='AbortError')$('#sheetNote').textContent='Sharing failed. Use Download instead.'});
  if(!sheet.open)sheet.showModal();
}
$('#sheetDownload').onclick=()=>downloadAll(sheetFiles);
$('#sheetClose').onclick=()=>sheet.close();
// The button that started the export was disabled while it ran, so focus has nowhere to go back to (it is on the page, or
// in WebKit still in the closed sheet): give it back to that button, if it is shown.
sheet.onclose=()=>{
  for(const u of sheetUrls)URL.revokeObjectURL(u);sheetUrls=[];sheetFiles=[];$('#sheetPics').replaceChildren();
  const to=sheetFrom?.getClientRects().length?sheetFrom:$('#export'),at=document.activeElement;
  if(!at||at===document.body||sheet.contains(at))to.focus({preventScroll:true});
};
function exporting(on){const b=$('#export');b.disabled=on;b.innerHTML=on?'<i class="spinner"></i><span>Rendering</span>':icon('download')+'<span>Export PNG</span>';$('#setButton').disabled=on}
// Cut the PNG out of the 16:9 picture: whole pixels from a full-size picture, scaled from a smaller one.
function cropTo(source,w,h,at){
  const {c,x,y,fx,fy}=cropIn(w,h,at),f=source.width/c.w;
  if(f===1&&x===0&&y===0&&source.height===h&&source.width===w)return source;
  const out=document.createElement('canvas');out.width=w;out.height=h;
  const g=out.getContext('2d',{alpha:false});
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  if(f===1)g.drawImage(source,x,y,w,h,0,0,w,h);
  else g.drawImage(source,(c.w-w)*fx*f,(c.h-h)*fy*f,w*f,h*f,0,0,w,h);
  return out;
}
// The PNG for w × h from a snapshot: its own cover picture (the preview's when that is it already), cropped where the frame was.
async function pngOf(w,h,snapshot,at){
  const cover=coverOf(w,h),id=imageKey(snapshot)+':'+cover.w;
  let source=preview,drawn=cover.w,bitmap=null;
  if(lastFull!==id){
    if(cover.w<=PREVIEW_MAX){
      if(startPending)startPending();
      if(readyPaint)await readyPaint;
    }
    if(lastFull!==id){
      drawn=drawableWidth(cover.w);
      bitmap=await (snapshot.id==='allcolors'?liveRender:pngRender)(snapshot,drawn);source=bitmap;   // the preview's worker holds All The Colors' grid
    }
  }
  let target;
  // A picture that needs no crop gets a canvas of its own (put() closes the bitmap); a cropped one goes straight
  // from the bitmap into the target. Either way the bitmap is closed, also when the crop fails.
  try{
    target=cropTo(source,w,h,at);
    if(bitmap&&target===bitmap){target=canvasOf(drawn);put(target,bitmap);bitmap=null}
  }finally{bitmap?.close?.()}
  const mine=target!==preview;
  let blob;
  try{blob=await new Promise((resolve,reject)=>target.toBlob(b=>b?resolve(b):reject(new Error('PNG encoding failed')),'image/png'))}
  finally{if(mine)target.width=target.height=0}
  const name=byId[snapshot.id].name.toLowerCase().replace(/ /g,'-');
  const suffix=snapshot.subdued?(snapshot.darkText?'-subdued-dark-text':'-subdued-light-text'):'';
  return {blob,name:name+'-'+snapshot.seed+suffix+'-'+w+'x'+h+'.png',w,h,drawn,cw:cover.w};
}
$('#export').onclick=async()=>{
  sheetFrom=document.activeElement===$('#dockExport')?$('#dockExport'):$('#export');
  refreshDisplay();
  if(pageOn()){exportPage();return}
  // Snapshot at click time, even if the user continues to edit while PNG encoding runs.
  const [w,h]=chosenSize(),snapshot=clone(active.state),at={...active.crop};
  if(!canvasFits(w,h)){say('That size is more than this browser can draw. Choose a smaller one.');return}
  exporting(true);
  try{
    const png=await pngOf(w,h,snapshot,at);
    deliver([png],'PNG ready · '+sizeName(w,h)+(png.drawn<png.cw?' · drawn at '+Math.round(png.drawn/png.cw*100)+'% and scaled up, the most this browser can draw':''));
  }catch(e){console.error(e);say('PNG export failed. Please try again.')}
  finally{exporting(false)}
};
icons.layers='<path d="m12 3.5 8.5 4.75L12 13 3.5 8.25 12 3.5Z"/><path d="m3.5 12.25 8.5 4.75 8.5-4.75M3.5 16.25 12 21l8.5-4.75"/>';
$('#setButton i').innerHTML=icon('layers');
const setBox=$('#sizeSet');
// The ticked sizes, as #resolution's values, in the list's order; anything else stored is dropped.
let setSizes=(a=>Array.isArray(a)?['display',...SIZES.flatMap(([,list])=>list.map(([w,h])=>w+'x'+h)),'custom'].filter(v=>a.includes(v)):[])(load('sizeSet',null));
function setCount(){const n=new Set(setSizes.map(v=>sizeOf(v).join('x'))).size;$('#setCount').textContent=n?n+(n>1?' sizes':' size'):'Tick the sizes to export';$('#exportSet').disabled=!n}
function fillSet(){
  const row=(value,text)=>{const l=document.createElement('label');l.className='set-row';l.innerHTML='<input type="checkbox"><span></span>';l.firstChild.value=value;l.firstChild.checked=setSizes.includes(value);l.lastChild.textContent=text;return l};
  const head=text=>{const p=document.createElement('p');p.className='set-group';p.textContent=text;return p};
  $('#setList').replaceChildren(row('display','This display · '+sizeName(...displaySize())),
    ...SIZES.flatMap(([group,list])=>[head(group),...list.map(([w,h,t])=>row(w+'x'+h,sizeName(w,h)+' · '+t))]),head('Custom'),row('custom',sizeName(...custom)));
  setCount();
}
$('#setList').onchange=()=>{setSizes=all('#setList input:checked').map(c=>c.value);store('sizeSet',setSizes);setCount()};
$('#setButton').onclick=()=>{refreshDisplay();fillSet();setBox.showModal()};
$('#setClose').onclick=()=>setBox.close();
$('#exportSet').onclick=async()=>{
  setBox.close();refreshDisplay();sheetFrom=$('#setButton');
  if(pageOn()||!active)return;
  const snapshot=clone(active.state),at={...active.crop},seen=new Set(),todo=[],skipped=[];
  for(const v of setSizes){const [w,h]=sizeOf(v),k=w+'x'+h;if(seen.has(k))continue;seen.add(k);(canvasFits(w,h)?todo:skipped).push([w,h])}
  const skip=skipped.length?'Skipped '+skipped.map(s=>sizeName(...s)).join(', ')+', more than this browser can draw':'';
  if(!todo.length){say(skip);return}
  exporting(true);
  try{
    const files=[];for(const [w,h] of todo)files.push(await pngOf(w,h,snapshot,at));
    deliver(files,(files.length>1?files.length+' PNGs ready':'PNG ready · '+sizeName(files[0].w,files[0].h))+(skip?' · '+skip:''));
  }catch(e){console.error(e);say('PNG export failed. Please try again.')}
  finally{exporting(false)}
};
const dock=$('#dock');
// The dock copies Save and Export as they are, so the spinner, disabled state and Saved state have one source.
const syncDock=()=>{const s=$('#save'),x=$('#export'),ds=$('#dockSave'),dx=$('#dockExport');ds.innerHTML=s.innerHTML;setPressed(ds,s.getAttribute('aria-pressed')==='true');dx.innerHTML=x.innerHTML;dx.disabled=x.disabled};
new MutationObserver(syncDock).observe($('.edit-actions'),{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-pressed','disabled']});syncDock();
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>dock.classList.toggle('on',!e.isIntersecting)).observe($('.edit-actions'));
$('#dockSave').onclick=()=>$('#save').click();
$('#dockExport').onclick=()=>$('#export').click();
$('#dockSize').onclick=()=>scrollTo({top:0,behavior:'smooth'});
// Keys typed in a sheet stay there (Esc still closes it); a new address closes them.
sheet.onkeydown=setBox.onkeydown=e=>e.stopPropagation();
window.addEventListener('hashchange',()=>{if(sheet.open)sheet.close();if(setBox.open)setBox.close()});

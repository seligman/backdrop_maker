// Gallery drafts and saved snapshots are independent. Both survive a reload if the browser
// allows local storage for this file; undo history does not, apart from Shuffle all's (until the next edit).
function newSeed(previous){
  let n;do{n=100000+Math.floor(Math.random()*900000)}while(n===previous);return n;
}
const goodColors=a=>Array.isArray(a)&&a.length===5&&a.every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c));
function validState(st){
  return st&&typeof st.id==='string'&&Object.hasOwn(byId,st.id)&&
  Number.isInteger(st.seed)&&Number.isFinite(st.brightness)&&Number.isFinite(st.grain)&&goodColors(st.colors)&&
  st.values&&byId[st.id].controls.every(c=>{const v=st.values[c.id];return c.type==='toggle'?typeof v==='boolean':Number.isFinite(v)&&v>=c.min&&v<=c.max&&(c.type!=='choice'||Number.isInteger(v))});
}
function validSaved(s){return s&&typeof s.uid==='string'&&/^[0-9a-z]+$/.test(s.uid)&&validState(s.state)}
// A setting added to a design after it was saved takes its default, so the saved picture is kept.
function withNewSettings(s){
  const v=s&&s.state&&s.state.values,d=s&&s.state&&Object.hasOwn(byId,s.state.id)&&byId[s.state.id];
  if(d&&v&&typeof v==='object')for(const c of d.controls)if(!Object.hasOwn(v,c.id))v[c.id]=c.init;
  return s;
}
const whole=(x,lo,hi)=>typeof x==='number'&&Number.isFinite(x)?Math.min(hi,Math.max(lo,Math.round(x))):null;
const cropOf=c=>{const f=v=>Number.isFinite(v)?Math.min(1,Math.max(0,v)):.5;return {x:f(c?.x),y:f(c?.y)}};
// A stored record (validState has passed it) made anew from the fields a state has, in its order. Fields added since it
// was written take their defaults; anything else in it is dropped.
const tidy=s=>{const st=s.state,d=byId[st.id];return {uid:s.uid,state:{id:d.id,seed:whole(st.seed,0,4294967295),colors:st.colors.map(c=>c.toLowerCase()),
  values:Object.fromEntries(d.controls.map(c=>[c.id,st.values[c.id]])),brightness:whole(st.brightness,5,140),intensity:whole(st.intensity,0,100)??100,
  grain:whole(st.grain,0,100),subdued:st.subdued===true,darkText:st.darkText===true},crop:cropOf(s.crop)}};
// A setting held to its range and its step, or null if it makes no sense.
function settingOf(c,x){
  if(c.type==='toggle')return typeof x==='boolean'?x:null;
  if(typeof x!=='number'||!Number.isFinite(x))return null;
  const step=c.step>0?c.step:1,n=Math.min(c.max,Math.max(c.min,x));
  return Math.min(c.max,+(c.min+Math.round((n-c.min)/step)*step).toFixed(6));
}
// A state from the settings in o (a link's, an imported record's): only the fields a state has, each held to what makes
// sense; anything else keeps st's (by default the design's own).
function stateFrom(d,o,st=defaultState(d)){
  const v=o.values&&typeof o.values==='object'?o.values:{};
  if(Number.isInteger(o.seed)&&o.seed>=0&&o.seed<=4294967295)st.seed=o.seed;
  if(goodColors(o.colors))st.colors=o.colors.map(c=>c.toLowerCase());
  for(const c of d.controls){const x=settingOf(c,Object.hasOwn(v,c.id)?v[c.id]:undefined);if(x!==null)st.values[c.id]=x}
  const b=whole(o.brightness,5,140),i=whole(o.intensity,0,100),g=whole(o.grain,0,100);
  if(b!==null)st.brightness=b;
  if(i!==null)st.intensity=i;
  if(g!==null)st.grain=g;
  if(typeof o.subdued==='boolean')st.subdued=o.subdued;
  if(typeof o.darkText==='boolean')st.darkText=o.darkText;
  return st;
}
let saved=load('saved',[]);saved=Array.isArray(saved)?saved.map(withNewSettings).filter(validSaved).map(tidy):[];
const savedIndex=state=>saved.findIndex(x=>imageKey(state)===imageKey(x.state));
const MAX_SAVED=1000,newUid=()=>Date.now().toString(36)+newSeed().toString(36);
function updateCount(){
  $('#savedCount').textContent=saved.length;$('#savedCount').hidden=!saved.length;
}
function bookmark(state,crop){
  const i=savedIndex(state);
  if(i<0&&saved.length>=MAX_SAVED){say(MAX_SAVED+' saved designs is the most this page keeps. Remove one to save this.');return}
  if(i<0)saved.unshift({uid:newUid(),state:clone(state),crop:cropOf(crop)});
  else saved.splice(i,1);
  const ok=store('saved',saved);
  say(i<0?(ok?'Design saved in this browser':'Saved for this session only'):(ok?'Removed from saved designs':'Removed for this session'));
  updateCount();
}
const newSession=(state,crop)=>({state:clone(state),past:[],future:[],crop:cropOf(crop)});
// Use one foreground selection throughout the gallery. Saved items always
// reopen exactly as bookmarked, including those from earlier versions.
const lookOf=st=>({subdued:st.subdued===true,darkText:st.darkText===true});
const galleryOptions=lookOf(load('look',{}));
const drafts=Object.fromEntries(designs.map(d=>[d.id,newSession({...defaultState(d),...galleryOptions})]));
let active=null,showingSaved=false,filter='All designs',savedFilter='All designs',compact=load('compact',false)===true;
let scrollPositions={gallery:0,saved:0},lastTile='';
// A draft is kept when it differs from its design's start; the finish (subdued, text colour) is the gallery's own preference, kept under 'look', so it doesn't count.
const untouched=(s,look=lookOf(s.state))=>key(s.state)===key({...defaultState(byId[s.state.id]),...look})&&s.crop.x===.5&&s.crop.y===.5;
const draftList=()=>Object.values(drafts).filter(s=>!untouched(s)).map(({state,crop})=>({state,crop}));
{const a=load('drafts',[]);if(Array.isArray(a))for(const s of a.map(withNewSettings))if(s&&validState(s.state)&&Object.hasOwn(drafts,s.state.id)){const t=tidy(s);drafts[t.state.id]=newSession({...t.state,...galleryOptions},t.crop)}}
// Shuffle all's undo, {id: state as it was}, is kept under 'beforeShuffle' too, so it outlasts a reload until the next edit.
let beforeShuffle=(o=>{
  const a=o&&typeof o==='object'?Object.entries(o).filter(([id,st])=>Object.hasOwn(drafts,id)&&st?.id===id&&validState(withNewSettings({state:st}).state)):[];
  return a.length?Object.fromEntries(a.map(([id,st])=>[id,{...tidy({state:st}).state,...galleryOptions}])):null;
})(load('beforeShuffle',null));
const unshuffled=()=>{if(beforeShuffle){beforeShuffle=null;store('beforeShuffle',null)}};
let rememberTimer=0,keptDrafts=key(draftList());
function remember(){clearTimeout(rememberTimer);rememberTimer=0;const list=draftList(),text=key(list);if(text!==keptDrafts&&store('drafts',list))keptDrafts=text;linkHash()}
const rememberSoon=()=>{clearTimeout(rememberTimer);rememberTimer=setTimeout(remember,500)};
// A reload's address is the one from before it began, up to 500 ms behind the screen, so the open draft (look and crop
// too) also goes to this tab's sessionStorage on the way out, for the first route after the reload (route.js). The old copy
// is removed first, so a write that fails leaves none to bring back an older draft.
const keepOpen=()=>{try{sessionStorage.removeItem('backdrop.1.open');sessionStorage.setItem('backdrop.1.open',key(active&&!showingSaved&&drafts[active.state.id]===active?{state:active.state,crop:active.crop}:null))}catch{}};
const flush=()=>{if(rememberTimer)remember();keepOpen()};
addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
for(const t of ['pointerup','lostpointercapture'])$('#cropMark').addEventListener(t,rememberSoon);
const narrowGallery=matchMedia('(max-width:980px)');
function placeSwitch(){
  const group=$('#galleryLook');
  if(narrowGallery.matches)$('.filterbar').append(group);
  else $('#shuffleArea').before(group);
}
narrowGallery.addEventListener('change',placeSwitch);placeSwitch();
const filterValue=()=>showingSaved?savedFilter:filter;
const fits=state=>filterValue()==='All designs'||(filterValue()==='New'?newIds.has(state.id):byId[state.id].category===filterValue());
function dots(colors){return '<span class="palette-dots" aria-hidden="true">'+colors.map(c=>'<b style="background:'+c+'"></b>').join('')+'</span>'}
function selectFilter(title){
  if(showingSaved)savedFilter=title;else filter=title;
  fillGallery();
}
for(const title of ['All designs','New','Abstract','Fractal','Geometric','Landscape','Nature','Pattern','Space']){
  const b=document.createElement('button');b.textContent=title;b.className='filter';b.setAttribute('aria-label',title);
  b.onclick=()=>selectFilter(title);
  $('#filters').append(b);
  $('#categorySelect').add(new Option(title,title));
}
$('#categorySelect').onchange=e=>selectFilter(e.target.value);
function syncLook(which,st){
  const ink=$('#'+which+'Ink');
  $('#'+which+'Subdued').checked=st.subdued;
  ink.value=st.darkText?'dark':'light';
  ink.parentElement.hidden=!st.subdued&&(which==='gallery'||sample.hidden);
  if(which==='editor')sample.classList.toggle('ink',st.darkText);
}
function useLook(st){
  const look=lookOf(st);
  if(look.subdued===galleryOptions.subdued&&look.darkText===galleryOptions.darkText)return;
  Object.assign(galleryOptions,look);store('look',look);
  for(const session of Object.values(drafts))Object.assign(session.state,look);
  if(beforeShuffle)for(const snapshot of Object.values(beforeShuffle))Object.assign(snapshot,look);rememberSoon();
}
function changeGalleryLook(){
  useLook({subdued:$('#gallerySubdued').checked,darkText:$('#galleryInk').value==='dark'});
  fillGallery();
}
$('#gallerySubdued').onchange=$('#galleryInk').onchange=changeGalleryLook;
$('#editorSubdued').onchange=e=>commit(s=>s.subdued=e.target.checked);
$('#editorInk').onchange=e=>commit(s=>s.darkText=e.target.value==='dark');

// Preview text sits above the bitmap and never enters the PNG. Remember its
// position as a fraction of the available space, including in expanded view.
const art=$('#artwork'),sample=$('#sample');
let sampleX=.25,sampleY=.48,dragSample=null;
function positionSample(x=sampleX,y=sampleY){
  sampleX=Math.min(1,Math.max(0,x));sampleY=Math.min(1,Math.max(0,y));
  sample.style.left=sampleX*100+'%';sample.style.top=sampleY*100+'%';
  sample.style.transform='translate('+(-sampleX*100)+'%,'+(-sampleY*100)+'%)';
}
$('#sampleButton').onclick=()=>{
  sample.hidden=!sample.hidden;
  setPressed($('#sampleButton'),!sample.hidden);
  syncLook('editor',active.state);positionSample();
};
sample.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  e.preventDefault();
  sample.setPointerCapture(e.pointerId);
  dragSample={id:e.pointerId,x:e.clientX,y:e.clientY,fx:sampleX,fy:sampleY};
};
sample.onpointermove=e=>{
  if(dragSample?.id!==e.pointerId)return;
  positionSample(dragSample.fx+(e.clientX-dragSample.x)/Math.max(1,art.clientWidth-sample.offsetWidth),
    dragSample.fy+(e.clientY-dragSample.y)/Math.max(1,art.clientHeight-sample.offsetHeight));
};
sample.onlostpointercapture=()=>{dragSample=null};
sample.onkeydown=e=>{
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!dir)return;
  e.preventDefault();const amount=e.shiftKey ? .2 : .05;
  positionSample(sampleX+dir[0]*amount,sampleY+dir[1]*amount);
};


function layout(){
  $('#cards').classList.toggle('compact',compact);
  all('[data-mode]').forEach(b=>setPressed(b,(b.dataset.mode==='small')===compact));
}
all('[data-mode]').forEach(b=>b.onclick=()=>{compact=b.dataset.mode==='small';store('compact',compact);layout()});
function fillGallery(){
  layout();
  nearView?.disconnect();
  $('#galleryLook').hidden=$('#shuffleArea').hidden=showingSaved;
  $('#savedTools').hidden=!showingSaved;$('#exportSaved').disabled=!saved.length;
  syncLook('gallery',galleryOptions);
  $('#categorySelect').value=filterValue();
  $('#unshuffle').hidden=!beforeShuffle;
  const cards=$('#cards');
  cards.replaceChildren();
  const list=showingSaved?saved.map(entry=>({route:'saved/'+entry.uid,state:entry.state})):
    designs.map(d=>({route:'design/'+d.id,state:drafts[d.id].state}));
  const savedKeys=new Set(saved.map(x=>imageKey(x.state)));
  all('.filter').forEach(b=>setPressed(b,filterValue()===b.textContent));
  const visible=list.filter(x=>fits(x.state));
  $('#empty').hidden=visible.length>0;
  if(!visible.length){
    const hasSaved=saved.length>0;
    $('#emptyTitle').textContent=hasSaved?'No saved designs in this category':'No saved designs yet';
    $('#emptyHint').textContent=hasSaved?'Try another category or view all your saved designs.':'Select the bookmark on a design to save it here.';
    $('#browse').textContent=hasSaved?'Show all saved designs':'Browse the gallery';
    $('#browse').onclick=()=>{if(hasSaved){savedFilter='All designs';fillGallery()}else location.hash='gallery'};
  }
  for(const {route,state} of visible){
    const name=byId[state.id].name;
    const card=document.createElement('article');card.className='card';
    const tile=document.createElement('a');tile.className='tile';tile.href='#'+route;
    tile.setAttribute('aria-label','Customize '+name);
    tile.innerHTML='<span class="picture"></span><span class="caption"><strong>'+name+'</strong>'+dots(state.colors)+'</span>';
    tile.onclick=()=>{lastTile=route};
    const b=document.createElement('button');b.className='icon-button mark-save';b.innerHTML=icon('bookmark');
    const sync=on=>{setPressed(b,on);label(b,on?'Remove '+name+' from saved designs':'Save '+name)};
    sync(savedKeys.has(imageKey(state)));
    b.onclick=()=>{
      bookmark(state,showingSaved?undefined:drafts[state.id].crop);
      if(!showingSaved){sync(savedIndex(state)!==-1);return}
      // The cards are rebuilt: put focus on the card that took this one's place, the last, or the empty state's button.
      const at=[...cards.children].indexOf(card);
      fillGallery();
      const marks=all('#cards .mark-save');
      (marks[Math.min(at,marks.length-1)]??$('#browse')).focus();
    };
    card.append(tile,b);cards.append(card);scheduleTile(tile.firstChild,state);
  }
}
$('#shuffle').onclick=()=>{
  beforeShuffle={};
  for(const d of designs){
    const sess=drafts[d.id];
    if(!fits(sess.state))continue;
    beforeShuffle[d.id]=clone(sess.state);
    if(d.id==='solid')sess.state.values.tone=1+(sess.state.values.tone+Math.floor(Math.random()*4))%5;
    else sess.state.seed=newSeed(sess.state.seed);
  }
  store('beforeShuffle',beforeShuffle);fillGallery();rememberSoon();
};
$('#unshuffle').onclick=()=>{
  if(beforeShuffle)for(const [id,s] of Object.entries(beforeShuffle))drafts[id].state=s;
  unshuffled();fillGallery();rememberSoon();
};
// Saved: back up and move. A plain download; JSON is not a picture, so it skips the Save to Photos sheet.
$('#exportSaved').onclick=()=>{
  download({blob:new Blob([key(saved.map(({uid,state,crop})=>({uid,state,crop})))],{type:'application/json'}),name:'backdrop-saved.json'});
  say('backdrop-saved.json ready · '+saved.length+' design'+(saved.length===1?'':'s'));
};
$('#importSaved').onclick=()=>$('#importFile').click();
// A file's record is made anew, as a link is (stateFrom): it needs a design this page has, a seed and five colours, or it
// is skipped. A uid not of the page's own form gets a new one.
function fromFile(s){
  const st=s&&typeof s==='object'?s.state:null;
  if(!st||typeof st!=='object'||typeof st.id!=='string'||!Object.hasOwn(byId,st.id)||!Number.isInteger(st.seed)||st.seed<0||st.seed>4294967295||!goodColors(st.colors))return null;
  return {uid:typeof s.uid==='string'&&/^[0-9a-z]{1,16}$/.test(s.uid)?s.uid:'',state:stateFrom(byId[st.id],st),crop:cropOf(s.crop)};
}
// One already here (its uid or its picture, also earlier in the file) is skipped, and so is any past MAX_SAVED in all.
$('#importFile').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  if(file.size>1e6){e.target.value='';say('That file is over 1 MB, more than a saved-designs file holds. Nothing was changed.');return}
  let list=null;try{list=JSON.parse(await file.text())}catch{}finally{e.target.value=''}
  const good=Array.isArray(list)?list.map(fromFile).filter(Boolean):[];
  if(!good.length){say('That is not a Backdrop saved-designs file. Nothing was changed.');return}
  const uids=new Set(saved.map(x=>x.uid)),keys=new Set(saved.map(x=>imageKey(x.state)));
  let added=0,over=0;
  for(const s of good){
    const k=imageKey(s.state);if(uids.has(s.uid)||keys.has(k))continue;
    if(saved.length>=MAX_SAVED){over++;continue}
    while(!s.uid||uids.has(s.uid))s.uid=newUid();
    uids.add(s.uid);keys.add(k);saved.push(s);added++;
  }
  const ok=!added||store('saved',saved),left=list.length-added-over;
  if(added){updateCount();fillGallery()}
  say((added?'Imported '+added+' saved design'+(added===1?'':'s')+(ok?'':' for this session only'):over?'Nothing imported':'Nothing new to import')+
    (left?' · '+left+' skipped (already here or unreadable)':'')+(over?' · '+over+' left out: '+MAX_SAVED+' saved designs is the most this page keeps':''));
};

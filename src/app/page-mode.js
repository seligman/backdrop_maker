// Page background mode: the design behind a sample page, drawn by the Backdrop kit embedded above, just as
// a site would show it. The kit fits the picture to the page's colours and fades it where the text needs
// room. Its eight own designs (Facets, Ridgelines and the rest) are drawn its own way, made for pages.
const kit=window.Backdrop&&window.Backdrop.helpers&&window.Backdrop.helpers.attachStudio?window.Backdrop:null;
if(kit)kit.helpers.attachStudio({palettes,designs,byId,blurbs,defaultState,paint,subdue});
else $('.mode').hidden=true;
const pageOpts=(()=>{const o=load('page',{}),ok=o&&typeof o==='object'?o:{};return{
  on:ok.on===true&&!!kit,dark:ok.dark!==false,own:ok.own===true,
  strength:Number.isFinite(ok.strength)?Math.min(100,Math.max(0,Math.round(ok.strength))):50,
  seedMode:['load','day','fixed'].includes(ok.seedMode)?ok.seedMode:'load'}})();
const pageOn=()=>pageOpts.on&&!!kit;
let pageKit=null,pageTimer=0;
function mockColors(dark){
  return dark?{bg:'#14161b',fg:'#eceef3',muted:'#a2a6b2',accents:['#e6ac55','#86a9e8'],surface:'#1c1f25',rule:'#2b2e36',dark:true}:
    {bg:'#f7f6f1',fg:'#1c1d21',muted:'#5c5f6b',accents:['#9b5c06','#4a5fb0'],surface:'#ffffff',rule:'#dedcd3',dark:false};
}
// The studio's settings as the kit's preferences. The kit calls a design by its own id where it has its
// own version of it (the studio's Ridgelines is the kit's 'ridgelines', its Silk Threads 'threads').
function kitPrefs(st){
  const id=kit.fromStudio(st.id)||st.id,values={};values[id]=clone(st.values);
  return{design:id,strength:pageOpts.strength,seedMode:'fixed',seed:st.seed,values,colors:pageOpts.own?'page':clone(st.colors),
    grain:st.grain,brightness:st.brightness,subdued:st.subdued};
}
function updatePage(drag=false){
  if(!pageOn()||!active)return;
  const host=$('#pagePreview');host.classList.toggle('lightpage',!pageOpts.dark);
  if(!pageKit){
    pageKit=kit.mount({target:host,content:'#pagePreview .mock-main',palette:()=>mockColors(pageOpts.dark),storageKey:null,
      watchTheme:false,quiet:true,defaults:kitPrefs(active.state)});
    pageKit.on('draw',showReadout);
  }
  clearTimeout(pageTimer);
  const go=()=>{if(pageOn()&&active){pageKit.set(kitPrefs(active.state));pageKit.refresh()}};
  if(drag)pageTimer=setTimeout(go,110);else go();
  $('#pageCode pre').textContent=pageCode();
}
function showReadout(r){
  const out=$('#pageReadout');
  if(r.error){out.textContent='This design could not be drawn here: '+r.error.split('\n')[0];return}
  if(!r.active){out.textContent=r.strength<=0?'At strength 0 the page stays plain.':'Not drawn: the system is set to forced colours.';return}
  const t=r.text||[];if(!t.length){out.textContent='';return}
  const kept=Math.min(...t.map(x=>x.kept)),worst=Math.min(...t.map(x=>x.worst));
  out.textContent='Text keeps '+Math.round(kept*100)+'% of its contrast; the hardest spot is '+worst.toFixed(1)+' : 1.'+
    (r.fade>0.005?' The pattern was softened to keep it so.':'');
}
// What a site puts on its pages for this background. The visitor can still change it on an options page.
function pageCode(){
  const p=kitPrefs(active.state);p.seedMode=pageOpts.seedMode;if(p.seedMode!=='fixed')delete p.seed;
  const js=v=>Array.isArray(v)?'['+v.map(js).join(', ')+']':v&&typeof v==='object'?'{ '+Object.entries(v).map(([k,x])=>(/^[a-z_$][\w$]*$/i.test(k)?k:JSON.stringify(k))+': '+js(x)).join(', ')+' }':typeof v==='string'?"'"+v+"'":String(v);
  return '<script src="backdrop.js"><\/script>\n<script>\n  Backdrop.mount({\n    content: \'main\',   // where the text is\n    defaults: {\n'+
    Object.entries(p).map(([k,v])=>'      '+k+': '+js(v)).join(',\n')+'\n    }\n  });\n<\/script>';
}
function syncPage(){
  const on=pageOn();
  setPressed($('#modeWall'),!on);setPressed($('#modePage'),on);
  $('#pageBox').hidden=!on;$('#pagePreview').hidden=!on;art.hidden=on;
  $('#pageTheme').value=pageOpts.dark?'dark':'light';$('#pageOwn').checked=pageOpts.own;$('#pageSeedMode').value=pageOpts.seedMode;
  const s=$('#pageStrength');s.value=pageOpts.strength;$('#pageStrengthOut').textContent=pageOpts.strength+(pageOpts.strength===50?' (as tuned)':'');
  s.style.setProperty('--fill',pageOpts.strength+'%');
  $('.palette-area').hidden=on&&pageOpts.own;
  $('#setButton').hidden=on;$('#sampleButton').hidden=on;if(on&&!sample.hidden)$('#sampleButton').click();
  $('#editorInk').parentElement.hidden=on||$('#editorInk').parentElement.hidden;
  $('#settings').setAttribute('aria-label',on?'Page background settings':'Wallpaper settings');
  label($('#export'),on?'Export the background as drawn behind this page':'Export PNG');
}
function setPage(change,drag=false){
  Object.assign(pageOpts,change);store('page',pageOpts);
  if(!active)return;
  syncEditor();
  if('on' in change){lastFull='';requestPreview()}else updatePage(drag);
}
$('#modeWall').onclick=()=>setPage({on:false});
$('#modePage').onclick=()=>setPage({on:true});
$('#pageTheme').onchange=e=>setPage({dark:e.target.value==='dark'});
$('#pageOwn').onchange=e=>setPage({own:e.target.checked});
$('#pageSeedMode').onchange=e=>setPage({seedMode:e.target.value});
$('#pageStrength').oninput=e=>setPage({strength:+e.target.value},true);
$('#copyCode').onclick=async()=>{
  const code=pageCode();
  try{await navigator.clipboard.writeText(code);say('Page code copied')}
  catch{$('#pageCode').open=true;say('Select the code below to copy it')}
};
// The background as drawn behind the sample page, as a PNG: the page's colours, its text column, the guard.
function exportPage(){
  const st=clone(active.state),p=kitPrefs(st),[W,H]=chosenSize(),pal=mockColors(pageOpts.dark);
  if(!canvasFits(W,H)){say('That size is more than this browser can draw. Choose a smaller one.');return}
  const host=$('#pagePreview'),hb=host.getBoundingClientRect(),mb=host.querySelector('.mock-main').getBoundingClientRect();
  const k=W/Math.max(1,hb.width),content={x:(mb.left-hb.left)*k,y:0,w:mb.width*k,h:H},cv=document.createElement('canvas');
  const fail=e=>{console.error(e);say('PNG export failed. Please try again.')};
  try{
  const res=kit.paint(cv,{design:p.design,palette:pal,seed:st.seed,strength:p.strength,width:W,height:H,dpr:1,content,
    values:p.values[p.design],colors:p.colors,grain:p.grain,brightness:p.brightness,subdued:p.subdued});
  if(res.error){fail(res.error);return}
  if(p.strength>0)kit.guard(cv,{palette:pal,width:W,content,strength:p.strength,target:p.subdued?.95:null});
  cv.toBlob(b=>{
    if(!b){fail('PNG encoding failed');return}
    deliver([{blob:b,name:byId[st.id].name.toLowerCase().replace(/ /g,'-')+'-'+st.seed+'-page-'+(pageOpts.dark?'dark':'light')+'-'+W+'x'+H+'.png',w:W,h:H}],'PNG ready · '+W+' × '+H+' · page background');
  },'image/png');
  }catch(e){fail(e)}
}


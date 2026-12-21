// A site's background, opened here to make a wallpaper of it: #design/<id>/<settings>, from the Backdrop
// kit's studioLink(). The settings are JSON, URI-encoded: {seed, colors, values, brightness, intensity, grain, subdued, darkText, crop}.
// The editor writes the open draft's own address in this form (linkHash), marked in history.state so that Back doesn't apply it as a link.
// Whatever in them makes no sense keeps the design's default; a setting is held to its range and its step (stateFrom).
// A link becomes that design's draft each time it is opened (typed, bookmarked, from a site; an address the editor wrote too),
// and its history entry then becomes the page's own (ownEntry), so coming Back or Forward to it keeps what was changed since.
// Seeds go up to 4294967295, as the kit's do.
// The first route after a load applies whatever address is there, the editor's own included: it is exactly what was on screen, look and all.
// After a reload, though, this tab's open draft from sessionStorage comes first (openDraft): the address can be up to 500 ms older.
const linked=new Set();let firstRoute=true;
// Marks this history entry as the page's own, as linkHash does, at once (linkHash runs up to 500 ms later). Should replaceState
// throw (Safari limits how often it runs), the address is remembered instead, and is then not applied again in this page load.
function ownEntry(){try{history.replaceState({own:true},'')}catch{linked.add(location.hash)}}
function fromLink(d,text){
  let o;try{o=JSON.parse(decodeURIComponent(text))}catch{return null}
  if(!o||typeof o!=='object'||Array.isArray(o))return null;
  return {state:stateFrom(d,o,{...defaultState(d),...galleryOptions}),crop:cropOf(o.crop)};
}
function openDraft(id){
  if(performance.getEntriesByType?.('navigation')[0]?.type!=='reload')return null;
  let o;try{o=JSON.parse(sessionStorage.getItem('backdrop.1.open'))}catch{return null}
  return o&&validState(withNewSettings(o).state)&&o.state.id===id?tidy(o):null;
}
const linkOf=(st,crop)=>{const {seed,colors,values,brightness,intensity,grain,subdued,darkText}=st;return encodeURIComponent(key({seed,colors,values,brightness,intensity,grain,subdued,darkText,crop}))};
// The open draft's address carries it exactly, for the browser's Share and bookmarks; replaceState adds no step to Back and fires no hashchange.
function linkHash(){
  if(!active||showingSaved||drafts[active.state.id]!==active)return;
  const h='#design/'+active.state.id+(untouched(active,{})?'':'/'+linkOf(active.state,active.crop));
  if(h!==location.hash)try{history.replaceState({own:true},'',h)}catch{}
}
// Hash navigation works from file://, including ordinary browser Back and Forward.
if('scrollRestoration' in history)history.scrollRestoration='manual';
function route(){
  const [where,param,linkText]=location.hash.slice(1).split('/');
  const previous=active;
  if(previous&&!showingSaved)useLook(previous.state);
  nearView?.disconnect();
  if(!previous)scrollPositions[showingSaved?'saved':'gallery']=scrollY;
  if(box.open)collapse();
  paletteOpen(false);merging=null;
  ++version;++pageVersion;clearTimeout(delayTimer);clearTimeout(paintTimer);
  showingSaved=where==='saved';
  const first=firstRoute;firstRoute=false;
  const kept=first&&where==='design'&&Object.hasOwn(drafts,param)&&openDraft(param);
  if(kept){drafts[param]=newSession(kept.state,kept.crop);ownEntry()}
  else if(where==='design'&&linkText&&Object.hasOwn(drafts,param)&&(first||!linked.has(location.hash)&&!history.state?.own)){
    ownEntry();
    const got=fromLink(byId[param],linkText);
    // A link that changes the draft ends Shuffle all's undo, as an edit does; the draft's own address after a reload doesn't.
    if(got){if(key(got.state)!==key(drafts[param].state))unshuffled();drafts[param]=newSession(got.state,got.crop)}
  }
  const entry=showingSaved&&param&&saved.find(x=>x.uid===param);
  active=entry?newSession(entry.state,entry.crop):where==='design'&&Object.hasOwn(drafts,param)?drafts[param]:null;
  for(const a of [$('#navGallery'),$('#navSaved')])a.removeAttribute('aria-current');
  $(showingSaved?'#navSaved':'#navGallery').setAttribute('aria-current','page');
  $('#galleryPage').hidden=!!active;$('#editPage').hidden=!active;updateCount();
  if(active){
    $('#cards').replaceChildren();
    const def=byId[active.state.id];
    const back=$('#back');back.href=showingSaved?'#saved':'#gallery';label(back,showingSaved?'Back to saved designs':'Back to gallery');
    document.title=def.name+' — Backdrop';$('#designTitle').textContent=def.name;$('#designBlurb').textContent=blurbs[def.id]||'';
    preview.setAttribute('aria-label',def.name+' wallpaper preview');
    createControls(def);syncEditor();placeMark();thumbIntoPreview(active.state);requestPreview();
    window.scrollTo(0,0);$('#designTitle').focus({preventScroll:true});rememberSoon();
  }else{
    document.title=showingSaved?'Saved designs — Backdrop':'Backdrop — Wallpaper studio';
    $('#galleryHeading').textContent=showingSaved?'Saved designs':'Wallpaper studio';
    $('#subtitle').textContent=showingSaved?'Your saved variations in this browser.':designs.length+' designs to customize and export.';
    fillGallery();window.scrollTo(0,scrollPositions[showingSaved?'saved':'gallery']);
    if(previous&&lastTile)all('.tile').find(t=>t.hash==='#'+lastTile)?.focus({preventScroll:true});
  }
}
window.addEventListener('hashchange',route);
route();


// Options and history. A continuous slider or color edit occupies one undo step.
let merging=null,settings=[],paletteName='';
const builtIn=n=>(n=n.toLowerCase())==='custom'||Object.keys(palettes).some(x=>x.toLowerCase()===n);
const locks=(o=>({palette:o?.palette===true,settings:o?.settings===true}))(load('locks',{}));
let myPalettes=load('palettes',[]);
myPalettes=(Array.isArray(myPalettes)?myPalettes:[]).filter(p=>p&&typeof p.name==='string'&&p.name.trim()&&p.name.trim().length<=24&&Array.isArray(p.colors)&&p.colors.length===5&&p.colors.every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c))).map(p=>({name:p.name.trim(),colors:[...p.colors]}));
// A saved palette named like a built-in, or like an earlier saved one, keeps its colours and takes the smallest free ' 2', ' 3'... suffix.
{const used=new Set(myPalettes.map(p=>p.name.toLowerCase()));let renamed=false;
  const first=new Set();myPalettes=myPalettes.map(p=>{const k=p.name.toLowerCase();if(!builtIn(p.name)&&!first.has(k)){first.add(k);return p}let i=2,n;while(builtIn(n=p.name.slice(0,22-String(i).length)+' '+i)||used.has(n.toLowerCase()))i++;used.add(n.toLowerCase());renamed=true;return {...p,name:n}});
  if(renamed)store('palettes',myPalettes)}
const getValue=(st,c)=>c.global?st[c.id]:st.values[c.id];
const setValue=(st,c,value)=>{if(c.global)st[c.id]=value;else st.values[c.id]=value};
function updateUndo(){
  $('#undo').disabled=!active.past.length;$('#redo').disabled=!active.future.length;
  const on=savedIndex(active.state)!==-1;
  setPressed($('#save'),on);$('#save span').textContent=on?'Saved':'Save';
  label($('#save'),on?'Remove this design from saved designs':'Save this variation');
}
function commit(change,merge=null){
  if(!active)return;
  const previous=active.state,next=clone(previous);
  change(next);if(key(next)===key(previous))return;
  if(!merge||merging!==merge){active.past.push(previous);if(active.past.length>75)active.past.shift()}
  active.state=next;merging=merge;active.future.length=0;
  if(!showingSaved)unshuffled();
  syncEditor();requestPreview(!!merge);rememberSoon();
}
function historyMove(from,to){
  if(!active||!active[from].length)return;
  merging=null;active[to].push(active.state);active.state=active[from].pop();
  if(!showingSaved)unshuffled();
  syncEditor();requestPreview();rememberSoon();
}
$('#undo').onclick=()=>historyMove('past','future');
$('#redo').onclick=()=>historyMove('future','past');
$('#save').onclick=()=>{bookmark(active.state,active.crop);updateUndo()};
$('#reset').onclick=()=>{active.crop={x:.5,y:.5};placeMark();commit(s=>Object.assign(s,defaultState(byId[s.id]),lookOf(s)));remember()};
$('#newSeed').onclick=()=>commit(s=>s.seed=newSeed(s.seed));
$('#seed').onchange=e=>{
  const raw=e.target.value.trim();
  if(/^\d{1,10}$/.test(raw)&&Number(raw)<=4294967295)commit(s=>s.seed=Number(raw));
  e.target.value=active.state.seed;
};
$('#seed').onkeydown=e=>{
  if(e.key==='Enter'){e.preventDefault();e.target.blur()}
  if(e.key==='Escape'){e.target.value=active.state.seed;e.target.blur()}
};
$('#randomize').onclick=()=>commit(s=>{
  const options=Object.values(palettes).filter(c=>key(c)!==key(s.colors));
  s.seed=newSeed(s.seed);if(!locks.palette)s.colors=[...options[Math.floor(Math.random()*options.length)]];
  if(locks.settings)return;
  for(const c of byId[s.id].controls){
    if(s.id==='fullbloom'&&/^(zoom|pan[xy])$/.test(c.id))continue;   // Bloom's framing stays: at random, the flower is often half off the picture
    if(c.type==='toggle')s.values[c.id]=Math.random()<(c.init ? .74 : .34);
    else if(c.type==='choice')s.values[c.id]=Math.floor(Math.random()*c.options.length);
    else{
      const ratio=.06+Math.random()*.88;
      s.values[c.id]=+(c.min+Math.round(ratio*(c.max-c.min)/c.step)*c.step).toFixed(2);
    }
  }
  if(s.id==='solid'&&s.values.other===s.values.tone)s.values.other=s.values.tone%5+1;
});
for(const [id,k] of [['keepPalette','palette'],['keepSettings','settings']]){const b=$('#'+id);setPressed(b,locks[k]);b.onclick=()=>{locks[k]=!locks[k];setPressed(b,locks[k]);store('locks',locks)}}
const pinned=matchMedia('(max-width:860px)');
function paletteOpen(open,focus=false){
  const b=$('#paletteButton'),menu=$('#paletteMenu');
  menu.hidden=!open;b.setAttribute('aria-expanded',String(open));menu.style.maxHeight='';
  if(open){
    // Under the pinned preview: dock the heading at its edge and fit the list into the space below.
    if(pinned.matches&&getComputedStyle($('#visual')).position==='sticky'){
      scrollBy(0,b.getBoundingClientRect().top-$('#visual').offsetHeight-6);
      // The bottom dock appears once the scroll below hides the action row, so reserve its height now.
      const bar=$('#dock'),was=bar.classList.contains('on');bar.classList.add('on');const reserve=bar.offsetHeight;bar.classList.toggle('on',was);
      menu.style.maxHeight=Math.max(160,innerHeight-reserve-menu.getBoundingClientRect().top-12)+'px';
    }
    const target=menu.querySelector('[aria-pressed=true]')||menu.querySelector('[data-palette]');
    menu.scrollTop=target.offsetTop-(menu.clientHeight+26)/2+target.offsetHeight/2;     // 26: the sticky heading covers the top
    if(focus)target.focus({preventScroll:true});
  }else if(focus)b.focus({preventScroll:true});
}
for(const [heading,names] of paletteGroups){
  const h=document.createElement('div'),grid=document.createElement('div');
  h.className='pgroup';h.textContent=heading;grid.className='pgrid';
  grid.append(...names.map(name=>{
    const b=document.createElement('button');b.className='strip';b.dataset.palette=name;b.title=name;
    b.innerHTML=palettes[name].map(c=>'<b style="background:'+c+'"></b>').join('');
    b.onclick=()=>commit(s=>s.colors=[...palettes[name]]);
    return b;
  }));
  $('#paletteMenu').append(h,grid);
}
function fillPalettes(){
  all('#paletteMenu .mine,#paletteMenu .minehead').forEach(r=>r.remove());
  if(!myPalettes.length)return;
  const head=document.createElement('div');head.className='pgroup minehead';head.textContent='My palettes';
  $('#paletteMenu').prepend(head,...myPalettes.map(p=>{
    const row=document.createElement('div'),b=document.createElement('button'),x=document.createElement('button'),n=document.createElement('span');
    row.className='mine';n.textContent=p.name;b.append(n);b.insertAdjacentHTML('beforeend',dots(p.colors));b.dataset.palette=p.name;
    b.onclick=()=>commit(s=>s.colors=[...p.colors]);
    x.className='drop';x.type='button';x.title='Delete '+p.name;x.innerHTML=icon('close');
    // The list is rebuilt: focus goes to the palette that took this one's place, the last, or the first built-in one.
    x.onclick=()=>{
      const at=all('#paletteMenu .mine').indexOf(row);
      myPalettes=myPalettes.filter(q=>q!==p);store('palettes',myPalettes);fillPalettes();syncPalette();say('Deleted '+p.name);
      const left=all('#paletteMenu .mine [data-palette]');(left[Math.min(at,left.length-1)]??$('#paletteMenu .strip')).focus();
    };
    row.append(b,x);return row;
  }));
}
fillPalettes();
$('#savePalette').onclick=()=>{const f=$('#paletteForm');f.hidden=false;f.elements[0].value='';f.elements[0].focus()};
$('#paletteForm').onsubmit=e=>{
  e.preventDefault();const f=e.target,name=f.elements[0].value.trim();
  if(!name){say('Type a name for this palette');return}
  if(builtIn(name)){say('A built-in palette already has that name');return}
  myPalettes=[{name,colors:[...active.state.colors]},...myPalettes.filter(p=>p.name.toLowerCase()!==name.toLowerCase())];
  const ok=store('palettes',myPalettes);f.hidden=true;fillPalettes();syncPalette();$('#paletteButton').focus({preventScroll:true});
  say(ok?'Palette saved':'Palette saved for this session only');
};
// Cancel (its button or Esc) goes back to Save palette, which is still there: the colours are still Custom.
const cancelPalette=()=>{$('#paletteForm').hidden=true;$('#savePalette').focus({preventScroll:true})};
$('#paletteForm button[type=button]').onclick=cancelPalette;
$('#paletteForm').onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();cancelPalette()}};
function syncPalette(){
  const st=active.state;
  paletteName=myPalettes.find(p=>key(p.colors)===key(st.colors))?.name||Object.keys(palettes).find(n=>key(palettes[n])===key(st.colors))||'Custom';
  $('#paletteButton span').textContent=paletteName;
  all('#paletteMenu [data-palette]').forEach(b=>setPressed(b,paletteName===b.dataset.palette));
  $('#savePalette').hidden=paletteName!=='Custom';if(paletteName!=='Custom')$('#paletteForm').hidden=true;
}
$('#paletteButton').onclick=()=>paletteOpen($('#paletteMenu').hidden,true);
document.addEventListener('pointerdown',e=>{if(!$('#paletteMenu').hidden&&!e.target.closest('#paletteButton,#paletteMenu'))paletteOpen(false)});
document.addEventListener('focusin',e=>{if(!$('#paletteMenu').hidden&&!e.target.closest('#paletteButton,#paletteMenu'))paletteOpen(false)});
$('#paletteMenu').onkeydown=e=>{
  if(['ArrowDown','ArrowUp','ArrowRight','ArrowLeft'].includes(e.key)&&e.target.dataset.palette){
    e.preventDefault();const dir=/Down|Right/.test(e.key)?1:-1,b=all('#paletteMenu [data-palette]');
    b[(b.indexOf(e.target)+dir+b.length)%b.length].focus();
  }
};
for(let i=0;i<5;i++){
  const lab=document.createElement('label');lab.className='swatch';
  const input=document.createElement('input');input.type='color';input.setAttribute('aria-label','Edit color '+(i+1));
  input.oninput=()=>commit(s=>s.colors[i]=input.value,input);
  input.onchange=()=>{commit(s=>s.colors[i]=input.value,input);merging=null};
  lab.append(input);$('#swatches').append(lab);
}
function addControl(container,c){
  const lab=document.createElement('label');lab.className='control';
  if(c.type==='toggle'){
    lab.innerHTML='<span class="switch"><span>'+c.label+'</span><input type="checkbox" role="switch"><i aria-hidden="true"></i></span>';
  }else if(c.type==='choice'){
    lab.classList.add('pick');
    lab.innerHTML='<span>'+c.label+'</span><span class="choice"><select>'+c.options.map((o,i)=>'<option value="'+i+'">'+o+'</option>').join('')+'</select><i>'+icon('chevron')+'</i></span>';
  }else{
    lab.innerHTML='<span class="slider-heading"><span>'+c.label+'</span><output></output></span><input type="range" min="'+c.min+'" max="'+c.max+'" step="'+c.step+'">';
  }
  const input=lab.querySelector('input,select'),output=lab.querySelector('output');
  input.id='opt-'+c.id;input.setAttribute('aria-label',c.label);
  if(c.type==='toggle')input.onchange=()=>commit(s=>setValue(s,c,input.checked));
  else if(c.type==='choice')input.onchange=()=>commit(s=>setValue(s,c,+input.value));
  else {
    output.htmlFor=input.id;
    input.oninput=()=>commit(s=>setValue(s,c,+input.value),input);
    input.onchange=()=>{merging=null};
  }
  container.append(lab);settings.push({c,lab,input,output});
}
function createControls(d){
  settings=[];$('#controls').replaceChildren();$('#finish').replaceChildren();$('#paletteForm').hidden=true;
  for(const c of d.controls)addControl($('#controls'),c);
  const finish=[range('brightness','Brightness',100,5,140,'%'),range('grain','Grain',0,0,100,'%')];
  if(d.id!=='solid')finish.unshift(range('intensity','Pattern intensity',100,0,100,'%'));
  for(const c of finish)addControl($('#finish'),{...c,global:true});
  $('#seedBlock').hidden=d.id==='solid';
}
function syncEditor(){
  const st=active.state;
  syncLook('editor',st);syncPage();
  $('#seed').value=st.seed;$('#seed').classList.toggle('long',String(st.seed).length>6);
  syncPalette();
  all('.swatch').forEach((lab,i)=>{
    lab.style.backgroundColor=st.colors[i];
    if(lab.firstChild.value!==st.colors[i])lab.firstChild.value=st.colors[i];
    lab.title='Edit color '+(i+1)+'  ·  '+st.colors[i].toUpperCase();
  });
  for(const {c,lab,input,output} of settings){
    lab.hidden=(st.id==='chart'&&!st.values.stars&&['count','size','glints'].includes(c.id))||
      (st.id==='facets'&&c.id==='stroke'&&!st.values.lines)||
      (st.id==='solid'&&['angle','other'].includes(c.id)&&!st.values.blend)||
      (st.id==='mosaic'&&c.id==='light'&&st.values.gap===0)||
      (pageOn()&&c.id==='intensity');
    const val=getValue(st,c);
    if(c.type==='toggle')input.checked=val;
    else if(c.type==='choice')input.value=String(val);
    else{
      input.value=val;output.textContent=val+c.unit;
      input.style.setProperty('--fill',(100*(val-c.min)/(c.max-c.min))+'%');
      input.setAttribute('aria-valuetext',val+c.unit);
    }
  }
  updateUndo();
}

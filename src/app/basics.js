const $=sel=>document.querySelector(sel),all=sel=>[...document.querySelectorAll(sel)];
const icons={
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
 tiles:'<g fill="currentColor" stroke="none"><rect x="2" y="2" width="8.5" height="8.5" rx="1.2"/><rect x="13.5" y="2" width="8.5" height="8.5" rx="1.2"/><rect x="2" y="13.5" width="8.5" height="8.5" rx="1.2"/><rect x="13.5" y="13.5" width="8.5" height="8.5" rx="1.2"/></g>',
 small:'<g fill="currentColor" stroke="none">'+Array.from({length:9},(_,i)=>'<rect x="'+(2+7.5*(i%3))+'" y="'+(2+7.5*Math.floor(i/3))+'" width="5" height="5" rx=".9"/>').join('')+'</g>',
 bookmark:'<path d="M6.5 3h11A1.5 1.5 0 0 1 19 4.5V21l-7-4.65L5 21V4.5A1.5 1.5 0 0 1 6.5 3Z"/>',
 sun:'<circle cx="12" cy="12" r="4.3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 moon:'<path d="M20.8 14.2A9 9 0 0 1 9.8 3.1 9.1 9.1 0 1 0 20.8 14.2Z"/>',
 shuffle:'<path d="M3 6h2.6c4.7 0 7.9 12 12.4 12h3m-3.2-3.3L21 18l-3.2 3.3M3 18h2.6c1.9 0 3.4-1.7 4.5-3.3M14 9.4C15.4 7.2 16.5 6 18 6h3m-3.2-3.3L21 6l-3.2 3.3"/>',
 back:'<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
 chevron:'<path d="m6 9 6 6 6-6"/>',
 monitor:'<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
 phone:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.4"/><path d="M11 18.5h2"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15.5v3A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-3"/>',
 expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
 dice:'<g transform="rotate(-12 12 12)"><rect x="3.7" y="3.7" width="16.6" height="16.6" rx="3.3"/><path d="M8 8h.1m7.9 8h.1M12 12h.1M8 16h.1M16 8h.1" stroke-width="2.6"/></g>',
 refresh:'<path d="M3 10a9.1 9.1 0 0 1 15-4.6l2.8 3M21 3.5v5.2h-5.2M21 14a9.1 9.1 0 0 1-15 4.6l-2.8-3M3 20.5v-5.2h5.2"/>',
 reset:'<path d="M3 10a9 9 0 1 1 .6 6M3 4.5V10h5.5"/>',
 undo:'<path d="M8.5 4.8 3.3 10l5.2 5.2M4 10h10.7c4 0 6.3 2.1 6.3 6.3V19"/>',
 redo:'<path d="m15.5 4.8 5.2 5.2-5.2 5.2M20 10H9.3C5.3 10 3 12.1 3 16.3V19"/>',
 close:'<path d="m5 5 14 14M5 19 19 5"/>'
};
const icon=k=>'<svg class="ico '+k+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>';
all('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const setPressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
const label=(el,t)=>{el.title=t;el.setAttribute('aria-label',t)};
const clone=x=>JSON.parse(JSON.stringify(x)),key=JSON.stringify;
const load=(name,def)=>{try{const a=JSON.parse(localStorage.getItem('backdrop.1.'+name));return a??def}catch{return def}};
const store=(name,v)=>{try{localStorage.setItem('backdrop.1.'+name,JSON.stringify(v));return true}catch{warnStore();return false}};
let toastTimer,stuck='',storeWarned=false,dismissFrom=null;
function say(message){
  const el=$('#message'),text=$('#message span');clearTimeout(toastTimer);el.classList.add('show');text.textContent=message;
  toastTimer=setTimeout(()=>{el.classList.toggle('show',!!stuck);text.textContent=stuck},2900);
}
// A failed write means nothing here outlives the page: say so, once per page load, until dismissed by its button or by an
// Esc that would otherwise go Back or do nothing. A dialog, the open palette menu, a text box and a drop-down list keep
// their own Esc. Clicks go through the message to what is under it; only the button takes them.
const dismissButton=document.createElement('button');dismissButton.type='button';dismissButton.textContent='Dismiss';
function warnStore(){if(storeWarned)return;storeWarned=true;stuck='This device is not storing changes: saved designs and edits end when the page closes.';$('#message').append(dismissButton);say(stuck)}
function dismiss(){
  if(!stuck)return;const had=document.activeElement===dismissButton;
  stuck='';clearTimeout(toastTimer);$('#message').classList.remove('show');$('#message span').textContent='';dismissButton.remove();
  if(had&&dismissFrom?.isConnected)dismissFrom.focus({preventScroll:true});
}
dismissButton.onclick=dismiss;dismissButton.onfocus=e=>{dismissFrom=e.relatedTarget};
addEventListener('keydown',e=>{if(e.key==='Escape'&&stuck&&!e.defaultPrevented&&!document.querySelector('dialog[open]')&&$('#paletteMenu').hidden&&!e.target.matches?.('input:not([type=checkbox],[type=range],[type=color]),select,textarea')){dismiss();e.stopImmediatePropagation()}});
function theme(light){
  document.documentElement.classList.toggle('light',light);
  const button=$('#theme');button.innerHTML=icon(light?'moon':'sun');label(button,light?'Use dark theme':'Use light theme');
}
theme(load('light',false)===true);
$('#theme').onclick=()=>{const light=!document.documentElement.classList.contains('light');theme(light);store('light',light)};


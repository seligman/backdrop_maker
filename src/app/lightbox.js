const box=$('#lightbox');
function expand(){
  paletteOpen(false);$('#fullImage').append(pageOn()?$('#pagePreview'):art);cropView(true);box.showModal();
}
function homeFrame(){$('#previewFrame').prepend(art);art.after($('#pagePreview'))}
// The crop alone, scaled to fit the screen: CSS lays out the same canvas (no render); the fractions place it.
function cropView(on){
  const can=!pageOn()&&!cropMark.hidden;on=on&&can;
  if(on){const [w,h]=chosenSize(),{c,x,y}=cropIn(w,h),s=$('#fullImage').style;s.setProperty('--fl',x/c.w);s.setProperty('--ft',y/c.h);s.setProperty('--fw',w/c.w);s.setProperty('--fh',h/c.h)}
  box.classList.toggle('cropped',on);const b=$('#fullCrop');b.hidden=!can;b.textContent=on?'Show whole picture':'Show crop';
}
function collapse(){if(box.open)box.close();homeFrame()}
box.onclose=homeFrame;
// A double-tap that recentres moves the frame from under the finger, so its click lands on the picture: not a tap to close.
let frameUp=-1e3;cropMark.addEventListener('pointerup',e=>{frameUp=e.timeStamp});
box.onclick=e=>{if(!e.target.closest('#sample,#cropMark,#fullCrop')&&e.timeStamp-frameUp>500)collapse()};$('#expand').onclick=expand;
$('#fullCrop').onclick=()=>cropView(!box.classList.contains('cropped'));
window.addEventListener('resize',()=>{if(box.open&&box.classList.contains('cropped'))cropView(true)});
window.addEventListener('keydown',e=>{
  if(!active)return;
  if(box.open){if(e.key.toLowerCase()==='f')collapse();return}
  if(!$('#paletteMenu').hidden){if(e.key==='Escape'){e.preventDefault();paletteOpen(false,true)}return}
  if(e.target.matches('input,select,textarea')||e.altKey)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
    e.preventDefault();$(e.shiftKey?'#redo':'#undo').click();return;
  }
  if(e.metaKey||e.ctrlKey||e.repeat)return;
  if(e.key==='Escape')$('#back').click();
  else if(e.key.toLowerCase()==='f')expand();
  else if(e.key.toLowerCase()==='r')$('#randomize').click();
  else if(e.code==='Space'&&!e.target.closest('a,button')&&!$('#seedBlock').hidden){
    e.preventDefault();$('#newSeed').click();
  }
});

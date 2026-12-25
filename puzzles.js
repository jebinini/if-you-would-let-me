
const el=id=>document.getElementById(id)
function gear(n){
 const pt=(r,a)=>[r*Math.cos(a),r*Math.sin(a)].join(',')
 const points=[]
 for(let i=0;i<n;i++)for(let [t,r] of [[0,144],[.2,144],[.3,163],[.7,163],[.8,144]])points.push(pt(r,(i+t)*Math.PI*2/n))
 let shape='<polygon points="'+points.join(' ')+'"/><path stroke-dasharray="10 5 2 5" d="M-220 0H220M0 -220V220"/>'
 for(let r of [30,42,118,125,154,180])shape+='<circle r="'+r+'" '+(r>130?'stroke-dasharray="4 4"':'')+'/>'
 for(let i=0;i<6;i++)shape+='<circle transform="rotate('+60*i+')" cx="80" r="22"/>'
 return '<svg viewBox="-190 -190 380 380">'+shape+'</svg>'
}
el('drawing').innerHTML=gear(24)+gear(20)
const display=el('screen'),msg=el('msg')
let parts=[''],done=false,busy=false
function clearCalc(){
 parts=[''];done=false;msg.textContent='M + D + YYYY'
 display.textContent='0';display.style.fontSize=''
}
function key(k){
 if(busy)return
 if(k==='AC'){clearCalc();return}
 const ops='+-×÷'
 if(k==='⌫'){
  if(done){clearCalc();return}
  if(parts.at(-1)===''&&parts.length>1)parts.splice(-2)
  else parts[parts.length-1]=parts.at(-1).slice(0,-1)
 }else if(ops.includes(k)){
  if(!parts[0])return
  if(parts.at(-1)==='')parts[parts.length-2]=k
  else if(parts.length<19)parts.push(k,'')
  done=false
 }else if(k==='='){
  if(parts.length<3||!parts.at(-1)){msg.textContent='Finish the sum';return}
  const unlock=parts.length===5&&parts[1]==='+'&&parts[3]==='+'&&
    Number(parts[0])===7&&Number(parts[2])===3&&Number(parts[4])===2005
  let x=Number(parts[0])
  for(let i=1;i<parts.length;i+=2){
   const y=Number(parts[i+1])
   x={'+':x+y,'-':x-y,'×':x*y,'÷':x/y}[parts[i]]
   if(!Number.isFinite(x)){clearCalc();msg.textContent='Cannot divide by zero';return}
  }
  parts=[String(Number(x.toPrecision(9)))];done=true
  msg.textContent=unlock?'Unlocked ♥':'Try your birthday again'
  if(unlock){busy=true;setTimeout(()=>{show('cover');busy=false;clearCalc()},850)}
 }else{
  if(done)clearCalc()
  let n=parts.at(-1)
  if(n.length>=8||k==='.'&&n.includes('.'))return
  parts[parts.length-1]=k==='.'&&!n?'0.':n==='0'&&k!=='.'?k:n+k
 }
 const line=parts.join('')
 display.style.fontSize=line.length>11?'18px':line.length>8?'25px':''
 display.textContent=line.length>17?'…'+line.slice(-16):line||'0'
 if(!done)msg.textContent='M + D + YYYY'
}
const keyIcons={
 '⌫':'M9 5H22V19H9L2 12Z M12 9.5L17 14.5 M17 9.5L12 14.5',
 '×':'M6 6L18 18M18 6L6 18',
 '-':'M4.5 12H19.5',
 '+':'M4.5 12H19.5M12 4.5V19.5',
 '÷':'M4.5 12H19.5M12 5.5V6M12 18V18.5',
 '=':'M5 9H19M5 15H19'
}
for(let k of ['AC','⌫','÷','×','7','8','9','-','4','5','6','+','1','2','3','=','0','.']){
 const btn=document.createElement('button')
 btn.textContent=k;btn.className=k==='AC'?'ac':k==='='?'eq':k==='0'?'zero':'⌫÷×-+'.includes(k)?'op':''
 if(keyIcons[k]){
  btn.setAttribute('aria-label',k==='⌫'?'Backspace':k)
  btn.title=({'⌫':'Backspace','×':'Multiply','÷':'Divide','-':'Subtract','+':'Add','=':'Equals'})[k]
  btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" style="width:'+(k==='⌫'?'1.12em':'.94em')+';stroke-width:'+(k==='⌫'?1.65:2.3)+'"><path d="'+keyIcons[k]+'"/></svg>'
 }
 if(k==='=')btn.style.gridArea='4/4/6/5',btn.style.height='auto'
 btn.onclick=()=>key(k);el('keys').append(btn)
}
document.addEventListener('keydown',e=>{
 if(el('entry').hidden||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key==='Enter'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&e.target.id==='hint')return
 const k=({Enter:'=',Backspace:'⌫',Escape:'AC','*':'×','x':'×','X':'×','/':'÷'})[e.key]||e.key
 if(k==='AC'||k.length===1&&'0123456789.÷×-+=⌫'.includes(k)){e.preventDefault();key(k)}
})
el('hint').onclick=()=>{el('hint').textContent='Month + day + four-digit year. Then press =.'}
const slider=el('force'),latch=el('release')
function moveLever(){
 const d=Number(slider.value)
 el('pointer').setAttribute('transform','translate('+(40+d*7.2)+' 0)')
 el('meter').textContent=d+' cm  ·  '+d+' N·m'
 latch.disabled=d!==25
 latch.textContent=d===25?'Open my letter':d<25?'More torque needed':'Too much torque'
}
slider.oninput=moveLever;moveLever()
el('help').onclick=()=>{el('help').textContent='100 N × 0.25 m = 25 N·m. Try 25 cm.'}
latch.onclick=()=>show('letter')
el('pull').onclick=()=>{
 el('pull').classList.add('lit')
 setTimeout(()=>{if(!el('lamp').hidden)show('art');el('pull').classList.remove('lit')},850)
}
function show(id){
 document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==id)
 const active=document.getElementById(id)
 active.tabIndex=-1;active.focus({preventScroll:true});scrollTo(0,0)
}
for(let i=0;i<35;i++){
 let b=document.createElement('b'),size=1+Math.random()*3
 b.style.cssText='left:'+Math.random()*100+'%;width:'+size+'px;height:'+size+'px;top:'+(58+Math.random()*44)+'%;animation-duration:'+(3+Math.random()*5)+'s;animation-delay:-'+Math.random()*25+'s'
 flies.append(b)
}
lights.onclick=()=>{flies.hidden=!flies.hidden;lights.setAttribute('aria-pressed',!flies.hidden)}
if(matchMedia('(prefers-reduced-motion: reduce)').matches)lights.click()
// Fill in these filenames and the note before sharing. Use empty strings for preview mode.
const memories = {
  firstStar:  {title:'through my eyes.', type:'video', src:'timelapse.mp4'},
  secondStar: {title:'a little something.', type:'video', src:'video.mp4',caption:'i showed this to you before, right? hahaha. you thought it was the main gift ‘no? 🤪'},
  thirdStar: {items:[
    {title:'us.',type:'video',src:'us.mp4'},
    {title:'us.',type:'img',src:'us-1.webp'},
    {title:'us.',type:'img',src:'us-2.webp'}
  ]},
  crescent:   {title:'mi amor.', type:'note', text:``}
}
const popup=el('memory'), bodyBox=el('memoryBody'), picker=el('chooseFile'), noteBox=el('writeNote')
let current
function clearMedia(){
 const v=bodyBox.querySelector('video')
 if(v){v.pause();v.removeAttribute('src');v.load()}
 bodyBox.replaceChildren()
}
function displayMemory(){
 clearMedia()
 drawStrip()
 const m=current,isNote=m.type==='note',ready=!!(isNote?m.text:m.src)
 const media=m.src||m.preview
 el('draftTools').hidden=ready
 el('memoryTitle').textContent=m.title
 el('draftStatus').textContent='Private preview only. Changes here last until you reload this page.'
 noteBox.hidden=true
 if(isNote){
  const text=m.text||m.preview
  if(text){
   const p=document.createElement('div')
   p.id='moonText';p.textContent=text;bodyBox.append(p)
  }
  noteBox.value=text||''
  noteBox.hidden=!!text
  el('previewItem').textContent=text?'Edit note':'Preview note'
 }else{
  picker.accept=m.type==='video'?'video/*':'image/*'
  el('previewItem').textContent=media?'Choose another file':m.type==='img'?'Choose photo '+slide:m===memories.firstStar?'Choose timelapse':'Choose video'
  if(media){
   const file=document.createElement(m.type)
   if(m.type==='video'){file.controls=true;file.playsInline=true;file.preload='metadata'}
   else file.alt=slide===1?'Us resting our heads together':'A kiss on the forehead'
   file.onerror=()=>{if(file.isConnected)bodyBox.textContent='This file couldn’t be displayed. Try an MP4 video or a JPEG photo.'}
   if(m.type==='img')file.draggable=false
   file.src=media;bodyBox.append(file)
   if(m.caption){
    const caption=document.createElement('p')
    caption.id='videoCaption';caption.textContent=m.caption
    bodyBox.append(caption)
   }
  }
 }
}
for(const [id,m] of Object.entries(memories)){
 el(id).onclick=()=>{if(m.items)selectSlide(0);else{current=m;displayMemory()}popup.showModal()}
}
picker.onchange=()=>{
 const file=picker.files[0]
 if(!file)return
 if(current.preview)URL.revokeObjectURL(current.preview)
 current.preview=URL.createObjectURL(file);picker.value='';displayMemory()
}
el('previewItem').onclick=()=>{
 if(current.type!=='note'){picker.click();return}
 if(noteBox.hidden){
  bodyBox.replaceChildren();noteBox.hidden=false;noteBox.focus()
  el('previewItem').textContent='Preview note'
 }else if(noteBox.value.trim()){current.preview=noteBox.value;displayMemory()}
 else noteBox.focus()
}
el('dismiss').onclick=()=>popup.close()
popup.onclose=clearMedia
popup.onclick=e=>{
 const r=popup.getBoundingClientRect()
 if(e.target===popup&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))popup.close()
}
let slide=0, touchStart=null
const reel=memories.thirdStar.items
function selectSlide(n){
 slide=(n+reel.length)%reel.length
 current=reel[slide]
 displayMemory()
}
function drawStrip(){
 const active=reel.includes(current)
 el('strip').hidden=!active
 popup.classList.toggle('gallery',active)
 if(!active)return
 el('position').textContent=(slide+1)+' of '+reel.length
 reel.forEach((item,i)=>{
  const btn=el('frame'+i)
  btn.setAttribute('aria-pressed',String(slide===i))
  const src=item.src||item.preview
  const tile=btn.querySelector('.tile')
  if(src&&tile.dataset.source!==src){
   const thumb=document.createElement(item.type)
   if(item.type==='video'){thumb.muted=true;thumb.playsInline=true;thumb.preload='metadata'}
   else thumb.alt=''
   thumb.draggable=false;thumb.src=src;tile.replaceChildren(thumb);tile.dataset.source=src
  }
 })
}
reel.forEach((item,i)=>el('frame'+i).onclick=()=>selectSlide(i))
popup.addEventListener('keydown',e=>{
 if(!reel.includes(current)||e.target.tagName==='VIDEO'||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();selectSlide(slide+(e.key==='ArrowRight'?1:-1))
  el('frame'+slide).focus({preventScroll:true})
 }
})
popup.addEventListener('touchstart',e=>{
 touchStart=null
 if(!reel.includes(current)||e.touches.length!==1)return
 const p=e.touches[0]
 if(e.target.tagName==='VIDEO'&&p.clientY>e.target.getBoundingClientRect().bottom-55)return
 touchStart=[p.clientX,p.clientY]
},{passive:true})
popup.addEventListener('touchend',e=>{
 if(!touchStart||!reel.includes(current))return
 const p=e.changedTouches[0],x=p.clientX-touchStart[0],y=p.clientY-touchStart[1]
 touchStart=null
 if(Math.abs(x)>45&&Math.abs(x)>1.6*Math.abs(y))selectSlide(slide+(x<0?1:-1))
},{passive:true})
memories.crescent.text = `**hi baby! ♡**

if you’re reading this, congratulations!

you’ve successfully made it to the part of the internet that exists solely because i am ridiculously in love with you. *tignan mo, nasabi ko na oh!!!! HAHAHAHAHA KILIG KA 'NO?*

i could’ve just sent you a long, cheesy message like a normal person, but unfortunately for both of us, i have access to the internet, a little creativity, and an unhealthy amount of affection for you. *AYIEEEEE*

so, i made you a website. because apparently, saying “i love you” isn’t enough anymore. i have to code it into existence.

anyway, consider this your little corner of the internet. made with love, a questionable amount of patience, and several moments of wondering why something wasn’t working when it literally worked five minutes ago.

i hope this makes you smile as much as you make me smile just by existing.

**i love you.**
**HOLY HELL.**
**an embarrassing amount, actually.**

yours, unfortunately for you,
your favourite headache. ♡

PS: share mo sa iba, idc!!! it shows how much i love you :3`;

document.getElementById('crescent').addEventListener('click', () => {
  const note = document.getElementById('moonText');
  if (!note) return;

  note.replaceChildren();

  for (const part of memories.crescent.text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)) {
    if (!part.startsWith('*')) {
      note.append(part);
      continue;
    }

    const bold = part.startsWith('**');
    const span = document.createElement(bold ? 'strong' : 'em');

    span.textContent = bold
      ? part.slice(2, -2)
      : part.slice(1, -1);

    note.append(span);
  }

  document.getElementById('memory').scrollTop = 0;
});
// Spotify playlist — upstairs bedroom window
const musicWindow = document.createElement('button');

musicWindow.id = 'musicWindow';
musicWindow.setAttribute('aria-label', 'Our little playlist');

document.getElementById('facade').appendChild(musicWindow);

musicWindow.onclick = () => {
  clearMedia();

  document.getElementById('strip').hidden = true;
  document.getElementById('draftTools').hidden = true;
  popup.classList.remove('gallery');

  document.getElementById('memoryTitle').textContent =
    'what loving you sounds like.';

  bodyBox.innerHTML = `
    <div class="music-card">
      <div class="music-symbol">♫</div>

      <p class="music-caption">
        in case you ever wondered what it sounds like
        inside my head whenever i think of you.
      </p>

      <a class="spotify-link"
         href="https://open.spotify.com/playlist/6SfGyH0MvfHQfo6AhTygtf"
         target="_blank"
         rel="noopener noreferrer">
         Listen on Spotify
      </a>

      <p class="music-footer">
        with all the love for you i have in me. ♡
      </p>
    </div>
  `;

  popup.showModal();
};
// Background music for the letter
const loveSong = new Audio('Running Out of Songs.mp3');

loveSong.loop = true;
loveSong.volume = 0;
loveSong.preload = 'auto';

let fadeTimer;
let musicPaused = false;

// Create music control
const musicControl = document.createElement('button');

musicControl.id = 'musicControl';
musicControl.innerHTML = '♫';
musicControl.title = 'Pause music';
musicControl.setAttribute('aria-label', 'Pause music');
musicControl.hidden = true;

document.body.appendChild(musicControl);

// Gradually fade music in
function fadeInMusic() {
    clearInterval(fadeTimer);

    loveSong.play().then(() => {
        musicControl.innerHTML = '♫';
        musicControl.title = 'Pause music';
        musicControl.setAttribute('aria-label', 'Pause music');

        if (musicPaused || musicControl.hidden) return;

        fadeTimer = setInterval(() => {
            loveSong.volume = Math.min(
                loveSong.volume + 0.01, 0.35
            );

            if (loveSong.volume >= 0.35) {
                clearInterval(fadeTimer);
            }
        }, 100);
    }).catch(() => {
        musicControl.innerHTML = '▷';
        musicControl.title = 'Play music';
        musicControl.setAttribute('aria-label', 'Play music');
        musicPaused = true;
    });
}

// Gradually fade music out
function fadeOutMusic() {
    clearInterval(fadeTimer);

    fadeTimer = setInterval(() => {
        loveSong.volume = Math.max(
            loveSong.volume - 0.01, 0
        );

        if (loveSong.volume <= 0) {
            clearInterval(fadeTimer);
            loveSong.pause();
            loveSong.currentTime = 0;
        }
    }, 60);
}

// Start when the letter is opened
document.getElementById('release')
.addEventListener('click', () => {
    musicPaused = false;
    musicControl.hidden = false;
    fadeInMusic();
});

// Pause and resume button
musicControl.onclick = () => {
    if (!loveSong.paused && !musicPaused) {
        clearInterval(fadeTimer);
        loveSong.pause();
        musicPaused = true;
        musicControl.innerHTML = '▷';
        musicControl.title = 'Play music';
        musicControl.setAttribute('aria-label', 'Play music');
    } else {
        musicPaused = false;
        fadeInMusic();
    }
};

// Monitor navigation between sections
const musicObserver = new MutationObserver(() => {
    const isReading =
        !document.getElementById('letter').hidden ||
        !document.getElementById('lamp').hidden ||
        !document.getElementById('art').hidden;

    if (!isReading && !musicControl.hidden) {
        musicControl.hidden = true;
        musicPaused = true;
        fadeOutMusic();
    }
});

document.querySelectorAll('section').forEach(section => {
    musicObserver.observe(section, {
        attributes: true,
        attributeFilter: ['hidden']
    });
});

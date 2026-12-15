const $=s=>document.querySelector(s)
const {photos,messages,captions,roasts,intro}=copy
$('#intro').textContent=intro
const escapeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const popup=$('#popup'), panel=$('#panel')
function openPanel(html){
 cue("pop")
 panel.innerHTML=html
 if(!popup.open)popup.showModal()
 popup.scrollTop=0
 const title=$('#title')
 title.tabIndex=-1;title.focus({preventScroll:true})
}
popup.addEventListener('close',()=>cue('close'))
$('.close').onclick=()=>popup.close()
popup.onclick=e=>{if(e.target===popup)popup.close()}
function snap(i,parent,cls=''){
 const el=document.createElement('button')
 el.className='snap '+cls
 el.innerHTML='<img '+(cls?'':'loading="lazy"')+' alt="'+photos[i].alt+'" src="'+photos[i].src+'"><span class="short">'+escapeText(captions[i])+'</span>'
 el.onclick=()=>show(i)
 $(parent).append(el)
}
;[8,1,13,18].forEach((i,j)=>snap(i,'#snaps','abcd'[j]))
let shown=0
function more(){
 const end=Math.min(photos.length,shown+8)
 while(shown<end)snap(shown++,'#grid')
 $('#more').textContent=shown===photos.length?'Show fewer photos':'Show more evidence ('+shown+'/34)'
}
more()
$('#more').onclick=()=>{
 if(shown===photos.length){shown=0;$('#grid').replaceChildren();$('#album').scrollIntoView()}
 more()
}
let current
function show(i){
 current=(i+photos.length)%photos.length
 const p=photos[current]
 openPanel('<img src="'+p.src+'" alt="'+p.alt+'"><h2 id="title" class="caption">'+escapeText(captions[current])+'</h2><p>'+escapeText(roasts[current])+'</p><div class="controls"><button id="prev">Prev</button><span>'+(current+1)+' / 34</span><button id="next">Next</button></div>')
 $('#prev').onclick=()=>show(current-1)
 $('#next').onclick=()=>show(current+1)
}
document.addEventListener('keydown',e=>{
 if(!popup.open||!$('#prev'))return
 if(e.key==='ArrowRight')show(current+1)
 if(e.key==='ArrowLeft')show(current-1)
})
let x0
panel.ontouchstart=e=>x0=e.touches[0].clientX
panel.ontouchend=e=>{
 let dx=e.changedTouches[0].clientX-x0
 if($('#prev')&&Math.abs(dx)>65)show(current-Math.sign(dx))
}
let letterIndex=0
function renderLetters(index=0){
 letterIndex=Math.max(0,Math.min(index,messages.length-1))
 const message=messages[letterIndex]
 $('#letter-from').textContent='From '+message.name
 $('#letters-title').textContent=message.title
 $('#letter-body').replaceChildren()
 message.body.split(/\n\s*\n/).forEach(text=>{
  const paragraph=document.createElement('p')
  paragraph.textContent=text
  $('#letter-body').append(paragraph)
 })
 $('#letter-position').textContent=(letterIndex+1)+' / '+messages.length
 $('#letter-back').hidden=letterIndex===0
 $('#letter-next').hidden=letterIndex===messages.length-1
 $('#letter-back').onclick=()=>{renderLetters(letterIndex-1);$('#letters-title').focus()}
 $('#letter-next').onclick=()=>{renderLetters(letterIndex+1);$('#letters-title').focus()}
}

// Unzip once, then read one personal message at a time.
function setupLetterEnvelope(){
 const track=$('#zip-track'),handle=$('#zip-handle')
 let progress=0,opened=false,drag=null
 const setProgress=value=>{
  progress=Math.max(0,Math.min(100,value))
  track.style.setProperty('--unzipped',progress/100)
  handle.style.left=(track.clientWidth-handle.offsetWidth)*progress/100+'px'
  handle.setAttribute('aria-valuenow',String(Math.round(progress)))
  handle.setAttribute('aria-valuetext',progress===0?'Closed':Math.round(progress)+'% unzipped')
 }
 const openLetters=()=>{
  if(opened)return
  opened=true
  renderLetters()
  $('#letter-seal').hidden=true
  $('#letter-reveal').hidden=false
  $('#letters-title').focus({preventScroll:true})
 }
 handle.addEventListener('pointerdown',event=>{
  if(opened||event.isPrimary===false||event.button!==0)return
  event.preventDefault()
  drag={id:event.pointerId,startX:event.clientX,startProgress:progress}
  handle.setPointerCapture(event.pointerId)
  track.classList.add('dragging')
 })
 handle.addEventListener('pointermove',event=>{
  if(!drag||event.pointerId!==drag.id)return
  const travel=Math.max(1,track.clientWidth-handle.offsetWidth)
  setProgress(drag.startProgress+(event.clientX-drag.startX)/travel*100)
 })
 const finishDrag=(event,cancelled=false)=>{
  if(!drag||event.pointerId!==drag.id)return
  const pointerId=drag.id
  drag=null
  track.classList.remove('dragging')
  if(handle.hasPointerCapture(pointerId))handle.releasePointerCapture(pointerId)
  if(!cancelled&&progress>=95)openLetters()
  else setProgress(0)
 }
 handle.addEventListener('pointerup',event=>finishDrag(event))
 handle.addEventListener('pointercancel',event=>finishDrag(event,true))
 handle.addEventListener('lostpointercapture',event=>finishDrag(event,true))
 handle.addEventListener('keydown',event=>{
  if(opened)return
  const adjustments={ArrowRight:10,ArrowUp:10,ArrowLeft:-10,ArrowDown:-10}
  if(event.key in adjustments){event.preventDefault();setProgress(progress+adjustments[event.key])}
  else if(event.key==='Home'){event.preventDefault();setProgress(0)}
  else if(['End','Enter',' '].includes(event.key)){event.preventDefault();setProgress(100)}
  else return
  if(progress>=100)openLetters()
 })
 window.addEventListener('resize',()=>{if(!opened)setProgress(progress)})
 setProgress(0)
}
setupLetterEnvelope()

const questions=[
 ['Seth calls and says “real quick.” How long are you on the phone?',['Three minutes','Two hours','He just needed the Wi-Fi password'],1,23,'The first 45 minutes are just him explaining who everyone is.'],
 ['Seth paid $700 for an oil change and a battery. What else did he get?',['A second car','A catalytic converter','Robbed.'],2,18,'Congratulations to his mechanic on the purchase of this beautiful boat.'],
 ['What survived the attempt to start a frat?',['A lifelong friendship and too many suits','A functioning frat','The founding budget'],0,20,'The frat folded. Somehow we’re still getting dressed up every weekend.'],
 ['How does Seth tell someone their eyes remind him of the stars?',['A text','In Spanish, regardless of their Spanish','He maintains mysterious eye contact'],1,13,'“Tus ojos me recuerdan a las estrellas.” Meanwhile she’s waiting for the subtitles.'],
 ['You just delivered the best joke of your life. Seth says…',['“You should do stand-up.”','“That was incredible.”','“Funny guy, hahaha.”'],2,0,'The highest honor in comedy. Please keep your acceptance speech under two hours.']
]
let score=0
function ask(n){
 const [q,opts,right,p,r]=questions[n]
 openPanel('<b>How well do you know Seth? · '+(n+1)+'/5</b><h2 id="title">'+q+'</h2><div class="controls choices"></div>')
 opts.forEach((o,i)=>{
 const el=document.createElement('button');el.textContent=o
 el.onclick=()=>{
 const win=i===right
 if(win)score++
 openPanel('<img class="reaction" src="'+photos[p].src+'" alt="'+photos[p].alt+'"><h2 id="title">'+(win?'Nailed it!':'Be serious 😭')+'</h2><b>'+opts[right]+'</b><p>'+r+'</p><div class="controls"><button>'+(n===4?'Get my results':'Next question')+'</button></div>')
 $('.controls button').onclick=()=>n===4?results():ask(n+1)
 cue(win?"correct":"wrong");if(!win)rainbows(n+1)
 if(win)burst(24)
 }
 $('.choices').append(el)
 })
}
function results(){
 openPanel('<h2 id="title">'+score+'/5 · '+(score===5?'Seth, is that you?':score>2?'Inner circle':'New phone, who dis?')+'</h2><p>'+(score===5?'You know too much. Expect a call. Block off two hours.':score>2?'You’re invited to the next suit weekend.':'Don’t worry. We’ve prepared a 34-photo study guide.')+'</p><div class="controls"><button id="wish">Make a wish</button><button id="retry">Play again</button></div>')
 $('#wish').onclick=wish;$('#retry').onclick=start;burst()
}
function start(){score=0;ask(0);burst(48)}
document.querySelectorAll('[data-quiz]').forEach(b=>b.onclick=start)
function wish(){
 openPanel('<h2 id="title">Make a wish, Seth!</h2><button id="cake" style="font-size:100px" aria-label="Blow out the candles">🎂</button><p>Tap the cake to blow out the candles.</p>')
 $('#cake').onclick=()=>{
 openPanel('<h2 id="title">We love you, bro.</h2><p>Hope it comes true. Unless you wished for us to delete these photos.</p><div class="controls"><button id="read">Open the birthday card</button><button id="again">More confetti</button></div>')
 $('#read').onclick=()=>{popup.close();$('#letters').scrollIntoView()}
 $('#again').onclick=()=>burst();burst()
 }
}
$('#party').onclick=wish
$('#makeWish').onclick=wish
const colors=['#ff6879','#ff9d44','#ffdc3e','#70d57c','#65a6ff','#b18aff']
$('.rainbow').innerHTML=['#161410',...colors,'#161410'].map((c,i)=>{
 const r=[58,55,48,41,34,27,20,15][i]
 return '<path d="M'+(62-r)+' 63a'+r+' '+r+' 0 0 1 '+(2*r)+' 0" stroke="'+c+'" stroke-width="'+(i===0||i===7?3:7.5)+'" fill="none"/>'
}).join('')+'<path d="M3 63H49M75 63H121" stroke="#161410" stroke-width="3"/>'
$('.ticker').append($('.ticker div').cloneNode(true),$('.ticker div').cloneNode(true))
;[[2,19,2],[29,3,4],[25,38,0],[36,77,2],[63,76,4],[70,24,0],[94,6,2],[95,81,4],[4,85,0],[67,91,2],[28,62,3],[72,53,2],[57,1,3],[2,58,4],[36,6,5],[82,94,0]].forEach(([x,y,c],i)=>{
 const star=i%3===0
 $('#bits').insertAdjacentHTML('beforeend','<svg style="left:'+x+'%;top:'+y+'%;width:'+(star?3.2:1.5)+'%;transform:rotate('+i*37+'deg)" viewBox="0 0 40 40"><path d="'+(star?'M20 2L25 15L38 20L25 25L20 38L15 25L2 20L15 15Z':'M14 2H26V37H14Z')+'" fill="'+colors[c]+'" stroke="#181615" stroke-width="2.5"/></svg>')
})
function burst(count=145){
 cue("sparkle")
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 for(let i=0;i<count;i++){
 const el=document.createElement('i')
 el.className='confetti'
 el.style.cssText='background:'+colors[i%6]+';width:9px;height:16px;left:'+Math.random()*100+'%;top:'+(reduced?Math.random()*100:0)+'%'
 ;(popup.open?popup:document.body).append(el)
 el.animate(reduced?[{opacity:1},{opacity:0}]:[{transform:'translateY(-25px)'},{transform:'translate('+ (Math.random()*240-120)+'px,105vh) rotate(730deg)'}],{duration:reduced?800:1200+Math.random()*1300,delay:Math.random()*300,fill:'both'}).onfinish=()=>el.remove()
 }
}
const original=copy.entryQuestions

let reactionTimer
function celebrateAnswer(message,level){
 const banner=$('#reaction')
 clearTimeout(reactionTimer)
 banner.hidden=false
 banner.textContent=message
 banner.style.setProperty('--level',level)
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
  banner.animate([{transform:'translateY(-22px) rotate(-3deg) scale(.92)'},{transform:'translateY(0) rotate(1deg) scale(1.04)'},{transform:'none'}],{duration:420})
 }
 burst(18+level*24)
 reactionTimer=setTimeout(()=>{banner.hidden=true},2200)
}
let step=0,misses=0
let quizPrank=null,prankFrame=0,prankTimer,prankExpiry
const prankMotion=matchMedia('(prefers-reduced-motion:reduce)')
function stopQuizPrank(){
 cancelAnimationFrame(prankFrame);clearTimeout(prankTimer);clearTimeout(prankExpiry)
 if(quizPrank)quizPrank.remove()
 quizPrank=null
}
function showQuizPrank(config=copy.quizPrank,lifetime=0){
 stopQuizPrank()
 const prank=document.createElement('div')
 prank.className='quiz-prank'+(config.large?' quiz-prank-large':'');prank.setAttribute('aria-hidden','true')
 const card=document.createElement('div');card.className='prank-card'
 const picture=document.createElement('img')
 picture.alt='';picture.width=config.width||700;picture.height=config.height||604
 const caption=document.createElement('strong');caption.textContent='BOOM.'
 card.append(picture,caption);prank.append(card)
 quizPrank=prank
 let x=0,y=0,vx=145,vy=110,lastTime=0
 const tick=time=>{
  if(quizPrank!==prank)return
  const maxX=Math.max(8,window.innerWidth-prank.offsetWidth-8)
  const maxY=Math.max(8,window.innerHeight-prank.offsetHeight-8)
  const delta=lastTime?Math.min((time-lastTime)/1000,.035):0
  lastTime=time
  x+=vx*delta;y+=vy*delta
  if(x>=maxX){x=maxX;vx=-Math.abs(vx)}
  if(x<=8){x=8;vx=Math.abs(vx)}
  if(y>=maxY){y=maxY;vy=-Math.abs(vy)}
  if(y<=8){y=8;vy=Math.abs(vy)}
  prank.style.transform=`translate3d(${x}px,${y}px,0)`
  if(!prankMotion.matches)prankFrame=requestAnimationFrame(tick)
 }
 picture.onload=()=>{
  if(quizPrank!==prank)return
  document.body.append(prank)
  x=Math.max(8,(window.innerWidth-prank.offsetWidth)/2)
  y=prankMotion.matches?12:Math.max(8,(window.innerHeight-prank.offsetHeight)/3)
  tick(performance.now())
  if(!prankMotion.matches)card.animate([
   {transform:'scale(.15) rotate(-18deg)',opacity:0},
   {transform:'scale(1.18) rotate(7deg)',opacity:1,offset:.6},
   {transform:'scale(1) rotate(0)',opacity:1}
  ],{duration:500,easing:'ease-out'})
  prankTimer=setTimeout(()=>{caption.textContent=config.message},850)
  if(lifetime)prankExpiry=setTimeout(stopQuizPrank,lifetime)
 }
 picture.onerror=()=>{if(quizPrank===prank)stopQuizPrank()}
 picture.src=config.src
}
prankMotion.addEventListener('change',()=>{if(prankMotion.matches)stopQuizPrank()})
const check=$('#check'),submit=$('#check button')
function question(){
 const item=original[step]
 $('#progress').textContent='Question '+(step+1)+' of '+original.length
 $('#meter').innerHTML=original.map((_,i)=>'<i class="'+(i<=step?'lit':'')+'"></i>').join('')
 $('#prompt').textContent=item.prompt
 $('#answers').replaceChildren()
 $('#answers').classList.toggle('typed-answer',item.type==='text')
 if(item.type==='text'){
  const field=document.createElement('input')
  field.type='text';field.name='answer';field.required=true;field.id='typedAnswer'
  field.placeholder=item.placeholder||'';field.autocomplete='off';field.autocapitalize='none';field.spellcheck=false
  field.maxLength=40;field.setAttribute('aria-labelledby','prompt')
  $('#answers').append(field)
 }else for(const choice of item.choices){
  const label=document.createElement('label')
  label.innerHTML='<input type="radio" required name="answer" value="'+choice.value+'"><span>'+choice.label+'</span>'
  $('#answers').append(label)
 }
 submit.disabled=true
 submit.textContent=step===original.length-1?'Unlock my birthday':'Check answer'
 if(step)$('#prompt').focus({preventScroll:true})
}
check.oninput=check.onchange=()=>{submit.disabled=!String(new FormData(check).get('answer')||'').trim();$('#response').textContent=''}
check.onsubmit=e=>{
 e.preventDefault()
 const response=$('#response')
 const item=original[step]
 const answer=String(new FormData(check).get('answer')||'').trim().toLowerCase()
 if(!answer)return
 if(item.id==='milk'&&item.image&&item.answers.includes(answer)){
  showQuizPrank({...item.image,message:'MILK.',large:true},4200)
  cue('boom')
 }
 if(!item.answers.includes(answer)){
  misses++
  cue("wrong");rainbows(misses)
  if(item.id==='gay'){showQuizPrank();cue('boom')}
  const level=Math.min(misses,5)
  const signals=['Ping!','Double rainbow','High camp','Parade inbound','MAX PRIDE']
  const jokes=copy.wrongPhrases
  $('.spectrum i').style.width=(level*20)+'%'
  $('#reading').textContent=(level*20)+'% · '+signals[level-1]+' · '+misses+(misses===1?' miss':' misses')
  celebrateAnswer(jokes[(misses-1)%jokes.length], level)
  response.textContent='i want NOTHING to do with that 👉 Seth'
  if(item.id==='gay')response.textContent=copy.quizPrank.message
  check.reset();submit.disabled=true;return
 }
 cue("correct")
 if(item.id!=='milk')stopQuizPrank()
 celebrateAnswer(item.correctMessage,2)
 step++
 if(step===original.length){
  $('#gate').hidden=true
  $('#surprise').hidden=false
  window.scrollTo({top:0,behavior:'instant'})
  $('#makeWish').focus({preventScroll:true})
  burst(180)
 }else{
  response.textContent=item.id==='gay'?'Loud, proud, and loved by all of us! 🌈':''
  question();burst(item.id==='gay'?100:18)
 }
}
question()

let effectsEnabled=true
let effectsAudio
const melodies={correct:[523,659,784],wrong:[220,165,110],boom:[70,45],pop:[620,940],close:[500,330],sparkle:[1180,1580],tap:[390]}
function cue(name){
 if(!effectsEnabled)return
 const AudioEngine=window.AudioContext||window.webkitAudioContext
 if(!AudioEngine)return
 try{
  effectsAudio??=new AudioEngine()
  if(effectsAudio.state!=='running')effectsAudio.resume().catch(()=>{})
  melodies[name].forEach((frequency,index)=>{
   const oscillator=effectsAudio.createOscillator(),volume=effectsAudio.createGain()
   const start=effectsAudio.currentTime+index*(name==='wrong'?.115:.075)
   oscillator.type=name==='wrong'?'triangle':'sine'
   oscillator.frequency.value=frequency
   oscillator.connect(volume).connect(effectsAudio.destination)
   volume.gain.setValueAtTime(.001,start)
   volume.gain.exponentialRampToValueAtTime(name==='sparkle'?.028:.12,start+.012)
   volume.gain.exponentialRampToValueAtTime(.001,start+.16)
   oscillator.start(start);oscillator.stop(start+.17)
  })
 }catch{}
}
document.addEventListener('click',event=>{
 if(event.target.closest('#answers label, #more, nav a, .brand'))cue('tap')
})
function rainbows(misses){
 const layer=document.createElement('div')
 layer.className='rainShower'
 layer.setAttribute('aria-hidden','true')
 const old=document.querySelector('.rainShower')
 if(old)old.remove()
 ;(popup.open?popup:document.body).append(layer)
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const count=16+Math.min(misses,5)*9
 for(let i=0;i<count;i++){
  const drop=document.createElement('span')
  drop.textContent='🌈'
  drop.style.left=(i%8+Math.random()*.65)*12+'%'
  drop.style.top=Math.random()*88+'%'
  drop.style.fontSize=(22+Math.random()*38)+'px'
  layer.append(drop)
  drop.animate(reduced?[{opacity:.85},{opacity:0}]:[
   {transform:'translateY(-24vh) rotate(-30deg) scale(.45)',opacity:0},
   {opacity:1,offset:.18},
   {transform:'translate(5vw,32vh) rotate(28deg) scale(1.15)',opacity:0}
  ],{duration:1300+Math.random()*800,delay:Math.random()*350,fill:'both'})
 }
 setTimeout(()=>layer.remove(),2600)
}

// Noninteractive stickers do not prevent the original button, link or quiz click.
let lastStickerAt=-Infinity
document.addEventListener('click',event=>{
 if(!$('#gate').hidden||event.target.closest('#gate'))return
 if(event.detail===0)return
 const now=performance.now()
 if(now-lastStickerAt<60)return // A label may forward the same tap to its input.
 lastStickerAt=now
 const sticker=document.createElement('img')
 sticker.src='assets/click-sticker.png'
 sticker.alt='';sticker.setAttribute('aria-hidden','true')
 sticker.className='click-sticker'
 sticker.width=96;sticker.height=128
 const width=Math.min(96,window.innerWidth-16)
 const height=width*1445/1088
 sticker.style.width=width+'px'
 sticker.style.left=Math.max(8,Math.min(event.clientX-width/2,window.innerWidth-width-8))+'px'
 sticker.style.top=Math.max(8,Math.min(event.clientY-height/2,window.innerHeight-height-8))+'px'
 const parent=popup.open?popup:document.body
 // Bound the number of simultaneous stickers during rapid clicks.
 const active=document.querySelectorAll('.click-sticker')
 if(active.length>=10)active[0].remove()
 parent.append(sticker)
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 if(sticker.animate&&!reduced){
  sticker.animate([
   {transform:'scale(.3) rotate(-12deg)',opacity:0},
   {transform:'scale(1.15) rotate(6deg)',opacity:1,offset:.17},
   {transform:'scale(1) rotate(0)',opacity:1,offset:.3},
   {transform:'scale(1) rotate(0)',opacity:1,offset:.75},
   {transform:'translateY(-20px) scale(.9)',opacity:0}
  ],{duration:1050,easing:'ease-out',fill:'both'})
 }
 setTimeout(()=>sticker.remove(),reduced?700:1100)
})

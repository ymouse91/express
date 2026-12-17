const $=s=>document.querySelector(s),board=$('#board'),dialog=$('dialog')
const colors={r:'#eb3836',g:'#71be29',b:'#3857d4',y:'#ffbe10',c:'#00bcd1',o:'#ff7824',p:'#ad43b5'}
const names={r:'punainen',g:'vihreä',b:'sininen',y:'keltainen',c:'turkoosi',o:'oranssi',p:'violetti'}
const arrow={u:'↑',r:'→',d:'↓',l:'←'}, angles={u:0,r:90,d:180,l:270}
const ranks=['Starter','Junior','Expert','Master','Wizard']
const rank=i=>ranks[Math.floor(i/16)]
const storage='express-v1'
let data=JSON.parse(localStorage.getItem(storage)||'{"i":0,"best":{},"games":{}}')
let i=data.i,a,historyMoves,locked=false,timer,worker,drag
const solution=()=>levels[i][1]
function save(){
 data.i=i
 if(!locked)data.games[i]=historyMoves
 localStorage.setItem(storage,JSON.stringify(data))
}
function place(el,p){
 const y=Math.floor((p+1)/10),x=p-y*10
 el.style.left=(x+.5)*100/6+'%'
 el.style.top=(y+.5)*20+'%'
}
function tile(type,p,id='',html=''){
 const e=document.createElement('div')
 e.className=type;e.id=id;e.innerHTML=html;place(e,p);board.append(e);return e
}
function truck(c){
 return `<svg viewBox="0 0 100 200">
 <rect x="1" y="18" width="98" height="164" rx="14" fill="#102536"/>
 <rect x="5" y="2" width="90" height="195" rx="16" fill="${colors[c]}" stroke="#142b40" stroke-width="3"/>
 <path d="M12 32 Q50 21 88 32 L82 51 Q50 44 18 51Z" fill="#19374d"/>
 <path d="M20 33L50 30L34 44H24Z" fill="#9cddee" opacity=".8"/>
 <path d="M16 14H30M70 14H84" stroke="#fff9cd" stroke-width="9" stroke-linecap="round"/>
 <rect x="24" y="57" width="52" height="28" rx="7" fill="#fff" opacity=".27"/>
 <path d="M39 75L50 65L61 75" stroke="#142b40" fill="none" stroke-width="5"/>
 <rect x="11" y="99" width="78" height="89" rx="10" fill="#000" opacity=".19"/>
 <path d="M22 117H78M22 134H78M22 151H78M22 168H78" stroke="#fff" stroke-width="5" opacity=".32"/>
 </svg>`
}
function draw(m){
 if(!m){
  board.replaceChildren()
  for(let p=0;p<35;p++)if(p%10<5)tile('cell',p)
  exits.forEach((p,j)=>{
   const d='uddlr'[j],el=tile('gate',p)
   el.style.transform='translate('+({l:25,r:-25}[d]||0)+'%,'+({u:25,d:-25}[d]||0)+'%)'
   if(j>2)el.classList.add('side');el.textContent=arrow[d]
  })
 }
 if(m?.[1]==='x'){
  for(const id of ['truck','box']){
   const e=$('#'+id+m[0]),v=delta[m[2]]
   e.animate([{translate:'0 0'},{translate:Math.abs(v)===1?v*240+'% 0':'0 '+v*24+'%'}],{duration:260,fill:'forwards'}).onfinish=()=>e.remove()
  }
 }
 for(const t of a){
  const id='truck'+t.c
  let e=$('#'+id)||tile('truck',t.p,id,truck(t.c))
  place(e,t.p);e.style.setProperty('--angle',angles[t.d]+'deg')
  if(t.q==='-')continue
  const bid='box'+t.q
  e=$('#'+bid)||tile('box',bed(t),bid,'<div>×</div>')
  e.style.setProperty('--paint',colors[t.q]);place(e,bed(t))
  if(m?.startsWith(t.q+'t')){
   const axis='ud'.includes(m[2])?'X':'Y'
   e.firstChild.animate([{transform:'none'},{transform:'rotate'+axis+'(80deg)'},{transform:'none'}],230)
  }
 }
 const win=solved(a),n=historyMoves.length
 if(win&&!locked)data.best[i]=Math.min(data.best[i]||Infinity,n)
 $('#choose').innerHTML='<small>'+rank(i)+'</small>Tehtävä '+(i+1)+' / 80 ⌄'
 $('#stats').innerHTML=['Siirrot','Tavoite','Paras'].map((s,j)=>'<div><small>'+s+'</small>'+[n,solution().length,data.best[i]||'–'][j]+'</div>').join('')
 $('#prev').disabled=!i;$('#next').disabled=i===79
 $('#undo').disabled=locked||!n;$('#hint').disabled=locked||win
 $('#play').disabled=win
 $('#play').innerHTML=timer?'<b>Ⅱ</b>Tauko':locked?'<b>▶</b>Jatka':'<b>▶</b>Ratkaisu'
 say(locked?(win?'Ratkaisu näytetty. Pelaa itse valitsemalla Alusta.':'Ratkaisu · '+n+' / '+solution().length):win?(n===solution().length?'Täydellinen suoritus!':'Kaikki kuormat perillä!'):'Vedä autoa tai siirrä laatikko viereiselle lavalle.')
 save()
}
function say(s){$('#message').textContent=s}
function clearHint(){worker?.terminate();worker=null;board.querySelectorAll('.mark').forEach(e=>e.remove())}
function stop(){clearInterval(timer);timer=null;clearHint();drag=null}
function load(n,moves=data.games[n]||[]){
 stop();locked=false;i=n;historyMoves=[...moves];a=initial(i)
 for(const m of historyMoves)a=advance(a,m)
 draw()
}
function move(m){
 const b=advance(a,m)
 if(!b)return false
 clearHint();historyMoves.push(m);a=b
 if(solved(a))stop()
 draw(m);return true
}
$('#prev').onclick=()=>load(i-1)
$('#next').onclick=()=>load(i+1)
$('#reset').onclick=()=>load(i,[])
$('#undo').onclick=()=>load(i,historyMoves.slice(0,-1))
$('#play').onclick=()=>{
 if(timer){stop();draw();return}
 clearHint()
 if(!locked){locked=true;a=initial(i);historyMoves=[]}
 timer=setInterval(()=>move(solution()[historyMoves.length]),560)
 draw()
}
function showHint(m){
 if(!m){say('Tästä tilanteesta ei ole ratkaisua. Peru siirto.');return}
 const [c,k,d]=m,t=a.find(t=>(k==='t'?t.q:t.c)===c)
 tile('mark',k==='t'?bed(t):t.p,'',arrow[d])
 say((k==='t'?'Kallista ':k==='x'?'Aja ulos ':'Siirrä ')+names[c]+(k==='t'?' laatikko ':' auto ')+arrow[d])
}
$('#hint').onclick=()=>{
 clearHint()
 let b=initial(i)
 for(const m of solution()){
  if(key(b)===key(a))return showHint(m)
  b=advance(b,m)
 }
 say('Etsitään siirtoa…')
 worker=new Worker('hint.js')
 worker.onmessage=e=>{clearHint();showHint(e.data)}
 worker.postMessage(a)
}
board.onpointerdown=e=>{
 if(locked||solved(a)||!e.isPrimary)return
 clearHint()
 const r=board.getBoundingClientRect(),size=r.width/6
 const p=Math.floor((e.clientX-r.left)/size-.5)+10*Math.floor((e.clientY-r.top)/size-.5)
 const t=a.find(t=>t.p===p||bed(t)===p)
 if(!t)return
 board.setPointerCapture(e.pointerId)
 drag={t,x:e.clientX,y:e.clientY,size,box:p===bed(t)&&t.q!=='-'}
}
board.onpointercancel=()=>drag=null
board.onpointerup=e=>{
 if(!drag||!e.isPrimary||locked)return
 const {t,x,y,size,box}=drag;drag=null
 const dx=e.clientX-x,dy=e.clientY-y,dist=Math.max(Math.abs(dx),Math.abs(dy))/size
 if(dist<.18)return
 const d=Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u')
 if(box&&move(t.q+'t'+d))return
 for(let j=0;j<Math.max(1,Math.round(dist));j++){
  if(move(t.c+'m'+d))continue
  if(!j&&!move(t.c+'x'+d))say('Siirto ei onnistu. Tarkista suunta ja vapaa tila.')
  break
 }
}
function modal(title,content){
 if(timer){stop();draw()}
 $('strong').textContent=title;$('article').innerHTML=content
 dialog.showModal();dialog.scrollTop=0
}
$('#close').onclick=()=>dialog.close()
$('#choose').onclick=()=>{
 modal('Tehtävät · '+Object.keys(data.best).length+' / 80',ranks.map((r,j)=>'<small>'+r+'</small><div class="grid">'+Array.from({length:16},(_,k)=>{
  const n=j*16+k
  return '<button data-n="'+n+'" class="'+(n===i?'active':data.best[n]?'done':'')+'">'+(n+1)+(data.best[n]?' ✓':'')+'</button>'
 }).join('')+'</div>').join(''))
 dialog.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{dialog.close();load(+b.dataset.n)})
 $('.active').scrollIntoView({block:'center'})
}
$('#help').onclick=()=>modal('Näin pelaat',`
<p>Vie jokainen laatikko ulos samanvärisellä autolla. Tyhjät autot saavat jäädä laudalle.</p>
<small>1 · Aja ↕ ↔</small>
Vedä ohjaamosta auton suuntaisesti. Auto kulkee eteen ja taakse. Jokainen ruutu on yksi siirto.
<small>2 · Kallista kuorma</small>
<svg viewBox="0 0 410 100" width="100%"><g transform="translate(0 100) rotate(-90)">${truck('b')}</g><g transform="translate(410 0) rotate(90)">${truck('r')}</g><rect x="104" y="12" width="80" height="76" rx="8" fill="#eb3836"/><path d="M142 52H267 M251 36L267 52L251 68" stroke="white" stroke-width="8" fill="none"/></svg>
<p>Vedä laatikko suoraan viereiselle tyhjälle lavalle. Myös erivärinen auto voi kuljettaa laatikkoa.</p>
<small>3 · Toimita ↓</small>
Aja nuolen kohdalta ulos, kun laatikko ja auto ovat samanväriset. Poistunutta autoa ei voi käyttää enää. Voit perua siirron.
<p>Vihje näyttää seuraavan siirron. Ratkaisu alkaa alusta eikä kerrytä tuloksia. Alusta palauttaa tehtävän lähtötilanteeseen.</p>`)
load(i)
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')

// Older touch browsers can still zoom on a second tap outside controls.
let lastTap=null
document.addEventListener('touchend',event=>{
 const point=event.changedTouches[0]
 const previous=lastTap
 lastTap=null
 if(!point||event.touches.length||event.target.closest('button'))return
 const {clientX:x,clientY:y}=point
 const time=event.timeStamp
 if(previous&&time-previous.time<350&&Math.hypot(x-previous.x,y-previous.y)<32){
  if(event.cancelable)event.preventDefault()
 }else lastTap={x,y,time}
},{passive:false,capture:true})

let viewportFrame,settleTimer
function fitViewport(){
 cancelAnimationFrame(viewportFrame)
 viewportFrame=requestAnimationFrame(()=>{
  const view=window.visualViewport
  if(document.hidden||view&&Math.abs(view.scale-1)>.01)return
  const height=Math.floor(view?.height||window.innerHeight)
  if(height>0)document.documentElement.style.setProperty('--visible-height',height+'px')
 })
}
function restoreViewport(){
 drag=null
 lastTap=null
 clearTimeout(settleTimer)
 if(document.hidden)return
 fitViewport()
 // iOS can finish updating the viewport after the resume event.
 settleTimer=setTimeout(fitViewport,400)
}
window.visualViewport?.addEventListener('resize',fitViewport)
window.addEventListener('resize',fitViewport)
for(const name of ['pageshow','focus','orientationchange'])window.addEventListener(name,restoreViewport)
document.addEventListener('visibilitychange',restoreViewport)
restoreViewport()

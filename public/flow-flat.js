(()=>{
const canvas=document.querySelector('#particles'),ctx=canvas.getContext('2d'),control=document.querySelector('#play')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let playing=!reduce.matches,visible=true,last=0,frame,clock=0
canvas.width=1600
canvas.height=1066
ctx.scale(2,2)
const paths=[
'M-10 231 C195 234 165 166 294 152 S437 88 507 96 S606 55 667 89 S729 66 810 42',
'M-10 266 C175 263 175 190 259 173 S338 116 466 109 S575 78 620 96 S694 45 810 89',
'M-10 289 C182 277 129 224 254 204 S323 130 436 116 S577 125 626 135 S675 77 722 106 S761 122 810 92',
'M-10 310 C155 306 116 246 216 222 S294 219 349 171 S474 130 539 138 S624 174 668 137 S725 178 758 132 Q779 102 810 108',
'M-10 351 C144 331 87 287 164 247 S266 222 306 204 S344 146 436 140 S539 149 601 159 S633 199 681 163 S733 191 767 150 Q783 128 810 128',
'M-10 388 Q46 381 90 367 C103 363 107 382 119 383 Q243 418 387 408 C451 407 455 359 535 339 S633 331 694 277 Q765 221 810 216',
'M-10 423 C202 358 191 441 382 411 S461 342 609 323 S679 259 810 241',
'M-10 481 Q83 435 284 422 T500 383 C621 309 673 331 810 269'
].map(d=>{
const path=document.createElementNS('http://www.w3.org/2000/svg','path')
path.setAttribute('d',d)
const n=path.getTotalLength()
return Array.from({length:Math.floor(n)},(_,i)=>path.getPointAtLength(i))
})
const streaks=Array.from({length:530},(_,i)=>{
 const track=paths[i%paths.length]
 return {track,origin:Math.random()*track.length,dy:(Math.random()-.5)*(i%8===5?7:29),speed:78+Math.random()*92,len:Math.random()**3*26+1,alpha:Math.random()*.68+.2}
})
function render(){
ctx.clearRect(0,0,800,534)
ctx.globalCompositeOperation='lighter'
for(const s of streaks){
const t=s.track,i=Math.floor((clock*s.speed+s.origin)%t.length),p=t[i],q=t[Math.max(0,i-Math.round(s.len))]
const fade=Math.min(1,i/55,(t.length-i)/50)
ctx.globalAlpha=s.alpha*fade
ctx.beginPath()
ctx.strokeStyle=p.x>650?'#888dfa':'#78d2ff'
ctx.lineWidth=.68
ctx.moveTo(q.x,q.y+s.dy)
ctx.lineTo(p.x,p.y+s.dy)
ctx.stroke()
ctx.fillStyle='#ccf6ff'
ctx.fillRect(p.x,p.y+s.dy,1.3,1.05)
}
}
function tick(t){
 if(t-last>24){clock+=Math.min(.06,(t-last)/1000);last=t;render()}
 frame=requestAnimationFrame(tick)
}
function update(){
 cancelAnimationFrame(frame)
 control.title=(playing?'Pause':'Play')+' animation'
 control.setAttribute('aria-label',control.title)
 control.innerHTML=playing?'<svg viewBox="0 0 24 24"><path d="M8 5v14m8-14v14" stroke-width="3"/></svg>':'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 4l13 8L6 20z"/></svg>'
 if(playing&&visible&&!document.hidden) frame=requestAnimationFrame(tick)
}
control.onclick=()=>{playing=!playing;update()}
reduce.onchange=()=>{playing=!reduce.matches;update()}
document.addEventListener('visibilitychange',update)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas)
render();update()
})()

import {arcade} from './scores.js'
import {orbit,challenge,beacon,accuracy} from './rules.js'
const $=id=>document.getElementById(id),canvas=$('art'),g=canvas.getContext('2d'),start=$('start'),label=$('status'),note=$('note')
g.scale(2,2)
const tau=2*Math.PI,point=e=>{let r=canvas.getBoundingClientRect();return [Math.max(0,Math.min(600,Math.round((e.clientX-r.left)*600/r.width))),Math.max(0,Math.min(480,Math.round((e.clientY-r.top)*480/r.height)))]}
function disk(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
function line(x,y,X,Y,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function text(s,x,y,size=16,col='white'){g.font='600 '+size+'px system-ui';g.fillStyle=col;g.textAlign='center';g.fillText(s,x,y)}
function shade(x,y,r,col){const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,'transparent');disk(x,y,r,a)}
let running=false,moves=[]
async function launch(){
 if(running||start.disabled)return
 start.disabled=true;start.textContent='Starting…'
 const seed=await board.begin()
 moves=[];reset(seed);start.textContent='Playing';running=true
}
function end(score){
 running=false;start.disabled=false;start.textContent='Play again'
 board.end(score,moves)
 try{let best=Math.max(+(localStorage.getItem(slug)||0),score);localStorage.setItem(slug,best);note.textContent+=' · Best '+best}catch{}
}
start.onclick=launch
function animate(step,draw){
 let then=performance.now(),acc=0
 function frame(t){
  if(running){acc+=Math.min(100,t-then);while(acc>=1000/30&&running){step();acc-=1000/30}draw()}else acc=0
  then=t;requestAnimationFrame(frame)
 }
 draw();requestAnimationFrame(frame)
}
const slug='the-last-lighthouse',board=arcade(slug)
let s=beacon(1),angle=-1570,keys=0
const help='Aim with your finger, mouse or arrow keys. Hold the beam on a ship until it escapes the outer ring. Three wrecks end your shift.'
start.textContent='Light the lamp';note.textContent=help
function reset(seed){s=beacon(seed);angle=-1570;note.textContent=help}
function aim(e){const [x,y]=point(e);angle=Math.round(Math.atan2(y-240,x-300)*1000)}
canvas.onpointerdown=canvas.onpointermove=aim
onkeydown=e=>{if(running&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();keys=e.key==='ArrowLeft'?-1:1}};onkeyup=onblur=()=>keys=0
function step(){
 if(keys){angle+=keys*120;if(angle>3141)angle-=6283;if(angle< -3141)angle+=6283}
 if(!moves.length||moves.at(-1)[1]!==angle)moves.push([s.t,angle])
 s.step(angle)
 if(s.done){note.textContent=(s.lost>=3?'The reef claimed three ships.':'Dawn breaks.')+' You saved '+s.saved+'.';end(s.saved)}
}
function draw(){
 label.textContent=s.saved+' saved · '+s.lost+'/3 lost · '+Math.ceil(90-s.t/30)+'s'
 const sea=g.createRadialGradient(300,240,35,300,240,360);sea.addColorStop(0,'#25707d');sea.addColorStop(1,'#06162c');g.fillStyle=sea;g.fillRect(0,0,600,480)
 for(let i=0;i<420;i++){let x=i*78.32%600,y=(i*i*3.53+s.t*.12)%480;line(x,y,x+8+(i%15),y+1,'#9aded521',1.3)}
 for(let r of [100,150,200,245]){g.strokeStyle=r===245?'#b5fff880':'#a9ebdd27';g.beginPath();g.arc(300,240,r,0,tau);g.stroke()}
 for(let i=0;i<48;i++){let a=i*tau/48,r=72+12*Math.sin(7*i);let x=300+r*Math.cos(a),y=240+r*Math.sin(a);disk(x,y,14,'#a2d6c77a');disk(x,y+2,12,'#122236');disk(x-4,y-2,7,'#425162')}
 g.save();g.translate(300,240);g.rotate(s.a);let light=g.createRadialGradient(0,0,0,0,0,300);light.addColorStop(0,'#fffdd4');light.addColorStop(1,'#ffcd551a');g.fillStyle=light;g.beginPath();g.moveTo(0,0);g.arc(0,0,320,-.237,.237);g.fill();g.restore()
 disk(300,240,44,'#122233');disk(300,240,31,'#e3d8b8');disk(300,240,25,'#b04336');disk(300,240,16,'#ffe679');shade(300,240,58,'#ffca56')
 for(const b of s.ships){
  g.save();g.translate(300+Math.cos(b.a)*b.r,240+Math.sin(b.a)*b.r);g.rotate(b.a)
  const color=b.lit?'#9effdf':b.r<148?'#ff795d':'#fff5cb'
  shade(0,0,29,color);g.fillStyle=color;g.beginPath();g.moveTo(14,0);g.lineTo(4,7);g.lineTo(-12,7);g.lineTo(-12,-7);g.lineTo(4,-7);g.fill();g.fillStyle='#162434';g.fillRect(-6,-4,7,8);g.restore()
 }
 if(!running)text(s.done?s.saved+' ships saved':'Keep the fleet afloat',300,450,20,'#ffedc6')
}
if(!running)s.ships=[-.95,1.3,2.85].map(a=>({a,r:189}))
animate(step,draw)

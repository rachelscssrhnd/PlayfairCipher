/* Rumah di Jalan Misteri: efek suasana
   senter, tulisan di dinding, kedip lampu, suara, mesin tik, dan animasi sandi.
   Semua efek gerak mati otomatis bila pengguna memilih "kurangi gerakan". */
(function(){
const doc=document,root=doc.documentElement;
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const reduce=()=>RM.matches;
const AZ='ABCDEFGHIKLMNOPQRSTUVWXYZ';
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- suara (disintesis, tanpa file audio) ---------- */
const S={ctx:null,on:false,master:null,noise:null,drone:null,
 ensure(){if(this.ctx)return this.ctx;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
  const c=new AC();this.ctx=c;this.master=c.createGain();this.master.gain.value=.55;this.master.connect(c.destination);
  const len=c.sampleRate*2,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;this.noise=b;return c},
 ready(){return this.on&&this.ctx&&this.ctx.state==='running'},
 env(g,t,a,peak,rel){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+rel)},
 burst({f=2000,q=1,type='bandpass',peak=.3,a=.002,rel=.05,rate=1,delay=0}={}){if(!this.ready())return;const c=this.ctx,t=c.currentTime+delay,s=c.createBufferSource();
  s.buffer=this.noise;s.playbackRate.value=rate;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=c.createGain();this.env(g,t,a,peak,rel);
  s.connect(fl).connect(g).connect(this.master);s.start(t,Math.random()*1.5);s.stop(t+a+rel+.05)},
 tone({f=220,to=0,type='sine',peak=.2,a=.005,rel=.4,delay=0}={}){if(!this.ready())return;const c=this.ctx,t=c.currentTime+delay,o=c.createOscillator();
  o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+a+rel);const g=c.createGain();this.env(g,t,a,peak,rel);
  o.connect(g).connect(this.master);o.start(t);o.stop(t+a+rel+.05)},
 key(){this.burst({f:2400+Math.random()*1200,q:2.5,peak:.18,rel:.03});this.burst({f:160,type:'lowpass',peak:.22,rel:.05})},
 tick(){this.tone({f:1700,type:'square',peak:.018,a:.001,rel:.018})},
 unlock(){this.burst({f:260,type:'lowpass',peak:.6,rel:.2});this.tone({f:880,to:840,type:'triangle',peak:.1,rel:.9,delay:.05});this.tone({f:1318,type:'sine',peak:.045,rel:1.3,delay:.07})},
 wrong(){[98,103.8,146.8].forEach(f=>this.tone({f,type:'sawtooth',peak:.055,a:.02,rel:.75}));this.burst({f:110,type:'lowpass',peak:.45,rel:.35})},
 whoosh(){if(!this.ready())return;const c=this.ctx,t=c.currentTime,s=c.createBufferSource();s.buffer=this.noise;const f=c.createBiquadFilter();f.type='bandpass';f.Q.value=1.2;
  f.frequency.setValueAtTime(180,t);f.frequency.exponentialRampToValueAtTime(1400,t+.5);f.frequency.exponentialRampToValueAtTime(120,t+1.4);
  const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35,t+.4);g.gain.exponentialRampToValueAtTime(.0001,t+1.5);
  s.connect(f).connect(g).connect(this.master);s.start(t);s.stop(t+1.6);this.tone({f:55,to:41,type:'sine',peak:.25,a:.3,rel:1.2})},
 startDrone(){const c=this.ctx;if(!c||this.drone)return;const g=c.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.15,c.currentTime+3);
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=320;
  const osc=[55,55.6,82.6].map((f,i)=>{const o=c.createOscillator();o.type=i===2?'triangle':'sawtooth';o.frequency.value=f;o.connect(lp);o.start();return o});
  const wind=c.createBufferSource();wind.buffer=this.noise;wind.loop=true;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=480;bp.Q.value=.8;
  const wg=c.createGain();wg.gain.value=.3;wind.connect(bp).connect(wg).connect(g);wind.start();
  const lfo=c.createOscillator();lfo.frequency.value=.06;const lg=c.createGain();lg.gain.value=280;lfo.connect(lg).connect(bp.frequency);lfo.start();
  lp.connect(g);g.connect(this.master);this.drone={g,nodes:[...osc,wind,lfo]}},
 stopDrone(){const d=this.drone,c=this.ctx;if(!d)return;this.drone=null;d.g.gain.cancelScheduledValues(c.currentTime);d.g.gain.setTargetAtTime(0,c.currentTime,.25);
  setTimeout(()=>d.nodes.forEach(n=>{try{n.stop()}catch(e){}}),1400)},
 wake(){if(!this.on)return;if(!this.ensure())return;this.ctx.resume().then(()=>this.startDrone())},
 set(v){this.on=v;try{localStorage.setItem('pf-sound',v?'1':'0')}catch(e){}if(v)this.wake();else this.stopDrone();paintSound()}
};
let sndBtn=null;
function paintSound(){if(!sndBtn)return;sndBtn.setAttribute('aria-pressed',String(S.on));sndBtn.lastChild.textContent=S.on?'Matikan suara':'Nyalakan suara'}
function soundButton(){const nav=doc.querySelector('nav');if(!nav)return;sndBtn=doc.createElement('button');sndBtn.type='button';sndBtn.className='snd';
 sndBtn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="w" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg><span></span>';
 sndBtn.onclick=()=>S.set(!S.on);nav.appendChild(sndBtn);
 try{S.on=localStorage.getItem('pf-sound')==='1'}catch(e){}paintSound();
 const first=()=>{S.wake();removeEventListener('pointerdown',first);removeEventListener('keydown',first)};
 addEventListener('pointerdown',first);addEventListener('keydown',first)}

/* ---------- lapisan suasana: dinding, cahaya senter, gelap, grain ---------- */
const SCRAWL=[['TOLONG',5,15,-9,2.6],['13 hari',83,11,7,1.7],['dia masih di sini',64,44,-4,1.3],['|||| |||| |||| ||',3,55,-3,1.6],
 ['jangan percaya jam itu',8,83,4,1.15],['GD SN PZ',84,72,-11,1.4],['aku tidak hilang',50,23,3,1.15],['pulang',88,91,9,1.9],
 ['M I S T E',33,6,-2,1.05],['siapa yang mengetik?',36,96,-2,1]];
function layers(){
 const mk=c=>{const d=doc.createElement('div');d.className=c;d.setAttribute('aria-hidden','true');return d};
 const wall=mk('wall');
 wall.innerHTML='<svg class="scratch" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M77 30l8 15M80 29l8 15M83 28l7 14M86 27l6 13"/><path d="M15 61l-3 11M18 62l-3 11M21 63l-3 11"/></svg>';
 SCRAWL.forEach(([t,x,y,r,s])=>{const i=doc.createElement('i');i.textContent=t;i.style.cssText='left:'+x+'%;top:'+y+'%;transform:rotate('+r+'deg);font-size:'+s+'rem';wall.appendChild(i)});
 doc.body.prepend(wall,mk('beam'),mk('gloom'));doc.body.append(mk('grain'));
}
let lx=innerWidth*.5,ly=innerHeight*.3,raf=0;
function aim(x,y){lx=x;ly=y;if(raf)return;raf=requestAnimationFrame(()=>{raf=0;root.style.setProperty('--mx',lx+'px');root.style.setProperty('--my',ly+'px')})}
addEventListener('pointermove',e=>aim(e.clientX,e.clientY),{passive:true});
addEventListener('pointerdown',e=>aim(e.clientX,e.clientY),{passive:true});
function flickerLoop(){setTimeout(()=>{if(!reduce()&&!doc.hidden){root.classList.add('flick');setTimeout(()=>root.classList.remove('flick'),720)}flickerLoop()},11000+Math.random()*16000)}

/* ---------- mesin tik: teks muncul huruf demi huruf (klik untuk lewati) ---------- */
const typing=new WeakMap();
function type(el,text,{speed=22,sound=true,onStep=null}={}){
 const prev=typing.get(el);if(prev)prev();
 el.textContent='';
 const sr=doc.createElement('span');sr.className='sr-only';sr.textContent=text;
 const vis=doc.createElement('span');vis.className='tw';vis.setAttribute('aria-hidden','true');el.append(sr,vis);
 if(reduce()||!text){vis.textContent=text;vis.classList.add('done');return Promise.resolve()}
 return new Promise(res=>{let i=0,timer=0,done=false;
  const finish=()=>{if(done)return;done=true;clearTimeout(timer);vis.textContent=text;vis.classList.add('done');typing.delete(el);el.removeEventListener('click',finish);onStep&&onStep();res()};
  const step=()=>{if(done)return;i++;vis.textContent=text.slice(0,i);const ch=text[i-1];if(sound&&ch!==' '&&i%2)S.key();onStep&&onStep();
   if(i>=text.length)return finish();timer=setTimeout(step,speed*(/[.,!?:;]/.test(ch)?7:1)*(.55+Math.random()*.9))};
  typing.set(el,finish);el.addEventListener('click',finish);step()})}

/* ---------- animasi sandi ---------- */
function scramble(spans,finals,{dur=850,stagger=65}={}){
 if(reduce()){spans.forEach((s,i)=>{s.textContent=finals[i];s.classList.add('got')});return Promise.resolve()}
 return Promise.all(spans.map((s,i)=>new Promise(res=>{const end=performance.now()+dur+i*stagger;s.classList.add('scr');
  const f=()=>{if(performance.now()>=end){s.textContent=finals[i];s.classList.remove('scr');s.classList.add('got');S.key();res();return}
   s.textContent=AZ[Math.random()*25|0];setTimeout(f,42)};f()})))}
function mark(board,letters,cls='on'){if(!board)return;board.querySelectorAll('span').forEach(s=>s.classList.toggle(cls,letters.includes(s.dataset.l||s.textContent)))}
function press(board,ch){const s=board&&board.querySelector('[data-l="'+ch+'"]');if(!s)return;s.classList.remove('press');void s.offsetWidth;s.classList.add('press')}
/* pasangan huruf sebagai ubin; bila ada papan, ubin bisa diketuk untuk menandai hurufnya */
function pairs(el,text,board,{label='Pasangan'}={}){
 el.replaceChildren();const spans=[];
 for(let i=0;i<text.length;i+=2){const p=text.slice(i,i+2),b=doc.createElement(board?'button':'span');b.className='pr';
  if(board){b.type='button';b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',label+' '+[...p].join(' '));
   b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';el.querySelectorAll('.pr').forEach(x=>x.setAttribute('aria-pressed','false'));
    if(on)b.setAttribute('aria-pressed','true');mark(board,on?[...b.textContent]:[]);S.key()}}
  [...p].forEach(ch=>{const s=doc.createElement('span');s.textContent=ch;b.appendChild(s);spans.push(s)});el.appendChild(b)}
 return spans}
/* tombol di papan ikut tertekan saat pemain mengetik */
function keysFrom(input,board){input.addEventListener('input',e=>{if(e.inputType&&e.inputType.startsWith('delete')){S.key();return}
 const d=e.data||input.value.slice(-1);const c=window.norm?norm(d||'').slice(-1):'';if(c){press(board,c);S.key()}})}

/* ---------- tirai gelap di antara ruangan ---------- */
let cur=null;
function curtain(k,t,onDark){
 if(reduce()){onDark&&onDark();return Promise.resolve()}
 if(!cur){cur=doc.createElement('div');cur.className='curtain';cur.setAttribute('aria-hidden','true');cur.innerHTML='<p class="curtain-k"></p><p class="curtain-t"></p>';doc.body.appendChild(cur)}
 cur.querySelector('.curtain-k').textContent=k||'';cur.querySelector('.curtain-t').textContent=t||'';
 S.whoosh();cur.classList.remove('out');void cur.offsetWidth;cur.classList.add('in');
 return wait(480).then(()=>{onDark&&onDark();return wait(1150)}).then(()=>{cur.classList.add('out');return wait(720)}).then(()=>cur.classList.remove('in','out'))}
function hurt(el){S.wrong();if(reduce())return;const b=doc.body;b.classList.remove('hurt');void b.offsetWidth;b.classList.add('hurt');
 if(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}setTimeout(()=>b.classList.remove('hurt'),650)}

function boot(){layers();soundButton();flickerLoop();aim(lx,ly);setTimeout(()=>doc.body.classList.remove('boot'),1900)}
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',boot);else boot();

window.FX={reduce,wait,sound:S,type,scramble,mark,press,pairs,keysFrom,curtain,hurt};
})();

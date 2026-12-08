// Music-box synthesiser with public-domain Christmas melodies (all written before 1929).
(function(){
const MEL={
 santa:{bpm:150,bells:1,n:'G4:1 C5:1 C5:.5 D5:.5 C5:.5 B4:.5 A4:1 A4:1 A4:1 D5:1 D5:.5 E5:.5 D5:.5 C5:.5 B4:1 G4:1 G4:1 E5:1 E5:.5 F5:.5 E5:.5 D5:.5 C5:1 A4:1 G4:.5 G4:.5 A4:1 D5:1 B4:1 C5:3 R:1'}, // We Wish You a Merry Christmas
 reindeer:{bpm:200,bells:1,n:'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 R:1'}, // Jingle Bells
 tree:{bpm:110,bells:0,n:'D5:1 G5:.75 G5:.25 G5:1.5 A5:.5 B5:.75 B5:.25 B5:1.5 B5:.5 A5:.5 B5:.5 C6:1 F#5:1 A5:1 G5:2 R:1'}, // O Christmas Tree
 snowman:{bpm:170,bells:1,n:'G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2 R:1'}, // Deck the Halls
 present:{bpm:120,bells:0,n:'C6:1 B5:.75 A5:.25 G5:1.5 F5:.5 E5:1 D5:1 C5:1.5 G5:.5 A5:1.5 A5:.5 B5:1.5 B5:.5 C6:3 R:1'}, // Joy to the World
 nutcracker:{bpm:160,bells:1,n:'G4:1 G4:1 G4:1 A4:1 G4:1 G4:1 D4:2 E4:1 D4:1 E4:1 F#4:1 G4:2 G4:2 R:1'}, // Good King Wenceslas
 gingerbread:{bpm:170,bells:1,n:'B4:1 B4:1 B4:1 B4:1 A4:1 A4:1 A4:2 G4:1 G4:1 G4:1 G4:1 B4:4 D5:1 D5:1 D5:1 D5:1 C5:1 C5:1 C5:2 B4:1 B4:1 B4:1 B4:1 A4:4 R:1'}, // Jolly Old Saint Nicholas
 candycane:{bpm:130,bells:0,n:'G5:1.5 A5:.5 G5:1 E5:3 G5:1.5 A5:.5 G5:1 E5:3 D6:2 D6:1 B5:3 C6:2 C6:1 G5:3 R:1'} // Silent Night
};
let ac=null,master=null,cur=null,timer=null,muted=false;
try{muted=localStorage.getItem('nyq-mute')==='1'}catch(e){}
function ctx(){if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C();master=ac.createGain();master.gain.value=muted?0:.55;master.connect(ac.destination)}if(ac.state==='suspended')ac.resume();return ac}
const SEM={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function freq(n){const m=/^([A-G])(#|b)?(\d)$/.exec(n);if(!m)return 0;const midi=12*(+m[3]+1)+SEM[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);return 440*Math.pow(2,(midi-69)/12)}
function tone(out,f,t,d,v=.22){const a=ac;const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+Math.max(.5,d*1.6));g.connect(out);
 [[1,'sine',1],[2,'sine',.35],[4.02,'sine',.08],[1,'triangle',.25]].forEach(([k,type,amp])=>{const o=a.createOscillator(),gg=a.createGain();o.type=type;o.frequency.value=f*k;gg.gain.value=amp;o.connect(gg);gg.connect(g);o.start(t);o.stop(t+Math.max(.6,d*1.7))})}
let noise=null;function bell(out,t,v=.06){const a=ac;if(!noise){noise=a.createBuffer(1,a.sampleRate*.2,a.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const s=a.createBufferSource();s.buffer=noise;const hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=7000;const g=a.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+.12);s.connect(hp);hp.connect(g);g.connect(out);s.start(t);s.stop(t+.15)}
function bus(){const g=ac.createGain();g.connect(master);return g}
function stop(){clearTimeout(timer);timer=null;if(cur&&ac){const g=cur;g.gain.setTargetAtTime(0,ac.currentTime,.08);setTimeout(()=>g.disconnect(),600)}cur=null}
function play(id,delay=0){if(!ctx())return;stop();const m=MEL[id];if(!m)return;const out=bus();cur=out;const beat=60/m.bpm;let t=ac.currentTime+.05+delay,beats=0;
 for(const tok of m.n.split(' ')){const [n,b]=tok.split(':');const d=+b*beat;if(n!=='R')tone(out,freq(n),t,d);if(m.bells&&Math.abs(beats-Math.round(beats))<.01)bell(out,t);t+=d;beats+=+b}
 const len=(t-ac.currentTime)*1000;timer=setTimeout(()=>{if(cur===out)play(id)},len)}
function fanfare(){if(!ctx())return;const out=bus(),t=ac.currentTime+.03;['C5','E5','G5','C6','E6'].forEach((n,i)=>tone(out,freq(n),t+i*.08,.3,.2));['C5','E5','G5','C6'].forEach(n=>tone(out,freq(n),t+.45,1.4,.13));for(let i=0;i<10;i++){bell(out,t+.4+i*.07,.05);tone(out,freq(['C7','G6','E7','C7','A6'][i%5]),t+.5+i*.09,.2,.05)}}
function wrong(){if(!ctx())return;const out=bus(),t=ac.currentTime+.02;[['E4',0],['C4',.16]].forEach(([n,dt])=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=freq(n);g.gain.setValueAtTime(.18,t+dt);g.gain.exponentialRampToValueAtTime(.001,t+dt+.3);o.connect(g);g.connect(out);o.start(t+dt);o.stop(t+dt+.32)})}
function tick(hi){if(!ctx())return;const out=bus();tone(out,freq(hi?'C7':'G6'),ac.currentTime+.01,.15,.14)}
function shutter(){if(!ctx())return;const out=bus(),t=ac.currentTime+.01;bell(out,t,.25);bell(out,t+.05,.2);['G5','C6','E6','G6'].forEach((n,i)=>tone(out,freq(n),t+.08+i*.05,.5,.12))}
function setMuted(v){muted=v;try{localStorage.setItem('nyq-mute',v?'1':'0')}catch(e){}if(master)master.gain.value=v?0:.55}
function duck(on){if(master&&!muted)master.gain.setTargetAtTime(on?.15:.55,ac.currentTime,.15)}
const vbuf={};let vsrc=null;
function loadVoice(name){if(!ctx())return Promise.reject();return vbuf[name]||(vbuf[name]=fetch('audio/'+name+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((res,rej)=>ac.decodeAudioData(b,res,rej))).catch(e=>{delete vbuf[name];throw e}))}
async function voice(name){if(muted)return;const b=await loadVoice(name);stopVoice();const s=ac.createBufferSource();s.buffer=b;const g=ac.createGain();g.gain.value=1.15;s.connect(g);g.connect(ac.destination);duck(true);s.onended=()=>{if(vsrc===s){vsrc=null;duck(false)}};vsrc=s;s.start()}
function stopVoice(){if(vsrc){try{vsrc.stop()}catch(e){}vsrc=null;duck(false)}}
window.Music={voice,loadVoice,stopVoice,duck,play,stop,fanfare,wrong,tick,shutter,setMuted,get muted(){return muted},unlock:ctx};
})();

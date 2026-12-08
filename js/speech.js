// Heroes speak English with the best natural voice the phone has (Web Speech API).
// Pre-recorded files in audio/<id>.mp3 are used first when window.HAS_AUDIO is set.
(function(){
const LINES={
 santa:{g:'m',p:.92,r:.9,t:'Ho, ho, ho! Hello, my friend! I am Santa Claus. Merry Christmas, and Happy English Decade!'},
 snowman:{g:'m',p:1.05,r:.95,t:'Hi there! I am a snowman. I am cold, but I am very happy to see you! Happy New Year, and Happy English Decade!'},
 reindeer:{g:'f',p:1.05,r:.95,t:'Hello! I am Rudolph, the reindeer. I can fly across the sky! Merry Christmas, and Happy English Decade!'},
 tree:{g:'f',p:1,r:.92,t:'Hello! I am the Christmas tree. Look at my lights and my shining star! Happy New Year, and Happy English Decade!'},
 present:{g:'f',p:1.12,r:1,t:'Surprise! I am a present, just for you! Merry Christmas, and Happy English Decade!'},
 nutcracker:{g:'m',p:.95,r:.95,t:'Attention! I am the Nutcracker, a brave toy soldier. Merry Christmas, and Happy English Decade!'},
 gingerbread:{g:'m',p:1.15,r:1.05,t:'Run, run, as fast as you can! You can\'t catch me, I\'m the Gingerbread Man! Happy English Decade!'},
 candycane:{g:'f',p:1.1,r:.97,t:'Hello! I am a candy cane. I am sweet, red and white! Merry Christmas, and Happy English Decade!'}
};
const ok='speechSynthesis' in window;let voices=[];
const GOOD=/natural|neural|premium|enhanced|online|google|siri|samantha|daniel|karen|moira|aria|jenny|guy|libby|ryan|sonia/i,BAD=/fred|albert|bad news|bells|boing|bubbles|cellos|whisper|zarvox|trinoids|jester|organ|superstar|wobble|junior|ralph|kathy|espeak/i;
const MALE=/male|daniel|guy|ryan|alex|aaron|arthur|david|mark|george|james|tom|oliver|reed|rocko|eddy|grandpa/i,FEMALE=/female|samantha|karen|moira|aria|jenny|libby|sonia|susan|zira|victoria|allison|ava|serena|tessa|fiona|kate|nicky|flo|sandy|shelley/i;
function load(){if(!ok)return;voices=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)&&!BAD.test(v.name))}
if(ok){load();speechSynthesis.onvoiceschanged=load}
function score(v,g){let s=0;if(GOOD.test(v.name))s+=5;if(/natural|neural|premium|enhanced/i.test(v.name))s+=5;if(/en[-_](US|GB)/i.test(v.lang))s+=2;if(!v.localService)s+=1;if(g==='m'&&MALE.test(v.name))s+=4;if(g==='f'&&FEMALE.test(v.name))s+=4;if(g==='m'&&FEMALE.test(v.name))s-=3;if(g==='f'&&MALE.test(v.name))s-=3;return s}
function pick(g){if(!voices.length)load();return voices.slice().sort((a,b)=>score(b,g)-score(a,g))[0]||null}
let audio=null;
function say(text,l){if(!ok||(window.Music&&Music.muted))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text),v=pick(l.g);u.lang=v?v.lang:'en-US';if(v)u.voice=v;u.pitch=l.p;u.rate=l.r;
 u.onstart=()=>window.Music&&Music.duck(true);u.onend=u.onerror=()=>window.Music&&Music.duck(false);speechSynthesis.speak(u)}
function playFile(id,fallback){if(window.Music&&Music.muted)return;stop();if(!window.Music){fallback();return}Music.voice(id).catch(fallback)}
function stop(){if(ok)speechSynthesis.cancel();window.Music&&Music.stopVoice&&Music.stopVoice()}
window.Speech={hero(id){const l=LINES[id];if(!l)return;if(window.HAS_AUDIO)playFile(id,()=>say(l.t,l));else say(l.t,l)},cheese(id){const l=LINES[id]||{g:'m',p:1,r:1};if(window.HAS_AUDIO)playFile(id+'-cheese',()=>say('Say cheese!',l));else say('Say cheese!',l)},stop,ok,preload(id){if(window.HAS_AUDIO&&window.Music){Music.loadVoice(id).catch(()=>{});Music.loadVoice(id+'-cheese').catch(()=>{})}}};
})();

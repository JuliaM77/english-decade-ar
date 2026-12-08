// Heroes speak English with the phone's built-in voice (Web Speech API).
(function(){
const LINES={
 santa:{p:.6,r:.88,t:'Ho, ho, ho! Hello, my friend! I am Santa Claus. Merry Christmas and Happy English Decade!'},
 snowman:{p:1.1,r:.95,t:'Hi! I am a snowman. I am cold, but I am very happy! Happy New Year and Happy English Decade!'},
 reindeer:{p:1.2,r:1,t:'Hello! I am Rudolph the reindeer. I can fly in the sky! Merry Christmas and Happy English Decade!'},
 tree:{p:1,r:.92,t:'Hello! I am the Christmas tree. Look at my lights and my star! Happy New Year and Happy English Decade!'},
 present:{p:1.5,r:1.05,t:'Surprise! I am a present for you! Merry Christmas! Happy English Decade!'},
 nutcracker:{p:.9,r:.95,t:'Attention! I am the Nutcracker, a brave toy soldier! Merry Christmas and Happy English Decade!'},
 gingerbread:{p:1.8,r:1.12,t:'Run, run, as fast as you can! I am the Gingerbread Man! Happy English Decade!'},
 candycane:{p:1.4,r:1,t:'Hello! I am a candy cane. I am sweet, red and white! Merry Christmas and Happy English Decade!'}
};
const ok='speechSynthesis' in window;let voice=null;
function pick(){if(!ok)return;const v=speechSynthesis.getVoices();voice=v.find(x=>/^en[-_](US|GB)/i.test(x.lang)&&/female|samantha|google/i.test(x.name))||v.find(x=>/^en[-_](US|GB)/i.test(x.lang))||v.find(x=>/^en/i.test(x.lang))||null}
if(ok){pick();speechSynthesis.onvoiceschanged=pick}
function say(text,p=1,r=1){if(!ok||(window.Music&&Music.muted))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=voice?voice.lang:'en-US';if(voice)u.voice=voice;u.pitch=p;u.rate=r;
 u.onstart=()=>window.Music&&Music.duck(true);u.onend=u.onerror=()=>window.Music&&Music.duck(false);speechSynthesis.speak(u)}
window.Speech={hero(id){const l=LINES[id];if(l)say(l.t,l.p,l.r)},cheese(id){const l=LINES[id]||{p:1,r:1};say('Say cheese!',l.p,l.r)},stop(){ok&&speechSynthesis.cancel()},ok};
})();

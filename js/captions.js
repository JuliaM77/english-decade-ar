// Draws the English Decade photo captions onto a 2D canvas context.
(function(){
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function fit(c,t,max,size,wt){let s=size;c.font=`${wt} ${s}px Fredoka,sans-serif`;while(c.measureText(t).width>max&&s>10){s-=2;c.font=`${wt} ${s}px Fredoka,sans-serif`}return s}
function star(c,x,y,r,col){c.save();c.translate(x,y);c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const rr=i%2?r*.45:r,a=i*Math.PI/5-Math.PI/2;i?c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):c.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}c.closePath();c.fill();c.restore()}
// o: {word, words:[...], total, school}
window.drawCaptions=function(c,W,H,o){
 const u=Math.min(W,H)/1000,pad=34*u;c.save();c.textBaseline='middle';c.textAlign='left';
 c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=10*u;
 // top pill
 const tag='ENGLISH DECADE 2026';c.font=`700 ${44*u}px Fredoka,sans-serif`;const tw=c.measureText(tag).width;
 rr(c,pad,pad,tw+60*u,84*u,42*u);c.fillStyle='#ffcf33';c.fill();c.shadowBlur=0;c.fillStyle='#13204a';c.fillText(tag,pad+30*u,pad+43*u);
 if(o.school&&o.school.trim()){c.font=`600 ${32*u}px Fredoka,sans-serif`;const sw=c.measureText(o.school).width;rr(c,pad,pad+96*u,sw+44*u,56*u,28*u);c.fillStyle='rgba(12,26,61,.82)';c.fill();c.fillStyle='#fff';c.fillText(o.school,pad+22*u,pad+125*u)}
 // sticker
 c.save();c.translate(W-150*u,200*u);c.rotate(.2);c.shadowColor='rgba(0,0,0,.3)';c.shadowBlur=14*u;c.fillStyle='#e63946';c.beginPath();c.arc(0,0,118*u,0,7);c.fill();c.shadowBlur=0;
 c.lineWidth=9*u;c.strokeStyle='#fff';c.stroke();c.textAlign='center';c.fillStyle='#fff';c.font=`700 ${40*u}px Fredoka,sans-serif`;c.fillText('HAPPY',0,-30*u);
 fit(c,'NEW YEAR!',196*u,40*u,700);c.fillText('NEW YEAR!',0,14*u);c.fillStyle='#ffcf33';fit(c,'2027',100*u,40*u,700);c.fillText('2027',0,56*u);c.restore();
 star(c,W-262*u,108*u,22*u,'#ffcf33');star(c,W-46*u,322*u,16*u,'#ffffff');
 // bottom band
 const bh=400*u,g=c.createLinearGradient(0,H-bh,0,H);g.addColorStop(0,'rgba(11,20,70,0)');g.addColorStop(.3,'rgba(11,20,70,.78)');g.addColorStop(1,'rgba(11,20,70,.95)');c.fillStyle=g;c.fillRect(0,H-bh,W,bh);
 c.textAlign='left';const maxw=W-2*pad;
 c.fillStyle='#ffcf33';fit(c,'I GUESSED THE WORD',maxw,34*u,600);c.fillText('I GUESSED THE WORD',pad,H-288*u);
 c.fillStyle='#ffffff';c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=12*u;fit(c,o.word.toUpperCase()+'!',maxw,104*u,700);c.fillText(o.word.toUpperCase()+'!',pad,H-210*u);c.shadowBlur=0;
 c.fillStyle='#ffcf33';const l2='Merry Christmas & Happy English Decade!';fit(c,l2,maxw,40*u,600);c.fillText(l2,pad,H-130*u);
 c.fillStyle='rgba(255,255,255,.88)';const l3=`My English words (${o.words.length}/${o.total}): ${o.words.join(' · ')}`;fit(c,l3,maxw,30*u,500);c.fillText(l3,pad,H-70*u);
 c.restore()};
})();

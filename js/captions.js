// Festive greeting-card frame for photos: fir branches, berries, baubles, gold frame,
// ribbon with "ENGLISH DECADE 2026" and a greeting from the hero.
(function(){
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function fit(c,t,max,size,font){let s=size;c.font=font.replace('%',s);while(c.measureText(t).width>max&&s>10){s-=2;c.font=font.replace('%',s)}return s}
function wrap(c,t,max){const w=t.split(' '),out=[];let line='';for(const x of w){const tl=line?line+' '+x:x;if(c.measureText(tl).width>max&&line){out.push(line);line=x}else line=tl}if(line)out.push(line);return out}
// deterministic pseudo-random so the frame looks the same on every photo
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
function branch(c,x,y,len,ang,u){const greens=['#0e5a2c','#13703a','#1b8a47','#0b4a24'];c.save();c.translate(x,y);c.rotate(ang);
 c.strokeStyle='#5b3a1e';c.lineWidth=5*u;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.5,len*.04,len,0);c.stroke();
 const n=Math.round(len/(7*u));for(let i=2;i<n;i++){const t=i/n,px=t*len,py=Math.sin(t*Math.PI)*len*.02,nl=(1-t*.5)*46*u;
  for(const side of[-1,1]){c.strokeStyle=greens[(i+(side>0?1:0))%4];c.lineWidth=(3.2-t)*u;c.beginPath();c.moveTo(px,py);c.lineTo(px+nl*.55,py+side*nl);c.stroke()}}
 c.restore()}
function berries(c,x,y,u,n=3){for(let i=0;i<n;i++){const bx=x+(i-1)*14*u,by=y+(i%2)*10*u;const g=c.createRadialGradient(bx-4*u,by-4*u,1,bx,by,11*u);g.addColorStop(0,'#ff6b6b');g.addColorStop(1,'#a30d1a');c.fillStyle=g;c.beginPath();c.arc(bx,by,11*u,0,7);c.fill()}}
function bauble(c,x,y,r,col,u){c.strokeStyle='#d4af37';c.lineWidth=2*u;c.beginPath();c.moveTo(x,y-r-40*u);c.lineTo(x,y-r);c.stroke();
 const g=c.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.25,col);g.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle=g;c.globalAlpha=.85;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.globalAlpha=1;
 c.fillStyle='#e8c35a';rr(c,x-r*.28,y-r-r*.25,r*.56,r*.3,3*u);c.fill()}
function corner(c,x,y,sx,sy,u,big){c.save();c.translate(x,y);c.scale(sx,sy);seed=big?11:23;
 const L=big?330:190;[[.05,1],[.3,.85],[.6,.95],[.95,.8],[1.25,.9],[1.52,.75]].forEach(([a,k])=>branch(c,0,0,L*k*u,a,u));
 [[.35,.75],[.95,.55]].forEach(([a,k])=>branch(c,0,0,L*k*u,a+.12,u));
 berries(c,70*u,62*u,u);berries(c,36*u,120*u,u,2);berries(c,120*u,40*u,u,2);c.restore()}
function snowflake(c,x,y,r,u){c.save();c.translate(x,y);c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2.2*u;for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,r);c.moveTo(0,r*.55);c.lineTo(r*.22,r*.75);c.moveTo(0,r*.55);c.lineTo(-r*.22,r*.75);c.stroke()}c.restore()}
function ribbon(c,cx,y,text,u){c.font=`700 ${38*u}px Fredoka,sans-serif`;const tw=c.measureText(text).width,w=tw+90*u,h=66*u,x=cx-w/2;
 c.fillStyle='#8e0f1c';for(const s of[-1,1]){const ex=s<0?x-34*u:x+w+34*u,ix=s<0?x+6*u:x+w-6*u;c.beginPath();c.moveTo(ix,y+12*u);c.lineTo(ex,y+12*u);c.lineTo(ex+s*-16*u,y+h/2+12*u);c.lineTo(ex,y+h+12*u);c.lineTo(ix,y+h+12*u);c.closePath();c.fill()}
 const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#e23a48');g.addColorStop(1,'#b3162a');c.fillStyle=g;c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=10*u;rr(c,x,y,w,h,8*u);c.fill();c.shadowBlur=0;
 c.strokeStyle='#f3d27a';c.lineWidth=3*u;rr(c,x+7*u,y+7*u,w-14*u,h-14*u,5*u);c.stroke();c.fillStyle='#ffe9a8';c.textAlign='center';c.textBaseline='middle';c.fillText(text,cx,y+h/2+2*u)}
// o: {from, school}
window.drawCaptions=function(c,W,H,o){
 const u=Math.min(W,H)/1000;c.save();c.textBaseline='middle';
 // soft vignette
 const v=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.45,W/2,H/2,Math.max(W,H)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(10,20,40,.35)');c.fillStyle=v;c.fillRect(0,0,W,H);
 // gold double frame
 const p=24*u,g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#f7e08a');g.addColorStop(.5,'#c9962c');g.addColorStop(1,'#f7e08a');
 c.strokeStyle=g;c.lineWidth=11*u;rr(c,p,p,W-2*p,H-2*p,26*u);c.stroke();c.lineWidth=3*u;rr(c,p+20*u,p+20*u,W-2*p-40*u,H-2*p-40*u,18*u);c.stroke();
 // top corners with fir branches and baubles
 corner(c,0,0,1,1,u,true);corner(c,W,0,-1,1,u,true);
 bauble(c,150*u,215*u,30*u,'#d81f2e',u);bauble(c,215*u,160*u,22*u,'#e0b23a',u);bauble(c,W-150*u,215*u,30*u,'#1f8a4c',u);bauble(c,W-215*u,160*u,22*u,'#d81f2e',u);
 ribbon(c,W/2,46*u,'ENGLISH DECADE 2026',u);
 // snowflakes
 seed=5;for(let i=0;i<9;i++){const x=(.12+rnd()*.76)*W,y=(.17+rnd()*.42)*H;snowflake(c,x,y,(10+rnd()*12)*u,u)}
 // greeting panel
 const ph=Math.min(380*u,H*.34),px=46*u,py=H-ph-46*u,pw=W-2*px;
 const pg=c.createLinearGradient(0,py,0,py+ph);pg.addColorStop(0,'rgba(15,74,40,.88)');pg.addColorStop(1,'rgba(120,14,28,.92)');
 c.shadowColor='rgba(0,0,0,.4)';c.shadowBlur=18*u;c.fillStyle=pg;rr(c,px,py,pw,ph,28*u);c.fill();c.shadowBlur=0;c.strokeStyle=g;c.lineWidth=4*u;rr(c,px+10*u,py+10*u,pw-20*u,ph-20*u,20*u);c.stroke();
 c.textAlign='center';c.fillStyle='#ffd86b';c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=8*u;
 fit(c,'Merry Christmas!',pw-60*u,104*u,'400 %px "Great Vibes",cursive');c.fillText('Merry Christmas!',W/2,py+ph*.25);c.shadowBlur=0;
 const msg=`${o.from} wishes you a Happy New Year 2027 and a wonderful English Decade!`;c.fillStyle='#ffffff';
 let fs=40*u;c.font=`500 ${fs}px Fredoka,sans-serif`;let lines=wrap(c,msg,pw-80*u);while(lines.length>2&&fs>18*u){fs-=2*u;c.font=`500 ${fs}px Fredoka,sans-serif`;lines=wrap(c,msg,pw-80*u)}
 lines.forEach((l,i)=>c.fillText(l,W/2,py+ph*.52+i*fs*1.25));
 if(o.school&&o.school.trim()){c.fillStyle='#f3d27a';fit(c,o.school,pw-80*u,30*u,'600 %px Fredoka,sans-serif');c.fillText(o.school,W/2,py+ph*.86)}
 // small branches on the panel's top corners
 corner(c,px+4*u,py+6*u,1,-1,u*.55,false);corner(c,px+pw-4*u,py+6*u,-1,-1,u*.55,false);
 c.restore()};
})();

// "Magic camera": live phone camera + 3D hero + snow + captions, with a shutter button.
(function(){
const $=id=>document.getElementById(id);
let libs=null;
function load(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
function loadLibs(){return libs||(libs=load('js/three.min.js').then(()=>Promise.all([load('js/GLTFLoader.js'),load('js/RoomEnvironment.js')])))}
let mixer=null,clock=null,R,scene,cam,hero,shadow,stream=null,facing='environment',raf=0,W=0,H=0,dpr=1,st=null,opts=null,flakes=[],P=new Map(),busy=false;
const vid=$('vid'),gl=$('gl'),ov=$('ov'),oc=ov.getContext('2d');
function size(){dpr=Math.min(window.devicePixelRatio||1,2);W=innerWidth;H=innerHeight;for(const c of[gl,ov]){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);c.style.width=W+'px';c.style.height=H+'px'}
 if(R){R.setSize(W*dpr,H*dpr,false);cam.left=0;cam.right=W*dpr;cam.top=H*dpr;cam.bottom=0;cam.updateProjectionMatrix()}}
async function startCam(){if(stream)stream.getTracks().forEach(t=>t.stop());
 stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing},width:{ideal:1920},height:{ideal:1080}},audio:false});
 vid.srcObject=stream;vid.classList.toggle('mirror',facing==='user');await vid.play().catch(()=>{})}
function shadowTex(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
function initGL(){R=new THREE.WebGLRenderer({canvas:gl,alpha:true,antialias:true,preserveDrawingBuffer:true});R.setClearColor(0,0);R.outputEncoding=THREE.sRGBEncoding;
 scene=new THREE.Scene();const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(new THREE.RoomEnvironment(),.04).texture;scene.environment.encoding=THREE.LinearEncoding;
 scene.add(new THREE.HemisphereLight('#ffffff','#445566',.6));const d=new THREE.DirectionalLight('#ffffff',.8);d.position.set(300,800,900);scene.add(d);
 cam=new THREE.OrthographicCamera(0,1,1,0,-5000,5000);cam.position.z=2000;
 shadow=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false}));shadow.position.z=-2900;scene.add(shadow)}
function loadHero(id){return new Promise((res,rej)=>new THREE.GLTFLoader().load('models/'+id+'.glb',g=>{mixer=new THREE.AnimationMixer(g.scene);if(g.animations[0])mixer.clipAction(g.animations[0]).play();res(g.scene)},undefined,rej))}
async function open(o){opts=o;$('cam').hidden=false;document.body.classList.add('noscroll');$('camMsg').textContent='Включаю камеру…';$('camMsg').hidden=false;
 try{await loadLibs();if(!R)initGL();size();
  if(hero)scene.remove(hero);hero=await loadHero(o.id);const box=new THREE.Box3().setFromObject(hero);hero.userData.h=box.max.y-box.min.y;scene.add(hero);
  st={x:.66,y:.8,h:{present:.24,nutcracker:.45,candycane:.42,gingerbread:.4,reindeer:.5,tree:.55}[o.id]||.5,rot:-.35};
  await startCam();$('camMsg').hidden=true;setTimeout(()=>window.Speech&&Speech.hero(o.id),600)}
 catch(e){$('camMsg').textContent='Не получилось включить камеру. Разреши доступ к камере для этого сайта (значок замка в адресной строке) и попробуй ещё раз.';}
 flakes=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),r:1+Math.random()*3,s:.0006+Math.random()*.0015,w:Math.random()*6}));
 cancelAnimationFrame(raf);loop()}
function close(){$('res').hidden=true;window.Speech&&Speech.stop();cancelAnimationFrame(raf);if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}$('cam').hidden=true;$('res').hidden=true;document.body.classList.remove('noscroll');opts&&opts.onClose&&opts.onClose()}
function loop(t=0){raf=requestAnimationFrame(loop);if(!R||!hero||!st)return;if(!clock)clock=new THREE.Clock();const dt=clock.getDelta();if(mixer&&!matchMedia('(prefers-reduced-motion:reduce)').matches)mixer.update(dt);
 const k=(st.h*H*dpr)/hero.userData.h,bx=st.x*W*dpr,by=(1-st.y)*H*dpr;
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 hero.scale.setScalar(k);hero.position.set(bx,by,0);hero.rotation.set(.08,st.rot,0);
 const sw=st.h*H*dpr*.7;shadow.scale.set(sw,sw*.22,1);shadow.position.set(bx,by,-2900);
 R.render(scene,cam);drawOverlay(reduce)}
function drawOverlay(reduce){const c=oc,w=ov.width,h=ov.height;c.clearRect(0,0,w,h);
 c.fillStyle='rgba(255,255,255,.85)';for(const f of flakes){if(!reduce){f.y+=f.s;f.w+=.02;if(f.y>1){f.y=-.02;f.x=Math.random()}}c.beginPath();c.arc((f.x+Math.sin(f.w)*.01)*w,f.y*h,f.r*dpr,0,7);c.fill()}
 drawCaptions(c,w,h,opts.caption())}
// gestures
function pt(e){return[e.clientX/W,e.clientY/H]}
ov.addEventListener('pointerdown',e=>{ov.setPointerCapture(e.pointerId);P.set(e.pointerId,pt(e))});
ov.addEventListener('pointermove',e=>{if(!P.has(e.pointerId)||!st)return;const p=pt(e),o=P.get(e.pointerId);
 if(P.size===1){st.x=Math.min(1,Math.max(0,st.x+p[0]-o[0]));st.y=Math.min(1.1,Math.max(.15,st.y+p[1]-o[1]))}
 else if(P.size===2){const ids=[...P.keys()],other=P.get(ids.find(i=>i!==e.pointerId));
  const d0=Math.hypot((o[0]-other[0])*W,(o[1]-other[1])*H),d1=Math.hypot((p[0]-other[0])*W,(p[1]-other[1])*H);if(d0>10)st.h=Math.min(1.3,Math.max(.1,st.h*d1/d0));
  const a0=Math.atan2((o[1]-other[1])*H,(o[0]-other[0])*W),a1=Math.atan2((p[1]-other[1])*H,(p[0]-other[0])*W);st.rot+=(a1-a0)*1.5}
 P.set(e.pointerId,p)});
for(const ev of['pointerup','pointercancel'])ov.addEventListener(ev,e=>P.delete(e.pointerId));
addEventListener('resize',()=>{if(!$('cam').hidden)size()});
// capture
async function snap(){if(busy||!stream)return;busy=true;const cd=$('cd');window.Speech&&Speech.cheese(opts.id);await new Promise(r=>setTimeout(r,900));
 for(const n of[3,2,1]){cd.textContent=n;cd.hidden=false;Music.tick(n===1);await new Promise(r=>setTimeout(r,800))}
 cd.hidden=true;Music.shutter();$('flash').classList.remove('go');void $('flash').offsetWidth;$('flash').classList.add('go');
 const out=document.createElement('canvas');out.width=gl.width;out.height=gl.height;const x=out.getContext('2d');
 const vw=vid.videoWidth,vh=vid.videoHeight;if(vw){const s=Math.max(out.width/vw,out.height/vh),dw=vw*s,dh=vh*s;x.save();if(facing==='user'){x.translate(out.width,0);x.scale(-1,1)}x.drawImage(vid,(out.width-dw)/2,(out.height-dh)/2,dw,dh);x.restore()}
 x.drawImage(gl,0,0);x.drawImage(ov,0,0);
 out.toBlob(b=>{busy=false;showResult(b)},'image/jpeg',.92)}
function showResult(b,id){lastBlob=b;if(id)opts={...(opts||{}),id};$('resImg').src=URL.createObjectURL(b);$('resTip').textContent='Нажми «Сохранить» или удерживай фото пальцем.';$('res').hidden=false;$('res').scrollTop=0;$('resShare').hidden=!(navigator.canShare&&navigator.canShare({files:[new File([b],'x.jpg',{type:'image/jpeg'})]}))}
let lastBlob=null;
$('shutter').onclick=snap;
$('camClose').onclick=close;
$('camFlip').onclick=async()=>{facing=facing==='user'?'environment':'user';try{await startCam()}catch(e){}};
$('resAgain').onclick=()=>{$('res').hidden=true;if($('cam').hidden&&window.ARPhoto&&opts)ARPhoto.start(ARPhoto.last)};
$('resSave').onclick=()=>{if(!lastBlob)return;const a=document.createElement('a');a.href=URL.createObjectURL(lastBlob);a.download='english-decade-'+(opts?opts.id:'photo')+'.jpg';document.body.appendChild(a);a.click();a.remove();$('resTip').textContent='Фото сохранено в «Загрузки». Если нет — нажми на фото и удерживай.'};
$('resShare').onclick=async()=>{try{await navigator.share({files:[new File([lastBlob],'english-decade.jpg',{type:'image/jpeg'})],title:'English Decade'})}catch(e){}};
window.MagicCam={open,close,showResult,loadLibs,blob:()=>lastBlob};
})();

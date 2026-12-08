// Real AR (WebXR, Android Chrome): hero stands on the floor at real size; shutter button
// captures camera image + hero + captions via the WebXR Raw Camera Access API.
(function(){
const $=id=>document.getElementById(id);
let session=null,R=null,scene,cam,hero=null,mixer=null,clock=null,reticle,shadow,hitSrc=null,placed=false,opts=null,want=false,busy=false,fb=null,scaleK=1;
const supported=(async()=>{try{return !!(navigator.xr&&await navigator.xr.isSessionSupported('immersive-ar'))}catch(e){return false}})();
function msg(t){$('xrMsg').textContent=t;$('xrMsg').hidden=!t}
function shadowTex(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
function init(){R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.xr.enabled=true;R.outputEncoding=THREE.sRGBEncoding;R.setPixelRatio(1);R.setSize(innerWidth,innerHeight);
 R.domElement.style.cssText='position:fixed;inset:0;display:none';document.body.appendChild(R.domElement);
 scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.01,50);
 const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(new THREE.RoomEnvironment(),.04).texture;
 scene.add(new THREE.HemisphereLight('#ffffff','#556677',.7));const d=new THREE.DirectionalLight('#ffffff',.8);d.position.set(1,3,2);scene.add(d);
 reticle=new THREE.Group();const ring=new THREE.Mesh(new THREE.RingGeometry(.13,.17,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffcf33}));const dot=new THREE.Mesh(new THREE.CircleGeometry(.03,20).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffffff}));reticle.add(ring,dot);reticle.matrixAutoUpdate=false;reticle.visible=false;scene.add(reticle);
 shadow=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false}));shadow.visible=false;scene.add(shadow);clock=new THREE.Clock()}
const cache={};
function loadHero(id){return cache[id]||(cache[id]=MagicCam.loadLibs().then(()=>new Promise((res,rej)=>new THREE.GLTFLoader().load('models/'+id+'.glb',res,undefined,e=>{delete cache[id];rej(e)}))))}
function prefetch(id){supported.then(ok=>{if(ok)loadHero(id).catch(()=>{})})}
function ui(){$('xr').hidden=false;$('xrCap').hidden=true;$('xrPlace').hidden=true;$('xrShot').hidden=true;$('xrSize').hidden=true;$('xrMove').hidden=true;$('xrTimer').hidden=true}
async function start(o){opts=o;ARPhoto.last=o;if(session)return;ui();msg('Открываю камеру…');
 // the AR session must be requested first, while the tap still counts as a user action
 try{session=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['hit-test'],optionalFeatures:['dom-overlay','camera-access','light-estimation'],domOverlay:{root:$('xr')}})}
 catch(e){console.error(e);session=null;$('xr').hidden=true;o.fail&&o.fail();return}
 session.addEventListener('end',ended);
 try{msg('Загружаю героя…');await MagicCam.loadLibs();if(!R)init();
  const g=await loadHero(o.id);if(hero)scene.remove(hero);hero=g.scene;hero.visible=false;hero.rotation.set(0,0,0);scene.add(hero);
  mixer=new THREE.AnimationMixer(hero);if(g.animations[0])mixer.clipAction(g.animations[0]).play();scaleK=1;hero.scale.setScalar(1);placed=false;
  R.xr.setReferenceSpaceType('local');await R.xr.setSession(session);
  const viewer=await session.requestReferenceSpace('viewer');hitSrc=await session.requestHitTestSource({space:viewer});
  $('xrPlace').hidden=false;msg('Медленно поводи телефоном над полом…');R.setAnimationLoop(frame)}
 catch(e){console.error(e);msg('Не получилось загрузить героя. Проверь интернет и нажми «Выйти».')}}
function ended(){R.setAnimationLoop(null);hitSrc=null;session=null;$('xr').hidden=true;window.Speech&&Speech.stop()}
function stop(){if(session)session.end()}
function frame(t,f){const dt=clock.getDelta();if(mixer)mixer.update(dt);
 const ref=R.xr.getReferenceSpace();
 if(f&&hitSrc&&!placed){const hits=f.getHitTestResults(hitSrc);if(hits.length){const p=hits[0].getPose(ref);reticle.visible=true;reticle.matrix.fromArray(p.transform.matrix);msg('Нажми «Поставить героя» — он встанет на жёлтый круг')}else{reticle.visible=false;msg('Медленно поводи телефоном над полом…')}}
 if(placed&&hero){const c=new THREE.Vector3();R.xr.getCamera(cam).getWorldPosition(c);const want_=Math.atan2(c.x-hero.position.x,c.z-hero.position.z);let d=want_-hero.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));hero.rotation.set(0,hero.rotation.y+d*Math.min(1,dt*6),0)}
 R.render(scene,cam);
 if(want&&f){want=false;try{capture(f,ref)}catch(e){console.error(e);busy=false;msg('Не получилось сделать фото. Сделай скриншот экрана.')}}}
function place(){if(!reticle.visible)return;const p=new THREE.Vector3().setFromMatrixPosition(reticle.matrix);hero.position.copy(p);
 const c=new THREE.Vector3();R.xr.getCamera(cam).getWorldPosition(c);hero.rotation.set(0,Math.atan2(c.x-p.x,c.z-p.z),0);hero.visible=true;
 shadow.position.copy(p).add(new THREE.Vector3(0,.002,0));const b=new THREE.Box3().setFromObject(hero),sz=b.getSize(new THREE.Vector3());shadow.scale.set(Math.max(sz.x,sz.z)*1.3,1,Math.max(sz.x,sz.z)*1.3);shadow.visible=true;
 placed=true;reticle.visible=false;msg('');$('xrPlace').hidden=true;$('xrShot').hidden=false;$('xrSize').hidden=false;$('xrMove').hidden=false;$('xrCap').hidden=false;$('xrTimer').hidden=false;
 window.Speech&&Speech.hero(opts.id)}
function resize(k){scaleK=Math.min(2.5,Math.max(.3,scaleK*k));hero.scale.setScalar(scaleK);shadow.scale.multiplyScalar(k)}
function readTex(gl,tex,w,h){if(!fb)fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)return null;const px=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,null,0);return px}
function toCanvas(px,w,h,unpremul){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),img=x.createImageData(w,h);
 for(let y=0;y<h;y++){const src=(h-1-y)*w*4,dst=y*w*4;for(let i=0;i<w*4;i+=4){let r=px[src+i],g=px[src+i+1],b=px[src+i+2],a=px[src+i+3];if(unpremul&&a>0&&a<255){r=Math.min(255,r*255/a);g=Math.min(255,g*255/a);b=Math.min(255,b*255/a)}img.data[dst+i]=r;img.data[dst+i+1]=g;img.data[dst+i+2]=b;img.data[dst+i+3]=unpremul?a:255}}
 x.putImageData(img,0,0);return c}
function capture(f,ref){const gl=R.getContext(),pose=f.getViewerPose(ref);if(!pose)throw new Error('no pose');const view=pose.views[0],layer=session.renderState.baseLayer,vp=layer.getViewport(view);
 gl.bindFramebuffer(gl.FRAMEBUFFER,layer.framebuffer);const hp=new Uint8Array(vp.width*vp.height*4);gl.readPixels(vp.x,vp.y,vp.width,vp.height,gl.RGBA,gl.UNSIGNED_BYTE,hp);
 let camC=null;if(view.camera&&window.XRWebGLBinding){const bind=new XRWebGLBinding(session,gl),tex=bind.getCameraImage(view.camera);if(tex){const px=readTex(gl,tex,view.camera.width,view.camera.height);if(px)camC=toCanvas(px,view.camera.width,view.camera.height,false)}}
 gl.bindFramebuffer(gl.FRAMEBUFFER,layer.framebuffer);R.state.reset();
 if(!camC){busy=false;msg('Этот телефон не даёт сайту снимок камеры. Сделай скриншот экрана (питание + громкость вниз) — надписи уже на экране.');return}
 const heroC=toCanvas(hp,vp.width,vp.height,true);const W=vp.width,H=vp.height,out=document.createElement('canvas');out.width=W;out.height=H;const x=out.getContext('2d');
 x.drawImage(camC,0,0,W,H);x.drawImage(heroC,0,0);drawCaptions(x,W,H,opts.caption());
 out.toBlob(b=>{busy=false;window.Music&&Music.shutter();session.end();MagicCam.showResult(b,opts.id)},'image/jpeg',.92)}
let timerS=3;
async function shot(){if(busy||!placed)return;busy=true;const seq=[...Array(timerS)].map((_,i)=>timerS-i);
 for(const n of seq){if(n===2)window.Speech&&Speech.cheese(opts.id);$('xrCd').textContent=n;$('xrCd').hidden=false;window.Music&&Music.tick(n===1);await new Promise(r=>setTimeout(r,1000))}
 $('xrCd').hidden=true;want=true}
$('xrTimer').onclick=()=>{timerS=timerS===3?10:3;$('xrTimer').textContent='⏱ '+timerS+' с'};
$('xrPlace').onclick=place;$('xrShot').onclick=shot;$('xrClose').onclick=stop;
$('xrBig').onclick=()=>resize(1.15);$('xrSmall').onclick=()=>resize(1/1.15);
$('xrMove').onclick=()=>{placed=false;hero.visible=false;shadow.visible=false;$('xrPlace').hidden=false;$('xrShot').hidden=true;$('xrSize').hidden=true;$('xrMove').hidden=true};
$('xr').addEventListener('beforexrselect',e=>e.preventDefault());
window.ARPhoto={supported,start,stop,prefetch,last:null};
})();

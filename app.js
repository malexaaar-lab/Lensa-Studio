const views=[...document.querySelectorAll('.view')], navItems=[...document.querySelectorAll('.nav-item')];
function showView(id){views.forEach(v=>v.classList.toggle('active',v.id===id));navItems.forEach(n=>n.classList.toggle('active',n.dataset.view===id));window.scrollTo({top:0,behavior:'smooth'});}
document.querySelectorAll('[data-view]').forEach(el=>el.addEventListener('click',()=>showView(el.dataset.view)));
document.getElementById('themeBtn').addEventListener('click',()=>document.body.classList.toggle('dark'));

const poses=[
 ['Standing','The relaxed lean','Stand beside a wall or railing. Let one shoulder rest lightly against it, shift your weight naturally, and look slightly away from the camera.'],
 ['Standing','The walking frame','Take a few slow steps toward or across the frame. Ask the photographer to capture several moments rather than one stiff pose.'],
 ['Standing','Hands in motion','Give your hands a simple task: adjust a sleeve, hold a book, or tuck hair behind your ear. Keep the movement comfortable.'],
 ['Sitting','The angled seat','Sit near the edge of a chair and turn your body slightly toward the light. Keep the pose relaxed and look wherever feels natural.'],
 ['Sitting','Look-back moment','Sit facing away from the camera, then gently turn your head toward it. Try a candid expression.'],
 ['Candid','Mid-laugh moment','Think of something funny or chat with a friend while the camera takes a few frames. Focus on enjoying the moment.'],
 ['Candid','Window-side pause','Stand near a window and look outside. Let soft daylight illuminate the scene from the side.'],
 ['Group','The conversation','Arrange everyone in a loose semicircle and have them talk to one another instead of all staring at the camera.'],
 ['Group','Different levels','Use chairs or steps to create a varied arrangement while keeping everyone comfortably visible.']
];
function renderPoses(filter='All'){const list=document.getElementById('poseList');list.innerHTML='';poses.filter(p=>filter==='All'||p[0]===filter).forEach((p,i)=>{const a=document.createElement('article');a.className='pose-card';a.innerHTML=`<small>${p[0].toUpperCase()} / IDEA ${String(i+1).padStart(2,'0')}</small><h3>${p[1]}</h3><p>${p[2]}</p>`;list.appendChild(a);});}
renderPoses();
document.querySelectorAll('.chip').forEach(c=>c.addEventListener('click',()=>{document.querySelectorAll('.chip').forEach(x=>x.classList.remove('selected'));c.classList.add('selected');renderPoses(c.dataset.filter);}));

let stream=null, shots=[], gridMode=0;
const video=document.getElementById('video'), canvas=document.getElementById('captureCanvas'), ctx=canvas.getContext('2d');
const startBtn=document.getElementById('startCamera'), captureBtn=document.getElementById('captureBtn'), grid=document.getElementById('gridOverlay');
startBtn.addEventListener('click',async()=>{try{if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;startBtn.textContent='Start camera';captureBtn.disabled=true;document.getElementById('cameraPlaceholder').style.display='flex';return;}stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});video.srcObject=stream;document.getElementById('cameraPlaceholder').style.display='none';startBtn.textContent='Stop camera';captureBtn.disabled=false;}catch(e){alert('Camera could not start. Check camera permission and make sure the app is opened over HTTPS.');}});
document.getElementById('flipGrid').addEventListener('click',e=>{grid.classList.toggle('off');e.currentTarget.textContent=grid.classList.contains('off')?'Grid: off':'Grid: on';});
document.getElementById('switchGrid').addEventListener('click',e=>{gridMode=(gridMode+1)%2;grid.classList.toggle('center',gridMode===1);e.currentTarget.textContent=gridMode?'Grid: center':'Grid: thirds';});
function updateStrip(){document.getElementById('shotCount').textContent=`${shots.length} / 4 frames`;const strip=document.getElementById('strip');strip.innerHTML='';if(!shots.length){strip.innerHTML='<p class="muted">Your captured frames will appear here.</p>';}shots.forEach(src=>{const im=document.createElement('img');im.src=src;strip.appendChild(im);});captureBtn.disabled=!stream||shots.length>=4;document.getElementById('saveStrip').disabled=shots.length!==4;}
captureBtn.addEventListener('click',()=>{if(!stream||shots.length>=4)return;canvas.width=video.videoWidth;canvas.height=video.videoHeight;ctx.save();ctx.translate(canvas.width,0);ctx.scale(-1,1);ctx.drawImage(video,0,0,canvas.width,canvas.height);ctx.restore();shots.push(canvas.toDataURL('image/jpeg',.88));updateStrip();});
document.getElementById('resetStrip').addEventListener('click',()=>{shots=[];updateStrip();});
function makeStrip(){const w=480,h=shots.length*330+90,out=document.createElement('canvas');out.width=w;out.height=h;const c=out.getContext('2d');c.fillStyle='#f7f3ed';c.fillRect(0,0,w,h);c.fillStyle='#222';c.font='bold 15px sans-serif';c.textAlign='center';c.fillText('LENSA STUDIO',w/2,35);return Promise.all(shots.map(src=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.src=src;}))).then(imgs=>{imgs.forEach((im,i)=>{const ratio=Math.min(440/im.width,300/im.height),iw=im.width*ratio,ih=im.height*ratio;c.fillStyle='#fff';c.fillRect(20,50+i*330,440,310);c.drawImage(im,(w-iw)/2,55+i*330,iw,300);});c.fillStyle='#777';c.font='10px sans-serif';c.fillText('A MOMENT, KEPT.',w/2,h-22);return out.toDataURL('image/jpeg',.92);});}
document.getElementById('saveStrip').addEventListener('click',async()=>{const data=await makeStrip();const saved=JSON.parse(localStorage.getItem('lensaStrips')||'[]');saved.unshift({data,date:new Date().toLocaleDateString()});localStorage.setItem('lensaStrips',JSON.stringify(saved.slice(0,20)));const a=document.createElement('a');a.href=data;a.download='lensa-studio-strip.jpg';a.click();renderGallery();alert('Your photo strip has been saved to your device and Lensa Studio gallery.');});
function renderGallery(){const el=document.getElementById('galleryGrid'),saved=JSON.parse(localStorage.getItem('lensaStrips')||'[]');el.innerHTML='';if(!saved.length){el.innerHTML='<p class="muted">No saved strips yet. Visit the Photobooth to create one.</p>';return;}saved.forEach(s=>{const d=document.createElement('div');d.className='gallery-item';const im=document.createElement('img');im.src=s.data;const sm=document.createElement('small');sm.textContent='PHOTO STRIP · '+s.date;d.append(im,sm);el.appendChild(d);});}
renderGallery();
window.addEventListener('pagehide',()=>{if(stream)stream.getTracks().forEach(t=>t.stop());});

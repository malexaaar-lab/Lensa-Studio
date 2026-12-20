const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const views=$$('.view'), navs=$$('.nav-link,.mobile-nav button');
function showView(id){views.forEach(v=>v.classList.toggle('active',v.id===id));navs.forEach(n=>n.classList.toggle('active',n.dataset.view===id));window.scrollTo({top:0,behavior:'smooth'});if(id==='gallery')renderGallery();}
$$('[data-view]').forEach(el=>el.addEventListener('click',()=>showView(el.dataset.view)));
$('#todayLabel').textContent=new Intl.DateTimeFormat(undefined,{weekday:'short',month:'long',day:'numeric'}).format(new Date()).toUpperCase();
function toggleTheme(){document.body.classList.toggle('dark');localStorage.setItem('lensaTheme',document.body.classList.contains('dark')?'dark':'light');}
if(localStorage.getItem('lensaTheme')==='dark')document.body.classList.add('dark');
$('#themeBtn').addEventListener('click',toggleTheme);$('#settingsTheme').addEventListener('click',toggleTheme);
let toastTimer;function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2600);}

const poses=[
{cat:'Standing',title:'The relaxed lean',desc:'Stand beside a wall or railing. Let one shoulder rest lightly against it, shift your weight naturally, and look slightly away from the camera.',tip:'Try a simple background and soft side light.'},
{cat:'Standing',title:'The walking frame',desc:'Take a few slow steps across the frame. Capture several moments instead of holding one stiff pose.',tip:'Ask the photographer to take a short burst.'},
{cat:'Standing',title:'Hands in motion',desc:'Give your hands a simple task: adjust a sleeve, hold a book, or gently tuck hair behind your ear.',tip:'Small movements can make a portrait feel candid.'},
{cat:'Standing',title:'Look over the shoulder',desc:'Turn your body slightly away, then look back toward the camera or just past it.',tip:'Keep the movement easy and comfortable.'},
{cat:'Sitting',title:'The angled seat',desc:'Sit comfortably and turn your body slightly toward the light. Rest your hands naturally.',tip:'Try placing the camera a little above eye level.'},
{cat:'Sitting',title:'The window pause',desc:'Sit near a window and look outside. Let the daylight become part of the composition.',tip:'Avoid harsh direct sunlight if it feels uncomfortable.'},
{cat:'Sitting',title:'The thoughtful frame',desc:'Rest your forearms loosely on a table or your lap and look toward a point outside the frame.',tip:'Leave a little breathing room around the subject.'},
{cat:'Candid',title:'Mid-laugh moment',desc:'Chat with a friend or think of something funny while the camera takes a few frames.',tip:'Enjoy the moment instead of forcing an expression.'},
{cat:'Candid',title:'A little detail',desc:'Photograph a small action: turning a page, holding a cup, or arranging flowers.',tip:'Move closer and simplify the background.'},
{cat:'Candid',title:'Window-side pause',desc:'Stand near a window and look outside. Let the light fall softly across the scene.',tip:'Notice the direction of the light.'},
{cat:'Group',title:'The conversation',desc:'Arrange everyone in a loose semicircle and have them talk to one another instead of looking at the camera.',tip:'Take several frames to catch natural expressions.'},
{cat:'Group',title:'Different levels',desc:'Use chairs or steps to create a varied arrangement while keeping everyone comfortably visible.',tip:'Check that faces are not hidden behind one another.'}
];
let poseFilter='All',poseQuery='',favorites=JSON.parse(localStorage.getItem('lensaFavorites')||'[]');
function renderPoses(){let filtered=poses.map((p,i)=>({...p,index:i})).filter(p=>(poseFilter==='All'||p.cat===poseFilter)&&(`${p.title} ${p.desc} ${p.cat}`).toLowerCase().includes(poseQuery));$('#poseList').innerHTML='';$('#poseCount').textContent=filtered.length;$('#poseEmpty').hidden=filtered.length!==0;filtered.forEach(p=>{let card=document.createElement('article');card.className='pose-card';let top=document.createElement('div');top.className='pose-top';let cat=document.createElement('span');cat.className='pose-category';cat.textContent=p.cat.toUpperCase()+' / POSE';let fav=document.createElement('button');fav.className='favorite'+(favorites.includes(p.index)?' saved':'');fav.textContent=favorites.includes(p.index)?'♥':'♡';fav.setAttribute('aria-label','Save '+p.title);fav.addEventListener('click',()=>{favorites=favorites.includes(p.index)?favorites.filter(x=>x!==p.index):[...favorites,p.index];localStorage.setItem('lensaFavorites',JSON.stringify(favorites));renderPoses();toast(favorites.includes(p.index)?'Pose added to favorites.':'Pose removed from favorites.');});top.append(cat,fav);let num=document.createElement('span');num.className='pose-number';num.textContent=String(p.index+1).padStart(2,'0');let h=document.createElement('h3');h.textContent=p.title;let d=document.createElement('p');d.textContent=p.desc;let tip=document.createElement('div');tip.className='pose-tip';tip.textContent='TIP · '+p.tip;card.append(top,num,h,d,tip);$('#poseList').append(card);});}
renderPoses();$$('.filter').forEach(btn=>btn.addEventListener('click',()=>{$$('.filter').forEach(b=>b.classList.remove('active'));btn.classList.add('active');poseFilter=btn.dataset.filter;renderPoses();}));$('#poseSearch').addEventListener('input',e=>{poseQuery=e.target.value.toLowerCase().trim();renderPoses();});

let stream=null,shots=[],facing='user',mirror=true,captureBusy=false;
const video=$('#video'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
async function stopCamera(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;$('#cameraPlaceholder').style.display='flex';$('#cameraStatus').textContent='CAMERA OFF';$('#startCamera').textContent='Start camera';$('#captureBtn').disabled=true;$('#flipCamera').disabled=true;}
async function startCamera(){if(!navigator.mediaDevices?.getUserMedia){toast('Camera access is unavailable in this browser.');return;}try{if(stream){await stopCamera();return;}stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:facing},width:{ideal:1280},height:{ideal:960}}});video.srcObject=stream;await video.play();$('#cameraPlaceholder').style.display='none';$('#cameraStatus').textContent='CAMERA READY';$('#startCamera').textContent='Stop camera';$('#flipCamera').disabled=false;$('#captureBtn').disabled=shots.length>=4;toast('Camera is ready. Find your frame.');}catch(err){stream=null;toast(err.name==='NotAllowedError'?'Camera permission was denied. Allow access in your browser settings.':'Could not start camera. Check permissions and HTTPS connection.');}}
$('#startCamera').addEventListener('click',startCamera);
$('#flipCamera').addEventListener('click',async()=>{const wasOn=!!stream;if(wasOn)await stopCamera();facing=facing==='user'?'environment':'user';mirror=facing==='user';applyMirror();if(wasOn)await startCamera();});
function applyMirror(){$('#viewfinder').classList.toggle('unmirrored',!mirror);$('#mirrorBtn').textContent='Mirror: '+(mirror?'on':'off');$('#mirrorLabel').textContent='MIRROR '+(mirror?'ON':'OFF');}
$('#mirrorBtn').addEventListener('click',()=>{mirror=!mirror;applyMirror();});
$('#gridSelect').addEventListener('change',e=>{$('#gridOverlay').className='overlay-grid '+e.target.value;});
function updateBooth(){const n=shots.length;$('#shotCount').innerHTML=String(n).padStart(2,'0')+' <small>/ 04</small>';$('#shotProgress').style.width=(n/4*100)+'%';$('#captureBtn').disabled=!stream||n>=4;$('#retakeBtn').disabled=!n;$('#resetStrip').disabled=!n;$('#saveStrip').disabled=n!==4;$('#boothInstruction').textContent=n===4?'Your strip is ready. Save it to your gallery or start another session.':n?`${4-n} more frame${4-n===1?'':'s'} to complete your strip. Take your time.`:'Your four frames will appear here. Take your time between shots.';$('#strip').innerHTML='';for(let i=0;i<4;i++){if(shots[i]){let im=document.createElement('img');im.src=shots[i];im.alt='Captured frame '+(i+1);$('#strip').append(im);}else{let empty=document.createElement('div');empty.className='thumb-empty';empty.textContent=String(i+1).padStart(2,'0');$('#strip').append(empty);}}}
$('#captureBtn').addEventListener('click',async()=>{if(!stream||captureBusy||shots.length>=4)return;captureBusy=true;const timer=Number($('#timerSelect').value);if(timer){const btn=$('#captureBtn');for(let n=timer;n>0;n--){btn.innerHTML=`<span>◷</span> Get ready · ${n}<small>HOLD YOUR FRAME</small>`;await new Promise(r=>setTimeout(r,1000));}}if(!stream){captureBusy=false;return;}canvas.width=video.videoWidth;canvas.height=video.videoHeight;ctx.save();if(mirror){ctx.translate(canvas.width,0);ctx.scale(-1,1);}ctx.drawImage(video,0,0,canvas.width,canvas.height);ctx.restore();shots.push(canvas.toDataURL('image/jpeg',.88));captureBusy=false;updateBooth();toast(`Frame ${shots.length} of 4 captured.`);});
$('#retakeBtn').addEventListener('click',()=>{shots.pop();updateBooth();toast('Last frame removed. You can take it again.');});
$('#resetStrip').addEventListener('click',()=>{shots=[];updateBooth();toast('Your session has been reset.');});
function createStrip(){const w=560,h=shots.length*390+105,out=document.createElement('canvas');out.width=w;out.height=h;const c=out.getContext('2d'),style=$('#stripStyle').value;const themes={classic:{bg:'#f5f1e9',frame:'#fff',text:'#282822',accent:'#9c795e'},dark:{bg:'#20211f',frame:'#393a35',text:'#f2eee6',accent:'#d1ad8b'},warm:{bg:'#e8d9c6',frame:'#f7eee2',text:'#3d3028',accent:'#9a6b4e'}};const t=themes[style];c.fillStyle=t.bg;c.fillRect(0,0,w,h);c.fillStyle=t.text;c.textAlign='center';c.font='700 18px Manrope';c.fillText('LENSA STUDIO',w/2,39);c.font='10px sans-serif';c.fillStyle=t.accent;c.fillText('A MOMENT, KEPT.',w/2,60);return Promise.all(shots.map(src=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.src=src;}))).then(imgs=>{imgs.forEach((im,i)=>{const y=78+i*390;c.fillStyle=t.frame;c.fillRect(22,y,516,370);const scale=Math.min(492/im.width,348/im.height),iw=im.width*scale,ih=im.height*scale;c.drawImage(im,(w-iw)/2,y+10+(348-ih)/2,iw,ih);c.fillStyle=t.text;c.font='9px sans-serif';c.textAlign='left';c.fillText('FRAME '+String(i+1).padStart(2,'0'),35,y+358);});c.fillStyle=t.accent;c.font='9px sans-serif';c.textAlign='center';c.fillText(new Date().toLocaleDateString(),w/2,h-18);return out.toDataURL('image/jpeg',.94);});}
function getSaved(){try{return JSON.parse(localStorage.getItem('lensaStrips')||'[]');}catch{return[];}}
$('#saveStrip').addEventListener('click',async()=>{const data=await createStrip();const saved=getSaved();saved.unshift({id:Date.now(),data,date:new Date().toLocaleDateString()});try{localStorage.setItem('lensaStrips',JSON.stringify(saved.slice(0,30)));}catch{toast('Device storage is full. Delete older strips and try again.');return;}const a=document.createElement('a');a.href=data;a.download='lensa-studio-'+Date.now()+'.jpg';a.click();renderGallery();toast('Photo strip saved to your gallery and device.');});
function renderGallery(){const saved=getSaved();$('#galleryGrid').innerHTML='';$('#galleryCount').textContent=saved.length;$('#galleryEmpty').hidden=saved.length>0;$('#clearGallery').disabled=!saved.length;saved.forEach(item=>{const card=document.createElement('article');card.className='gallery-item';const im=document.createElement('img');im.src=item.data;im.alt='Saved Lensa Studio photo strip';const foot=document.createElement('div');foot.className='gallery-item-foot';const date=document.createElement('small');date.textContent='PHOTO STRIP · '+item.date;const actions=document.createElement('div');const dl=document.createElement('button');dl.className='delete-photo';dl.textContent='↓';dl.title='Download photo strip';dl.addEventListener('click',()=>{const a=document.createElement('a');a.href=item.data;a.download='lensa-studio-strip.jpg';a.click();});const del=document.createElement('button');del.className='delete-photo';del.textContent='×';del.title='Delete photo strip';del.addEventListener('click',()=>{localStorage.setItem('lensaStrips',JSON.stringify(getSaved().filter(x=>x.id!==item.id)));renderGallery();toast('Photo strip deleted.');});actions.append(dl,del);foot.append(date,actions);card.append(im,foot);$('#galleryGrid').append(card);});}
$('#clearGallery').addEventListener('click',()=>{if(!getSaved().length)return;if(confirm('Delete all saved photo strips from this device?')){localStorage.removeItem('lensaStrips');renderGallery();toast('Gallery cleared.');}});
updateBooth();renderGallery();applyMirror();window.addEventListener('pagehide',()=>{if(stream)stream.getTracks().forEach(t=>t.stop());});


// V3 creative assistants — offline, rule-based suggestions (no paid AI/API required).
function showView(id){views.forEach(v=>v.classList.toggle('active',v.id===id));navs.forEach(n=>n.classList.toggle('active',n.dataset.view===id));window.scrollTo({top:0,behavior:'smooth'});if(id==='gallery')renderGallery();if(id==='inspiration')renderIdeas();}
$('#recommendPose').addEventListener('click',()=>{
  const setting=$('#poseSetting').value,mood=$('#poseMood').value;
  const choices={
    window:{natural:[5,9],playful:[7,8],editorial:[6,3],soft:[5,6]},
    outdoor:{natural:[1,7],playful:[7,1],editorial:[3,0],soft:[9,5]},
    cafe:{natural:[4,8],playful:[7,8],editorial:[6,4],soft:[6,5]},
    friends:{natural:[10,11],playful:[10,7],editorial:[11,10],soft:[10,11]},
    wall:{natural:[0,2],playful:[1,2],editorial:[3,0],soft:[0,9]},
    any:{natural:[0,7,4],playful:[7,1,8],editorial:[3,6,11],soft:[5,9,6]}
  };
  const list=choices[setting]||choices.any, idx=(list[mood]||list.natural)[Math.floor(Math.random()*(list[mood]||list.natural).length)],p=poses[idx];
  const settingText={window:'window light',outdoor:'an outdoor spot',cafe:'a cafe or table',friends:'a group setting',wall:'a simple wall or architectural background',any:'your current surroundings'}[setting];
  $('#recommendResult').innerHTML='<b>'+p.title+'</b> — '+p.desc+' <br><span style="color:var(--muted)">Try it in '+settingText+'. '+p.tip+'</span>';
});
$('#getAngle').addEventListener('click',()=>{
 const subject=$('#angleSubject').value,space=$('#angleSpace').value;
 const suggestions={
 portrait:'Place the camera around eye level or just slightly above. Turn the shoulders a little, leave space in the direction of the gaze, and focus on the eyes.',
 full:'Step back enough to include the whole figure without tilting the phone. Keep the camera level; try a slightly lower viewpoint only if it suits the scene.',
 group:'Hold the camera around the group’s eye level, step back, and keep faces away from the extreme edges of a wide lens. Check that everyone is visible.',
 object:'Try a 45-degree view for depth, or shoot directly overhead for a graphic flat-lay. Move distracting objects away from the edges.',
 selfie:'Hold the phone a little above eye level, keep the lens clean, and face a soft light source. Try a slight turn rather than stretching toward the camera.'
 };
 const extra={small:' In a small room, use the 1× lens and step back as far as practical.',open:' Outdoors, use the surroundings as leading lines and avoid placing the subject against a cluttered edge.',busy:' With a busy background, move closer to a plain backdrop or change your position until distractions are reduced.'};
 $('#angleResult').innerHTML='<b>Try this:</b> '+suggestions[subject]+extra[space];
});
function editFilter(){const look=$('#photoFilter').value,brightness=Number($('#editBrightness').value),contrast=Number($('#editContrast').value),saturation=Number($('#editSaturation').value);let f='brightness('+brightness+'%) contrast('+contrast+'%) saturate('+saturation+'%)';if(look==='soft')f+=' sepia(12%)';if(look==='mono')f+=' grayscale(1)';if(look==='warm')f+=' sepia(28%)';if(look==='vivid')f+=' saturate(1.35) contrast(1.08)';if(look==='fade')f+=' sepia(12%) contrast(.88)';return f;}
$('#resetEdits').addEventListener('click',()=>{$('#photoFilter').value='none';$('#editBrightness').value=100;$('#editContrast').value=100;$('#editSaturation').value=100;toast('Photo adjustments reset.');});
function createStrip(){
 const style=$('#stripStyle').value,border=$('#borderStyle').value;
 const themeMap={classic:{bg:'#f5f1e9',frame:'#fff',text:'#282822',accent:'#9c795e'},dark:{bg:'#20211f',frame:'#393a35',text:'#f2eee6',accent:'#d1ad8b'},warm:{bg:'#e8d9c6',frame:'#f7eee2',text:'#3d3028',accent:'#9a6b4e'},polaroid:{bg:'#d9d2c7',frame:'#fffdf7',text:'#272722',accent:'#9c795e'},contact:{bg:'#242521',frame:'#f5f1e9',text:'#f5f1e9',accent:'#d1ad8b'}};
 const t=themeMap[style]||themeMap.classic,contact=style==='contact',w=contact?720:560,h=contact?790:shots.length*390+110,out=document.createElement('canvas');out.width=w;out.height=h;const c=out.getContext('2d');
 c.fillStyle=t.bg;c.fillRect(0,0,w,h);c.fillStyle=t.text;c.textAlign='center';c.font='700 18px Manrope';c.fillText('LENSA STUDIO',w/2,35);c.font='10px sans-serif';c.fillStyle=t.accent;c.fillText('A MOMENT, KEPT.',w/2,54);
 return Promise.all(shots.map(src=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.src=src;}))).then(imgs=>{
  const draw=(im,x,y,bw,bh,label)=>{
   const pad=border==='wide'?18:border==='thin'?5:border==='accent'?12:8;
   c.fillStyle=border==='accent'?t.accent:t.frame;c.fillRect(x,y,bw,bh);
   const innerX=x+pad,innerY=y+pad,innerW=bw-pad*2,innerH=bh-pad*2-(style==='polaroid'?24:0);
   const scale=Math.min(innerW/im.width,innerH/im.height),iw=im.width*scale,ih=im.height*scale;
   c.save();c.beginPath();c.rect(innerX,innerY,innerW,innerH);c.clip();c.filter=editFilter();c.drawImage(im,innerX+(innerW-iw)/2,innerY+(innerH-ih)/2,iw,ih);c.restore();
   if(label){c.fillStyle=t.text;c.textAlign='left';c.font='9px sans-serif';c.fillText(label,x+pad,y+bh-8);}
  };
  if(contact){const positions=[[25,75],[365,75],[25,420],[365,420]];imgs.forEach((im,i)=>draw(im,positions[i][0],positions[i][1],315,315,'FRAME '+String(i+1).padStart(2,'0')));}
  else {imgs.forEach((im,i)=>{const y=style==='polaroid'?72+i*390:75+i*390;draw(im,22,y,516,style==='polaroid'?365:370,'FRAME '+String(i+1).padStart(2,'0'));});}
  c.fillStyle=t.accent;c.textAlign='center';c.font='9px sans-serif';c.fillText(new Date().toLocaleDateString(),w/2,h-16);return out.toDataURL('image/jpeg',.93);
 });
}
const ideaKey='lensaIdeasV3';
function getIdeas(){try{return JSON.parse(localStorage.getItem(ideaKey)||'[]')}catch{return[]}}
function renderIdeas(){const list=getIdeas();$('#ideaCount').textContent=list.length;$('#ideaBoard').innerHTML='';$('#ideasEmpty').hidden=list.length>0;list.forEach(item=>{const card=document.createElement('article');card.className='idea-card';if(item.image){const im=document.createElement('img');im.src=item.image;im.alt='Inspiration reference';card.append(im)}const h=document.createElement('h3');h.textContent=item.title;const p=document.createElement('p');p.textContent=item.body||'No description added.';const foot=document.createElement('div');foot.className='idea-card-foot';const date=document.createElement('small');date.textContent=item.date;const del=document.createElement('button');del.textContent='Remove ×';del.addEventListener('click',()=>{localStorage.setItem(ideaKey,JSON.stringify(getIdeas().filter(x=>x.id!==item.id)));renderIdeas();toast('Idea removed.');});foot.append(date,del);card.append(h,p,foot);$('#ideaBoard').append(card)});}
let selectedIdeaImage='';
$('#ideaImage').addEventListener('change',e=>{const file=e.target.files?.[0];if(!file)return;if(!file.type.startsWith('image/')){toast('Please choose an image file.');return}if(file.size>8*1024*1024){toast('Choose an image under 8 MB.');e.target.value='';return}const reader=new FileReader();reader.onload=()=>{const im=new Image();im.onload=()=>{const cv=document.createElement('canvas'),scale=Math.min(1,900/Math.max(im.width,im.height));cv.width=Math.round(im.width*scale);cv.height=Math.round(im.height*scale);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);selectedIdeaImage=cv.toDataURL('image/jpeg',.68);$('#ideaImageName').textContent='Reference image ready (compressed for local storage).'};im.src=reader.result};reader.readAsDataURL(file)});
$('#addIdea').addEventListener('click',()=>{const title=$('#ideaTitle').value.trim(),body=$('#ideaBody').value.trim();if(!title&&!body&&!selectedIdeaImage){toast('Add a title, note, or reference image first.');return}const list=getIdeas();list.unshift({id:Date.now(),title:title||'Untitled idea',body,image:selectedIdeaImage,date:new Date().toLocaleDateString()});try{localStorage.setItem(ideaKey,JSON.stringify(list.slice(0,40)));}catch{toast('Local storage is full. Try a smaller reference image.');return}$('#ideaTitle').value='';$('#ideaBody').value='';$('#ideaImage').value='';selectedIdeaImage='';$('#ideaImageName').textContent='Images are stored locally on this device.';renderIdeas();toast('Idea added to your inspiration board.');});
renderIdeas();

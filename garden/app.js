'use strict';
const $=sel=>document.querySelector(sel), $$=sel=>[...document.querySelectorAll(sel)];
// The URL wins over a saved choice. Japanese is the default for new visitors.
const selector=$('#language'), storageKey='honey-house:language';
const codes=Object.keys(ui);
function languageCode(value) {
 const code=String(value||'').toLowerCase().replaceAll('_','-');
 if(['zh-cn','zh-sg','zh-my','zh-hans','zh-hans-cn','zh-hans-sg','zh-hans-my'].includes(code))return 'zh-Hans';
 if(['zh','zh-tw','zh-hk','zh-mo','zh-hant','zh-hant-tw','zh-hant-hk','zh-hant-mo'].includes(code))return 'zh-Hant';
 return codes.find(x=>x===code);
}
function savedLanguage(){
 const query=languageCode(new URL(location.href).searchParams.get('lang'));
 if(query)return query;
 try{return languageCode(localStorage.getItem(storageKey))||'ja'}catch{return 'ja'}
}
let lang, copy, characters, countries, features, tracks, guests, illustrations;
function text(key,...args){
 return copy[key].replace(/\{(\d+)\}/g,(_,index)=>args[index]);
}
function applyLanguage(code){
 lang=code;
 copy=ui[code];
 selector.value=lang;
 document.documentElement.lang=lang;
 const edition=translations[code];
 const translate=(key,rows=house[key])=>rows.map((row,i)=>({...row,...edition?.[key][i]}));
 characters=translate('characters');
 countries=translate('countries');
 features=translate('features');
 tracks=translate('tracks');
 guests=translate('supporting',supporting);
 illustrations=['romance','gallery'].flatMap(group=>house[group].map(([key,title],i)=>[key,edition?.[group][i][1]||title]));
 for(const node of $$('[data-text]')){
  const key=node.dataset.text;
  if(['promise','headline','intro'].includes(key))node.innerHTML=copy[key];
  else node.textContent=copy[key];
 }
 for(const [key,attr] of Object.entries({aria:'aria-label',alt:'alt',title:'title',content:'content'})){
  $$('[data-'+key+']').forEach(node=>node.setAttribute(attr,copy[node.dataset[key]]));
 }
 // 甜蜜之家 is written identically in both Chinese scripts.
 const logoLang=lang==='zh-Hans'?'zh-Hant':lang;
 for(const img of $$('[data-logo]'))img.src=logoLang==='ja'?'art/title.webp':'art/title-'+logoLang+'.webp';
}
applyLanguage(savedLanguage());

const motion=matchMedia('(prefers-reduced-motion: no-preference)');
const pad=n=>String(n).padStart(2,'0');
const art=key=>'art/'+key+'.webp';
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const press=(buttons,n)=>buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
function reveal(node) {
 if(motion.matches)node.animate([{opacity:.12,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:430,easing:'ease-out'});
}
function swipe(node,callback) {
 let sx,sy;
 node.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
 node.addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)callback(dx<0?1:-1);
 },{passive:true});
}
function makeButtons(parent,labels,fn){
 const group=$(parent);
 const buttons=labels.map((label,n)=>{
  const btn=document.createElement('button');
  btn.textContent=label;
  btn.onclick=()=>fn(n);
  group.append(btn);
  return btn;
 });
 return buttons;
}
const menu=$('#menu'), mast=$('#mast');
function navState(open){
 mast.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',open);
}
menu.onclick=()=>navState(!mast.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))navState(false)});
const links=$$('nav a');
const panels=links.map(a=>$(a.hash));
function highlight(){
 let n=0;
 panels.forEach((p,i)=>{if(p.getBoundingClientRect().top<innerHeight*.38)n=i});
 links.forEach((link,i)=>{if(n===i)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')});
}
window.addEventListener('scroll',highlight,{passive:true});highlight();
const turns=$$('.switcher button'),slides=$$('.scene');
let scene=0;
function switchScene(n){
 scene=(n+turns.length)%turns.length;
 $('.hero').dataset.mode=scene;
 press(turns,scene);
 slides.forEach((img,i)=>{img.classList.toggle('current',i===scene);img.setAttribute('aria-hidden',i!==scene)});
}
turns.forEach((b,i)=>b.onclick=()=>switchScene(i));
switchScene(0);
swipe($('.hero'),d=>switchScene(scene+d));
[7,88,21,61,2,51,30,75,95,44,12].forEach((x,i)=>{
 const s=document.createElement('i');s.style.cssText='--x:'+x+'%;--b:'+(i%4===0?1.6:.2)+'px;--size:'+(10+i%5*3)+'px;--t:'+(12+i%6*1.5)+'s;--d:-'+(i*3.4+.5)+'s';
 $('.petals').append(s);
});
const intro=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){intro.unobserve(e.target);if(motion.matches&&!e.target.contains($('#jukebox')))e.target.animate([{opacity:.12,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:780,easing:'ease-out'});}
}),{rootMargin:'0px 0px -4% 0px'});
$$('.reveal').forEach(n=>intro.observe(n));
const travel=$('#tour');
// Match using the original geographic IDs even when localized display names vary.
const placeTracks=house.countries.map(c=>house.tracks.findIndex(t=>t.category==='journey'&&t.label===c.name));
const placeButtons=makeButtons('#places',countries.map(c=>c.name),choosePlace);
function choosePlace(n){
 const c=countries[n];
 $('.location img').src=art(c.art);
 $('.location img').alt=c.location;
 $('#tour-title').textContent=c.name;
 $('.location span').textContent=c.location;
 $('#tour p').textContent=c.summary;
 const index=placeTracks[n];
 const button=$('#place-track');
 button.hidden=index<0;
 if(index>=0){
  button.querySelector('span').textContent=text('hear',tracks[index].title);
  button.onclick=()=>{
   travel.close();
   setFilter(categories[index]);
   home.scrollIntoView({block:'center',behavior:'instant'});
   chooseTrack(index,true);
   $('#song-no').focus({preventScroll:true});
  };
 }
 press(placeButtons,n);reveal($('.location'));
}
$('#travel').onclick=()=>{choosePlace(0);travel.showModal()};
let who=0;
const faces=makeButtons('.faces',characters.map(c=>c.name),chooseChar);
faces.forEach((b,i)=>{
 const c=characters[i];b.setAttribute('aria-label',c.name);b.title=c.name;
 b.innerHTML='<img loading="lazy" alt="" src="cast/icon-'+c.number+'.webp">';
});
function chooseChar(n){
 who=(n+15)%15;
 const c=characters[who];
 $('#portrait-art').src=tracks[who+1].cover;
 $('#portrait-art').alt=c.name;
 $('#role').textContent=c.role;$('#age').textContent=text('age',c.age);
 $('#name').textContent=c.name;$('#english').textContent=c.en;
 $('#quote').textContent=text('quote',c.quote);$('#desc').textContent=c.description;
 press(faces,who);
 reveal($('#portrait-art'));reveal($('.charinfo'));
}
chooseChar(0);
swipe($('.cast-panel'),d=>chooseChar(who+d));
const featureIcons=['a38','a20','e170','e164','e178','region1'];
let featureIndex=0;
const subMenu=makeButtons('#feature-menu',copy.features.split('/'),selectFeature);
function selectFeature(i){
 featureIndex=i;
 press(subMenu,i);
 const f=features[i];
 const el=$('#feature-art');
 el.src=art(featureIcons[i]);el.alt=f.title;
 $('#feature-label').textContent=f.label;
 ['#feature-heading','#feature-body','#feature-more'].forEach((s,j)=>$(s).textContent=[f.title,f.description,f.detail][j]);
 reveal(el);reveal($('.feature-text'));
}
selectFeature(0);
const box=$('#lightbox'),viewer=$('#viewer');
let viewList=[],imgIndex=0;
function showArtwork(list,index){
 viewList=list;box.classList.remove('movie-open');showIndex(index);box.showModal();
}
function showIndex(n){
 if(!viewList.length)return;
 imgIndex=(n+viewList.length)%viewList.length;
 const [url,title,kind]=viewList[imgIndex];
 const img=new Image();img.alt=title;img.src=url;
 viewer.replaceChildren(kind==='profile'&&lang!=='ja'?characterCard(img,imgIndex):img);
 $('#caption').textContent=title+'　'+pad(imgIndex+1)+' / '+pad(viewList.length);reveal(img);
}
// Preserve the original Japanese artwork. Localized captions fit the text area
// on each collectible card, on either side of the full-length illustration.
function characterCard(img,idx){
 const c=characters[idx],frame=document.createElement('div');
 frame.className='profile-sheet';
 frame.dataset.number=c.number;
 if([2,7,9,14].includes(idx+1))frame.classList.add('reverse');
 const label=document.createElement('div');
 label.className='profile-inscription';
 for(const [tag,content] of [['strong',c.name],['small',c.role],['em',c.card]]){
  const node=document.createElement(tag);
  node.textContent=content;
  label.append(node);
 }
 frame.append(img,label);
 return frame;
}
const sheets=()=>characters.map(c=>['cast/sheet-'+c.number+'.webp',c.name,'profile']);
$('#portrait').onclick=$('#show-profile').onclick=()=>showArtwork(sheets(),who);
$('.slides').onclick=()=>showArtwork(slides.map((img,i)=>[img.src,turns[i].getAttribute('aria-label')]),scene);
const pictureButtons=illustrations.map(([key],i)=>{
 const btn=document.createElement('button');
 btn.type='button';
 btn.setAttribute('aria-haspopup','dialog');
 const thumb=new Image();
 thumb.loading='lazy';thumb.alt='';thumb.src=art('thumb-'+key);
 btn.append(thumb,document.createElement('span'));
 $(i<house.romance.length?'#romance-grid':'#daily-grid').append(btn);
 btn.onclick=()=>showArtwork(illustrations.map(([k,title])=>[art(k),title]),i);
 return btn;
});
function labelPictures(){
 pictureButtons.forEach((btn,i)=>{
  btn.setAttribute('aria-label',text('enlarge',illustrations[i][1]));
  btn.querySelector('span').textContent=illustrations[i][1];
 });
}
labelPictures();
$('.prev').onclick=()=>showIndex(imgIndex-1);$('.next').onclick=()=>showIndex(imgIndex+1);
swipe(viewer,d=>showIndex(imgIndex+d));
$$('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{
 if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
}});
// Keep the source MP4 byte-for-byte intact when publishing it in small parts.
let openingURL,loadingOpening;
async function openingSource(signal,onProgress){
 if(openingURL)return openingURL;
 const sizes=[3024000,3024000,3024000,3024000,3024000,3024000,3024000,3024000,541935];
 const blocks=Array(sizes.length);
 let next=0,complete=0;
 async function fetchPart(){
  while(next<sizes.length){
   const i=next++;
   const response=await fetch('movie/op-'+(i+1)+'.bin',{signal});
   if(!response.ok)throw Error('OP download failed');
   const bytes=await response.arrayBuffer();
   if(bytes.byteLength!==sizes[i])throw Error('Incomplete OP download');
   blocks[i]=bytes;
   onProgress(++complete,sizes.length);
  }
 }
 await Promise.all([fetchPart(),fetchPart(),fetchPart()]);
 if(signal.aborted)throw new DOMException('Cancelled','AbortError');
 openingURL=URL.createObjectURL(new Blob(blocks,{type:'video/mp4'}));
 return openingURL;
}
box.onclose=()=>{
 loadingOpening?.abort();
 const video=$('#viewer video');
 if(video)video.pause();
 viewer.replaceChildren();viewList=[];
};
async function playOpening(){
 loadingOpening?.abort();
 const task=loadingOpening=new AbortController();
 const video=document.createElement('video');
 video.controls=false;video.playsInline=true;video.poster=art('garden-15');
 video.setAttribute('aria-label',copy.movieName);
 const wrap=document.createElement('div');wrap.style.position='relative';
 const info=document.createElement('div');
 info.style.cssText='position:absolute;bottom:15%;left:50%;transform:translateX(-50%);padding:10px 16px;background:#321829df;color:white;border:1px solid #dcb77e;border-radius:28px;white-space:nowrap;font-size:.92rem';
 info.setAttribute('role','status');info.textContent=copy.loading+'…';
 wrap.append(video,info);viewer.replaceChildren(wrap);
 try{
  const src=await openingSource(task.signal,(n,count)=>{info.textContent=copy.loading+' '+Math.round(n/count*100)+'%'});
  if(task.signal.aborted||!box.open)return;
  info.remove();video.controls=true;video.src=src;
  video.play().catch(()=>{});
 }catch(e){
  if(task.signal.aborted)return;
  task.abort();
  const retry=document.createElement('button');retry.textContent=copy.retry;retry.onclick=playOpening;
  info.replaceChildren(retry);
 }
}
$('.movie').onclick=()=>{
 stopPlayer();viewList=[];box.classList.add('movie-open');
 $('#caption').textContent=copy.movie;box.showModal();playOpening();
};

document.addEventListener('keydown',e=>{
 if(e.key==='Escape') {navState(false);if(!document.querySelector('dialog[open]')&&$('.float'))stopPlayer()}
 if(box.open&&viewList.length){
 if(e.key==='ArrowRight')showIndex(imgIndex+1);
 if(e.key==='ArrowLeft')showIndex(imgIndex-1);
 }
});

const jukebox=$('#jukebox'), home=$('#player-home'), mount=$('#embed'),bgm=$('#bgm');
let selected=0,playerTouched=false,category=0;
const journeyCategory=4;
const categories=tracks.map((t,i)=>t.category==='journey'?journeyCategory:(i===0||t.category==='theme')?1:i<=characters.length?2:3);
const seconds=tracks.reduce((sum,track)=>sum+track.duration,0);
const trackButtons=makeButtons('#tracks',tracks.map(s=>s.title),i=>{
 if(!isInView())home.scrollIntoView({block:'nearest',behavior:'instant'});
 chooseTrack(i,true);
});
trackButtons.forEach((button,i)=>{
 const t=tracks[i];
 button.className='track';
 button.innerHTML='<span class="num">'+pad(i)+'</span><img alt="" src="'+t.cover.replace('art/','art/tracks/')+'" width="48" height="48" loading="lazy"><span><small></small><span></span></span><span class="time">'+Math.floor(t.duration/60)+':'+pad(t.duration%60)+'</span>'+icon('music');
});
function labelTracks(){
 $('#album-length').textContent=text('length',tracks.length,Math.floor(seconds/60),pad(seconds%60));
 trackButtons.forEach((button,i)=>{
  const t=tracks[i];
  button.title=t.albumTitle;
  button.setAttribute('aria-label',text('select',pad(i)+' '+t.label+' · '+t.title));
  button.querySelector('small').textContent=t.label;
  button.querySelector('span span').textContent=t.title;
 });
}
labelTracks();
function setFilter(n){
 category=n;press($$('.filters button'),n);
 trackButtons.forEach((b,i)=>b.hidden=n!==0&&n!==categories[i]);$('#tracks').scrollTop=0;
}
$$('.filters button').forEach((b,i)=>b.onclick=()=>setFilter(i));
function isInView(){
 const r=home.getBoundingClientRect();return r.top>mast.offsetHeight-12&&r.top+175<=innerHeight;
}
function floatPlayer(){
 const show=playerTouched&&!isInView();
 jukebox.classList.toggle('float',show);
 bgm.setAttribute('aria-expanded',show);
 bgm.setAttribute('aria-label',show?copy.closeBgm:copy.openBgm);
}
function clearMedia(){
 mount.querySelector('audio')?.pause();
 mount.replaceChildren();
}
function addFrame(){
 if(mount.querySelector('iframe,audio'))return;
 const t=tracks[selected];
 if(t.localAudio){
  const audio=document.createElement('audio');
  audio.controls=true;
  audio.preload='metadata';
  audio.src=t.localAudio;
  audio.setAttribute('aria-label',t.albumTitle);
  mount.replaceChildren(audio);
  return;
 }
 const iframe=document.createElement('iframe');
 iframe.title=text('play',t.albumTitle);
 iframe.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
 iframe.src='https://suno.com/embed/'+t.id;
 iframe.height=160;iframe.width='100%';mount.replaceChildren(iframe);
}
function chooseTrack(n,user=false){
 const next=(n+tracks.length)%tracks.length;
 const loaded=!!mount.querySelector('iframe,audio');
 if(selected!==next)clearMedia();
 selected=next;
 const t=tracks[selected];
 const cover=$('#cover');cover.src=t.cover;cover.alt=text('jacket',t.albumTitle);
 if(user){
 playerTouched=true;
 fold(false);
 if(category&&category!==categories[selected])setFilter(0);
 reveal(cover);floatPlayer();addFrame();
 }else if(loaded)addFrame();
 $('#song-no').textContent=t.albumTitle;
 $('#song-no').title=t.albumTitle;
 $('.track-link').href='https://suno.com/song/'+t.id;
 $('.track-link').setAttribute('aria-label',text('suno',t.albumTitle));
 press(trackButtons,selected);
 const btn=trackButtons[selected],parent=$('#tracks');
 const r=btn.getBoundingClientRect(),p=parent.getBoundingClientRect();
 if(r.top<p.top||r.bottom>p.bottom)parent.scrollTop+=r.top-p.top-p.height*.4;
}
function stopPlayer(){
 clearMedia();playerTouched=false;floatPlayer();
 const load=document.createElement('button');load.className='linebtn';load.innerHTML=icon('music')+copy.open;load.onclick=()=>chooseTrack(selected,true);
 mount.append(load);
}
function openAlbumLink(){
 const idx=tracks.findIndex(t=>t.anchor&&location.hash==='#'+t.anchor);
 if(idx>=0){
  setFilter(0);
  chooseTrack(idx,playerTouched);
  if(!mount.querySelector('iframe,audio'))addFrame();
  return;
 }
 if(location.hash!=='#journey')return;
 setFilter(journeyCategory);
 if(categories[selected]!==journeyCategory)chooseTrack(categories.indexOf(journeyCategory),playerTouched);
}
chooseTrack(0);
openAlbumLink();
window.addEventListener('hashchange',openAlbumLink);
$('.atelier-nav a[href="#orchestra"]').addEventListener('click',()=>{
 if(location.hash==='#orchestra')openAlbumLink();
});
const playerObserver=new IntersectionObserver(entries=>{
 if(entries[0].isIntersecting&&!mount.children.length)addFrame();
},{rootMargin:'300px'});
playerObserver.observe(home);
bgm.onclick=()=>{
 if($('.float'))stopPlayer();
 else if(isInView()){chooseTrack(selected,true);jukebox.scrollIntoView({block:'center'});reveal(jukebox)}
 else chooseTrack(selected,true);
};
$('#char-track').onclick=()=>chooseTrack(who+1,true);
$('#prev-song').onclick=()=>chooseTrack(selected-1,true);
$('#next-song').onclick=()=>chooseTrack(selected+1,true);
function fold(state){
 jukebox.classList.toggle('folded',state);
 $('#fold').setAttribute('aria-label',state?copy.unfold:copy.fold);
}
$('#fold').onclick=()=>fold(!jukebox.classList.contains('folded'));
$('#stop').onclick=stopPlayer;
window.addEventListener('scroll',()=>{if(playerTouched)floatPlayer()},{passive:true});
window.addEventListener('resize',()=>{highlight();floatPlayer()});
window.addEventListener('blur',()=>{if(document.activeElement===mount.querySelector('iframe')&&document.activeElement)playerTouched=true});


// Character directory
const castMenu=$$('#cast-menu button'),supportPanel=$('#support-panel');
let guestIndex=0;
const guestButtons=makeButtons('#support-list',guests.map(g=>g.name),i=>showGuest(i,true));
function labelGuests(){
 guestButtons.forEach((button,i)=>{
 const guest=guests[i],img=new Image();
 img.src='cast/'+guest.portrait;img.alt='';img.loading='lazy';
 button.setAttribute('aria-label',guest.name);button.title=guest.name;
 button.replaceChildren(img,guest.name.split(/[・·\s]/)[0]);
 });
}
labelGuests();
function showGuest(n,fromList=false){
 guestIndex=(n+guests.length)%guests.length;
 const guest=guests[guestIndex],image=$('#support-picture');
 image.src='cast/'+guest.portrait;image.alt=guest.name;
 $('#support-org').textContent=guest.group;
 $('#support-role').textContent=guest.role;
 $('#support-name').textContent=guest.name;
 $('#support-age').textContent=text('age',guest.age);
 $('#support-line').textContent=guest.quote;
 $('#support-description').textContent=guest.desc;
 press(guestButtons,guestIndex);
 reveal(image);reveal($('#support-panel .charinfo'));
 const focus=$('.support-focus');
 if(fromList && focus.getBoundingClientRect().top < mast.getBoundingClientRect().bottom-2){
   focus.scrollIntoView({block:'start',behavior:motion.matches?'smooth':'instant'});
 }
}
function chooseCast(guests,clicked=false){
 press(castMenu,guests?1:0);
 $('#honey-panel').hidden=guests;
 supportPanel.hidden=!guests;
 if(guests)showGuest(guestIndex);
 else if(clicked)chooseChar(who);
 if(clicked)history.replaceState(null,'',guests?'#supporting':'#character');
}
castMenu.forEach((btn,i)=>btn.onclick=()=>chooseCast(i===1,true));
$('#support-back').onclick=()=>showGuest(guestIndex-1);
$('#support-next').onclick=()=>showGuest(guestIndex+1);
swipe($('.support-focus'),d=>showGuest(guestIndex+d));
function matchCastHash(){
 if(location.hash==='#supporting'||location.hash==='#character')chooseCast(location.hash==='#supporting');
}
window.addEventListener('hashchange',matchCastHash);
matchCastHash();

// The local preview accepts tab names only. Drafts never leave the preview.
const atlas=$('#atlas'),guideTabs=$$('#guide-tabs button');
let activeView='map';
const panelURL=view=>'status.html?lang='+lang+'&v=10#'+view;
function markGuideTab(view){
 const index=guideTabs.findIndex(b=>b.dataset.view===view);
 if(index===-1)return;
 activeView=view;
 press(guideTabs,index);
 $('#open-atlas').href=panelURL(view);
}
function openGuideTab(){
 atlas.contentWindow?.postMessage({type:'atlas-show',tab:activeView},'*');
}
atlas.addEventListener('load',openGuideTab);
guideTabs.forEach(btn=>btn.onclick=()=>{
 markGuideTab(btn.dataset.view);
 openGuideTab();
 if(getComputedStyle($('#status-view')).display==='flex')$('.status-preview').scrollIntoView({block:'start'});
});
window.addEventListener('message',event=>{
 if(event.source===atlas.contentWindow && event.data?.type==='atlas-active')markGuideTab(event.data.tab);
});

function setPanelLanguage(){
 markGuideTab(activeView);
 atlas.src=panelURL(activeView);
}
setPanelLanguage();
function changeLanguage(next){
 if(!codes.includes(next)||next===lang)return;
 // Keep the current section and selected items in place. The Suno frame and
 // audio elements must stay mounted so changing labels never restarts a track.
 const reference=$$('.story,.cast-panel,.support-focus,.feature,#status-view,#soundtrack,#gallery,footer')
  .find(node=>node.getBoundingClientRect().bottom>mast.offsetHeight && node.getBoundingClientRect().top<innerHeight/2);
 const top=reference?.getBoundingClientRect().top;
 applyLanguage(next);
 const url=new URL(location.href);
 url.searchParams.set('lang',lang);
 try{history.replaceState(history.state,'',url.href)}catch{}
 try{localStorage.setItem(storageKey,lang)}catch{}
 placeButtons.forEach((btn,i)=>btn.textContent=countries[i].name);
 faces.forEach((btn,i)=>btn.setAttribute('aria-label',btn.title=characters[i].name));
 labelGuests();
 chooseChar(who);
 showGuest(guestIndex);
 subMenu.forEach((btn,i)=>btn.textContent=copy.features.split('/')[i]);
 selectFeature(featureIndex);
 labelPictures();
 labelTracks();
 chooseTrack(selected);
 fold(jukebox.classList.contains('folded'));
 const frame=mount.querySelector('iframe'),audio=mount.querySelector('audio'),load=mount.querySelector('button');
 if(frame)frame.title=text('play',tracks[selected].albumTitle);
 if(audio)audio.setAttribute('aria-label',tracks[selected].albumTitle);
 if(load)load.innerHTML=icon('music')+copy.open;
 setPanelLanguage();
 if(reference)window.scrollBy({top:reference.getBoundingClientRect().top-top,behavior:'instant'});
 floatPlayer();highlight();
}
selector.addEventListener('change',()=>changeLanguage(selector.value));

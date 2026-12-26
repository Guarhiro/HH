'use strict';
const $=sel=>document.querySelector(sel), $$=sel=>[...document.querySelectorAll(sel)];
const {characters,countries,features,gallery,tracks}=house;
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
const placeButtons=makeButtons('#places',countries.map(c=>c.name),choosePlace);
function choosePlace(n){
 const c=countries[n];
 $('.location img').src=art(c.art);
 $('.location img').alt=c.location;
 $('#tour-title').textContent=c.name;
 $('.location span').textContent=c.location;
 $('#tour p').textContent=c.summary;
 const index=tracks.findIndex(t=>t.category==='journey'&&t.label===c.name);
 const button=$('#place-track');
 button.hidden=index<0;
 if(index>=0){
  button.querySelector('span').textContent='「'+tracks[index].title+'」を聴く';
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
 $('#role').textContent=c.role;$('#age').textContent=c.age+'歳';
 $('#name').textContent=c.name;$('#english').textContent=c.en;
 $('#quote').textContent='「'+c.quote+'」';$('#desc').textContent=c.description;
 press(faces,who);
 reveal($('#portrait-art'));reveal($('.charinfo'));
}
chooseChar(0);
swipe($('.cast-panel'),d=>chooseChar(who+d));
const featureIcons=['a38','a20','e170','e164','e178','region1'];
const subMenu=makeButtons('#feature-menu',['会話','共同生活','地図','屋敷の発展','施設','世界との交流'],selectFeature);
const details=[
 ['今日は何を話そう？','朝、扉を開けたアリシャに、あなたならなんと声をかけますか。休日の予定も、ふと思いついたお願いも、自由な言葉で伝えてみてください。','「お茶にしよう」のひと言から、二人だけの時間が始まります。'],
 ['六人で始める共同生活','最初の同居人は、アリシャ、アリス、ローズ、ヘンリエッタ、プルシア、ティナの六人。各地で働く九人にも、それぞれ大切な仕事と暮らしがあります。','一緒に暮らしたいと思えたら、これからのことを二人で相談しましょう。'],
 ['今、あの人はどこに？','朝の厨房にいたティナは、今は菜園で食材選び。時間とともに変わるみんなの居場所を、屋敷の一階・二階から近郊、遠い国まで、地図を切り替えて確かめられます。','「ハニー」で一人ひとりの様子を、「世界情勢」で各地の出来事を確認できます。'],
 ['小さな願いが、家の形に','困りごとに気づいたら、みんなに相談を。準備して、試して、暮らしの一部にしていく。地域の人たちとの協力も、屋敷を育てる力になります。','発展は「帰る場所」から「世界に根づく拠点」までの五段階。'],
 ['今夜は、屋敷で星を見よう','映画館、プラネタリウム、温泉棟に音楽室。会話の中で新しい施設を提案できます。完成した場所は、時間帯や好みに合わせて彼女たちも使うようになります。','いつもの散歩道に、次のデートの行き先が増えていきます。'],
 ['湖の向こうから届いた手紙','湖畔の町に出向く日もあれば、各国からの相談を屋敷で受ける日も。外交や医療、農業など、得意分野の違う彼女たちが、あなたと一緒に解決策を探します。','誰と、どこへ行き、どんな声に耳を傾けるかは、あなた次第です。']
];
function selectFeature(i){
 press(subMenu,i);const el=$('#feature-art');
 el.src=art(featureIcons[i]);el.alt=details[i][0];
 $('#feature-label').textContent=features[i].label;
 ['#feature-heading','#feature-body','#feature-more'].forEach((s,j)=>$(s).textContent=details[i][j]);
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
 const [url,title]=viewList[imgIndex];
 const img=new Image();img.alt=title;img.src=url;
 viewer.replaceChildren(img);
 $('#caption').textContent=title+'　'+pad(imgIndex+1)+' / '+pad(viewList.length);reveal(img);
}
const sheets=characters.map(c=>['cast/sheet-'+c.number+'.webp',c.name]);
$('#portrait').onclick=$('#show-profile').onclick=()=>showArtwork(sheets,who);
const mainArt=slides.map((img,i)=>[img.src,turns[i].getAttribute('aria-label')]);
$('.slides').onclick=()=>showArtwork(mainArt,scene);
const allScenes=[...house.romance,...gallery];
const paintings=allScenes.map(([k,t])=>[art(k),t]);
const featured=$$('#romance-grid button');
allScenes.forEach(([key,name],i)=>{
 const btn=featured[i]||document.createElement('button');
 if(!featured[i]){
  btn.type='button';
  btn.setAttribute('aria-label',name+'を拡大');
  btn.setAttribute('aria-haspopup','dialog');
  btn.innerHTML='<img loading="lazy" alt="" src="'+art('thumb-'+key)+'"><span>'+name+'</span>';
  $('#daily-grid').append(btn);
 }
 btn.onclick=()=>showArtwork(paintings,i);
});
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
 video.setAttribute('aria-label','ハニーハウス オープニングムービー');
 const wrap=document.createElement('div');wrap.style.position='relative';
 const info=document.createElement('div');
 info.style.cssText='position:absolute;bottom:15%;left:50%;transform:translateX(-50%);padding:10px 16px;background:#321829df;color:white;border:1px solid #dcb77e;border-radius:28px;white-space:nowrap;font-size:.92rem';
 info.setAttribute('role','status');info.textContent='ムービーを読み込み中…';
 wrap.append(video,info);viewer.replaceChildren(wrap);
 try{
  const src=await openingSource(task.signal,(n,count)=>{info.textContent='ムービーを読み込み中　'+Math.round(n/count*100)+'%'});
  if(task.signal.aborted||!box.open)return;
  info.remove();video.controls=true;video.src=src;
  video.play().catch(()=>{});
 }catch(e){
  if(task.signal.aborted)return;
  task.abort();
  const retry=document.createElement('button');retry.textContent='読み込めませんでした。もう一度試す';retry.onclick=playOpening;
  info.replaceChildren(retry);
 }
}
$('.movie').onclick=()=>{
 stopPlayer();viewList=[];box.classList.add('movie-open');
 $('#caption').textContent='Opening Movie';box.showModal();playOpening();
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
$('#album-length').textContent='全'+tracks.length+'曲　／　'+Math.floor(seconds/60)+'分'+pad(seconds%60)+'秒';
const trackButtons=makeButtons('#tracks',tracks.map(s=>s.title),i=>{
 if(!isInView())home.scrollIntoView({block:'nearest',behavior:'instant'});
 chooseTrack(i,true);
});
trackButtons.forEach((b,i)=>{
 const t=tracks[i];b.className='track';
 b.title=t.albumTitle;
 b.setAttribute('aria-label',pad(i)+' '+t.label+'「'+t.title+'」を選曲');
 b.innerHTML='<span class="num">'+pad(i)+'</span><img alt="" src="'+t.cover.replace('art/','art/tracks/')+'" width="48" height="48" loading="lazy"><span><small>'+t.label+'</small>'+t.title+'</span><span class="time">'+Math.floor(t.duration/60)+':'+pad(t.duration%60)+'</span>'+icon('music');
});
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
 bgm.setAttribute('aria-label',show?'BGMプレイヤーを閉じて停止':'BGMプレイヤーを開く');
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
 iframe.title=t.label+'「'+t.title+'」の再生';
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
 const cover=$('#cover');cover.src=t.cover;cover.alt=t.label+'「'+t.title+'」のジャケット';
 if(user){
 playerTouched=true;
 fold(false);
 if(category&&category!==categories[selected])setFilter(0);
 reveal(cover);floatPlayer();addFrame();
 }else if(loaded)addFrame();
 $('#song-no').textContent=t.albumTitle;
 $('#song-no').title=t.albumTitle;
 $('.track-link').href='https://suno.com/song/'+t.id;
 $('.track-link').setAttribute('aria-label','Suno で「'+t.albumTitle+'」を聴く');
 press(trackButtons,selected);
 const btn=trackButtons[selected],parent=$('#tracks');
 const r=btn.getBoundingClientRect(),p=parent.getBoundingClientRect();
 if(r.top<p.top||r.bottom>p.bottom)parent.scrollTop+=r.top-p.top-p.height*.4;
}
function stopPlayer(){
 clearMedia();playerTouched=false;floatPlayer();
 const load=document.createElement('button');load.className='linebtn';load.innerHTML=icon('music')+'プレイヤーを開く';load.onclick=()=>chooseTrack(selected,true);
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
 $('#fold').setAttribute('aria-label',state?'プレイヤーを広げる':'プレイヤーをたたむ');
}
$('#fold').onclick=()=>fold(!jukebox.classList.contains('folded'));
$('#stop').onclick=stopPlayer;
window.addEventListener('scroll',()=>{if(playerTouched)floatPlayer()},{passive:true});
window.addEventListener('resize',()=>{highlight();floatPlayer()});
window.addEventListener('blur',()=>{if(document.activeElement===mount.querySelector('iframe')&&document.activeElement)playerTouched=true});


// Character directory
const castMenu=$$('#cast-menu button'),supportPanel=$('#support-panel');
let guestIndex=0;
const guestButtons=makeButtons('#support-list',supporting.map(g=>g.name),i=>showGuest(i,true));
guestButtons.forEach((button,i)=>{
 const guest=supporting[i],img=new Image();
 img.src='cast/'+guest.portrait;img.alt='';img.loading='lazy';
 button.setAttribute('aria-label',guest.name);button.title=guest.name;
 button.replaceChildren(img,guest.name.split('・')[0]);
});
function showGuest(n,fromList=false){
 guestIndex=(n+supporting.length)%supporting.length;
 const guest=supporting[guestIndex],image=$('#support-picture');
 image.src='cast/'+guest.portrait;image.alt=guest.name;
 $('#support-org').textContent=guest.group;
 $('#support-role').textContent=guest.role;
 $('#support-name').textContent=guest.name;
 $('#support-age').textContent=guest.age+'歳';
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
function markGuideTab(view){
 const index=guideTabs.findIndex(b=>b.dataset.view===view);
 if(index===-1)return;
 activeView=view;
 press(guideTabs,index);
 $('#open-atlas').href='status.html#'+view;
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

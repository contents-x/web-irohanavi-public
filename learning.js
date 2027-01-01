// Public marketing pages use stills from the development build. No employee records are stored here.
(()=>{
 const playAt=(v,t)=>{v.currentTime=t;v.play().catch(()=>v.focus())};
 // Keep shareable timestamps independent of playback and quiz progress.
 const wireTimes=(player,controls,fragment)=>{
   const value=query.get('t');
   // A direct link to a chapter still needs metadata immediately.
   if(value!==null && /^\d{1,3}$/.test(value) && player.preload==='none')player.preload='metadata';
   let selected=false;
   const initial=()=>{
     if(!selected && value!==null && /^\d{1,3}$/.test(value) && Number(value)<player.duration) player.currentTime=Number(value);
   };
   if(player.readyState>=1)initial();
   else player.addEventListener('loadedmetadata',initial,{once:true});
   controls.forEach(el=>el.addEventListener('click',e=>{
     if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button>0)return;
     e.preventDefault();
     selected=true;
     const t=Number(el.dataset.jump ?? el.dataset.chapter ?? el.dataset.lessonTime);
     const url=new URL(location.href);
     url.searchParams.set('t',String(t));
     url.hash=fragment;
     try{if(/^https?:$/.test(location.protocol))history.replaceState(history.state,'',url)}catch{ /* 再生は続ける */ }
     playAt(player,t);
     if(el.tagName==='A'||matchMedia('(max-width:800px)').matches)player.scrollIntoView({block:'center'});
   }));
 };
 const walk=$('#walkthrough');
 if(walk){
   const chapters=$$('[data-jump]');
   wireTimes(walk,[...chapters,...$$('[data-chapter]')],'tour');
   walk.ontimeupdate=()=>{
      const index=chapters.filter(b=>Number(b.dataset.jump)<=walk.currentTime).length-1;
      chapters.forEach((b,i)=>{if(index===i)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
   }
 }
 $$('[data-tour]').forEach(b=>b.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return;
    e.preventDefault();
    openModal('movie-dialog','社内ポータルの操作動画',`<video playsinline controls muted preload="metadata" src="assets/screens/tour.mp4" poster="assets/screens/home.jpg" aria-label="社員が資料を探して研修を見直す操作例"></video><div class="player-meta"><p>開発デモの操作例です。社員名・規程・記録は架空です。音声はありません。</p></div><a href="portal.html#tour" class="more-movies">場面ごとの説明を見る</a>`);
    $('video',body).play().catch(()=>{});
 }));
 $$('[data-enlarge]').forEach(b=>b.addEventListener('click',()=>{
    const img=$('img',b);
    openModal('screen-dialog','開発デモの画面',`<div class="screen-content expanded"><img src="${img.src}" alt="${img.alt}"></div>`)
 }));
 if(!lessonPage)return;
 const video=$('#lesson-player'),m=movies.find(v=>v.id===topic);
 $$('[data-topic]').find(b=>b.dataset.topic===topic)?.setAttribute('aria-current','page');
 $('#lesson-title').textContent=m.title;
 $('#lesson-caption').textContent=m.subtitle+'（'+m.length.split(':')[0]+'分'+Number(m.length.split(':')[1])+'秒）。'+(topic==='03'?'この教材は申請期限を30日以内とした規程の例です。ポータルの変更点紹介とは異なる設定です。':'見終えたら確認テストへお進みください。');
 video.poster='assets/'+topic+'.jpg';
 const source='assets/'+topic+'.mp4';
 if(video.getAttribute('src')!==source)video.src=source;
 wireTimes(video,$$('[data-lesson-time]').filter(a=>a.dataset.lessonId===topic),'learning');
 video.setAttribute('aria-label',m.title);
 function progress(){
   if(!Number.isFinite(video.duration)||!video.duration)return;
   let seconds=0;
   for(let i=0;i<video.played.length;i++)seconds+=video.played.end(i)-video.played.start(i);
   // 途中を飛ばして最後まで移動した場合も、再生した範囲だけを数える。
   const complete=video.ended && video.played.length===1 &&
     video.played.start(0)<0.1 && video.duration-seconds<0.15;
   const n=complete?100:Math.min(99,Math.floor(seconds/video.duration*100));
   $('#watch-progress').style.width=n+'%';
   $('#watch-value').textContent=n===100?'視聴完了':n+'％';
 }
 ['pause','ended','timeupdate'].forEach(e=>video.addEventListener(e,progress))
})();

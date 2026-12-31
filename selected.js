// メッセージの全文は音声機能がない端末でも読めるようにする。
(()=>{
 const group=document.querySelector('.sel-cast');
 if(!group)return;
 const synth=window.speechSynthesis;
 const entries=[...group.querySelectorAll('article')].map(card=>({
   toggle:card.querySelector('.sel-listen'),
   script:card.querySelector('.sel-script'),
   read:card.querySelector('.sel-speak'),
   status:card.querySelector('[role=status]')
 }));
 let active;
 function done(item){
   if(active!==item)return;
   item.read.textContent='端末の音声で読み上げる';
   active=null;
 }
 function stop(){
   if(!active)return;
   done(active);
   synth.cancel();
 }
 function setOpen(item,open){
   item.toggle.setAttribute('aria-expanded',String(open));
   item.toggle.querySelector('b').textContent=open?'閉じる':'例を読む';
   item.toggle.setAttribute('aria-label',item.toggle.closest('article').querySelector('h3').textContent+'のメッセージ例を'+(open?'閉じる':'開く'));
   item.script.hidden=!open;
 }
 for(const item of entries){
   item.toggle.addEventListener('click',()=>{
     stop();
     const open=item.script.hidden;
     entries.forEach(other=>setOpen(other,item===other&&open));
   });
   item.read.addEventListener('click',()=>{
     if(active===item){stop();return;}
     stop();
     document.querySelectorAll('video').forEach(movie=>movie.pause());
     item.status.textContent='';
     const clip=new SpeechSynthesisUtterance(item.script.querySelector('p').textContent);
     clip.lang='ja-JP';
     clip.voice=jpVoice();
     clip.onend=()=>done(item);
     clip.onerror=()=>{
       if(active!==item)return;
       item.status.textContent='この端末では読み上げができません。上の文章をご覧ください。';
       done(item);
     };
     active=item;item.read.textContent='読み上げを止める';
     synth.speak(clip);
   });
 }
 function jpVoice(){return synth.getVoices().find(v=>v.localService&&/^ja(-|_|$)/i.test(v.lang))||null;}
 if(synth&&window.SpeechSynthesisUtterance){
   const refresh=()=>entries.forEach(item=>item.read.hidden=!jpVoice());
   refresh();
   synth.addEventListener('voiceschanged',refresh);
   document.addEventListener('play',stop,true);
   document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
   window.addEventListener('pagehide',stop);
 }
})();

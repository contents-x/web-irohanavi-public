(()=>{
 const cast=document.getElementById('cast');
 if(!cast)return;
 const select=(s,root=cast)=>root.querySelector(s);
 const rows=Array.from(document.querySelectorAll('[data-example]'));
 const script={
  ai:['入社初日に何を確認しますか？','ポータルの「お知らせ」を開き、初日の予定と提出する書類を確認します。'],
  sora:['マニュアルはどこから探せますか？','社内ポータルの検索欄に作業名を入れましょう。手順書と説明動画を一緒に確認できます。'],
  sales:['提案の前に、どんなことを聞きますか？','お客様がいちばん時間を取られている作業を聞きます。困っている場面がわかると、見せるべき資料も絞れます。'],
  mecha:['会議室を使い終わったら？','机を拭いてから、エアコンと照明を消します。最後に忘れ物がないか見回しましょう。'],
  mini:['引き継ぎメモに何を書きますか？','「誰が」「いつまでに」「何をするか」を書きます。「佐藤さんが金曜までに見積もりを確認」のように、次の人が動ける形にしましょう。']
 };
 for(const row of rows){
  const summary=row.querySelector('.rr-qa span'),answer=summary.nextElementSibling;
  script[row.dataset.example]=[row.querySelector('.rr-qa strong').textContent.slice(1,-1),answer.textContent];
  row.addEventListener('click',()=>{
   const expanded=row.getAttribute('aria-expanded')!=='true';
   row.setAttribute('aria-expanded',String(expanded));
   summary.hidden=expanded;answer.hidden=!expanded;
  });
 }
 const stories={momotaro:['01','犬・猿・雉'],red:['02','オオカミ'],holmes:['03','ワトソン']};
 const hosts=select('[data-host]'),guests=select('[data-guest]'),fixed=select('.rr-fixed');
 const preview=select('[data-preview]'),title=select('.rr-choice span');
 const names=Object.fromEntries(Array.from(cast.querySelectorAll('[data-face]'),el=>[el.dataset.face,el.querySelector('strong').textContent]));
 let host='ai',guest='hr';
 function sync(){
   const story=stories[guest];
   hosts.hidden=!!story;
   fixed.hidden=!story;
   if(story){
    select('img',fixed).src='assets/'+story[0]+'.jpg';
    select('strong',fixed).textContent=story[1];
   }
   for(const btn of hosts.children){
    btn.disabled=btn.dataset.face===guest;
    btn.setAttribute('aria-pressed',String(btn.dataset.face===host&&!story));
   }
   for(const btn of guests.children){
    btn.disabled=!story&&btn.dataset.face===host;
    btn.setAttribute('aria-pressed',String(btn.dataset.face===guest));
   }
   title.textContent=(story?story[1]:names[host])+(guest==='none'?'（一人）':' × '+names[guest]);
   preview.textContent=story?'動画を再生する':guest==='none'?'説明の例を見る':'会話の例を見る';
   select('#rr-ask small').textContent=guest==='none'?'ナレーションを担当':story?'物語の登場人物':'質問する人';
 }
 hosts.addEventListener('click',e=>{
  const item=e.target.closest('button');
  if(item&&!item.disabled){host=item.dataset.face;sync();}
 });
 guests.addEventListener('click',e=>{
  const item=e.target.closest('button');
  if(item&&!item.disabled){
   guest=item.dataset.face;
   if(guest===host)host='ai';
   sync();
  }
 });
 const line=(id,msg)=>`<div class="rr-bubble"><div><img src="assets/roles/${id}.webp" width="74" height="74" alt=""><b>${names[id]}</b></div><p>${msg}</p></div>`;
 preview.addEventListener('click',()=>{
  if(stories[guest]){showVideo(stories[guest][0]);return;}
  const solo=guest==='none';
  const [ask,answer]=script[solo?host:guest];
  const text=solo?line(host,answer):line(host,ask)+line(guest,answer);
  const subject=solo?'一人で伝えるナレーション例':'二人で伝える対話の例';
  openModal('rr-dialog',subject,`<div class="rr-script">${text}</div>
   <div class="rr-foot"><p>選んだ配役での台本例です。登場人物や社内の手順は架空です。</p>
    <a href="contact.html?source=video" class="btn solid">動画1本の無料制作を相談する</a></div>`);
 });
 sync();
 for(const btn of document.querySelectorAll('[data-study]')){
  btn.addEventListener('click',()=>{
   openModal('rr-dialog',btn.textContent.trim(),btn.nextElementSibling.innerHTML);
   const slides=Array.from(body.querySelectorAll('.rr-steps section')),bars=Array.from(body.querySelectorAll('.rr-track i'));
   const forward=select('[data-forward]',body),back=select('[data-back]',body),pause=select('[data-pause]',body);
   let step=0,timer,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
   function update(){
    clearTimeout(timer);
    slides.forEach((slide,i)=>slide.hidden=i!==step);
    bars.forEach((bar,i)=>{bar.classList.toggle('read',i<=step);if(i===step)bar.setAttribute('aria-current','step');else bar.removeAttribute('aria-current')});
    back.disabled=step===0;
    forward.textContent=['次へ','次へ','テストへ','最初から'][step];
    pause.hidden=step===3;
    pause.textContent=paused?'再生':'一時停止';
    if(step<3&&!paused)timer=setTimeout(()=>{step++;update()},6500);
   }
   const answers=Array.from(body.querySelectorAll('[data-good]')),result=select('[role=status]',body);
   answers.forEach(a=>a.addEventListener('click',()=>{
     for(const b of answers){
      b.setAttribute('aria-pressed',String(a===b));
      b.classList.toggle('rr-right',b.dataset.good==='true');
     }
     result.querySelector('b').textContent=a.dataset.good==='true'?'正解です。':'正解は「'+answers.find(b=>b.dataset.good==='true').textContent+'」です。';
     result.hidden=false;
   }));
   forward.addEventListener('click',()=>{
    if(step===3){
     result.hidden=true;
     for(const b of answers){b.classList.remove('rr-right');b.removeAttribute('aria-pressed')}
    }
    step=(step+1)%4;update();
   });
   back.addEventListener('click',()=>{step=Math.max(0,step-1);paused=true;update()});
   pause.addEventListener('click',()=>{paused=!paused;update()});
   modal.addEventListener('close',()=>clearTimeout(timer),{once:true});
   update();
  });
 }
})();

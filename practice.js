// 本編と同じ教材を使い、トップでは領収書の場面から始める。
(()=>{
 const film=$('#practice-video');
 if(!film || !quiz)return;
 const entries=questions.map((q,i)=>({...q,subject:quizTopics[topic][i]}));
 const exercise=[...entries.slice(1),entries[0]];
 const start=$('[data-film-start]'),rewind=$('.practice-rewind');
 film.controls=false;
 start.hidden=false;
 const time=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 const mistakes=[];
 let index=0;
 function playAt(seconds){
   if(seconds!==undefined)film.currentTime=seconds;
   if(film.getBoundingClientRect().top<$('.header').offsetHeight || film.getBoundingClientRect().bottom>window.innerHeight)
     film.scrollIntoView({block:'center'});
   film.controls=true;
   start.hidden=true;
   film.play().catch(()=>film.focus({preventScroll:true}));
 }
 start.addEventListener('click',()=>playAt());
 film.addEventListener('play',()=>start.hidden=true);
 film.addEventListener('ended',()=>{film.controls=false;start.hidden=false});
 $('.practice-box').addEventListener('click',e=>{
   const cue=e.target.closest('[data-cue]');
   if(cue)playAt(+cue.dataset.cue);
 });
 function cueLabel(q){
   $('strong',rewind).textContent=index===0?'領収書をなくしたときの手順':q.subject;
   $('button',rewind).dataset.cue=q.at;
   $('span',rewind).textContent=time(q.at)+'から見直す';
 }
 function draw(){
  const q=exercise[index];
  const top=`<div class="practice-label">${icon('quiz-icon')}確認テスト<small>${q?'第'+(index+1)+'問':'結果'}</small></div>`;
  if(!q){
    const score=Math.round(100*(exercise.length-mistakes.length)/exercise.length);
    if(mistakes.length)cueLabel(mistakes[0]);
    quiz.innerHTML=`${top}<h3 tabindex="-1">正答率 <em>${score}％</em></h3>
     <div class="practice-result">${mistakes.length?'次の項目を動画で復習しましょう。'+mistakes.map(m=>`<button class="text-link" data-cue="${m.at}">${icon('play')}${m.subject}（${time(m.at)}〜）</button>`).join(''):'全問正解です。領収書をなくした場合の対応も、申請前の確認もできました。'}</div>
     <div class="practice-actions"><a class="text-link" href="column-watched.html">結果の読み方</a><button class="btn solid" data-reset>もう一度試す</button></div>`;
    return;
  }
  cueLabel(q);
  quiz.innerHTML=`${top}<h3 id="practice-topic" tabindex="-1">${q.q}</h3>
    <form aria-labelledby="practice-topic">
     <div class="practice-options" role="radiogroup" aria-labelledby="practice-topic">
      ${q.a.map((a,i)=>`<label><input type="radio" name="choice" value="${i}" required><span>${a}</span></label>`).join('')}
     </div>
     <div class="practice-actions"><small>動画内の架空の規程に基づく問題です。</small><button class="btn solid" type="submit">答え合わせをする</button></div>
    </form>`;
 }
 function reveal(el){
   el.focus({preventScroll:true});
   const b=el.getBoundingClientRect();
   if(b.top<$('.header').offsetHeight||b.bottom>window.innerHeight-6)el.scrollIntoView({block:'center'});
 }
 quiz.addEventListener('submit',e=>{
   e.preventDefault();
   const form=e.target, item=exercise[index];
   if(!item||form.dataset.checked)return;
   form.dataset.checked='true';
   const chosen=Number(new FormData(form).get('choice'));
   const ok=chosen===item.key;
   if(!ok)mistakes.push(item);
   film.pause();
   $$('input',form).forEach((radio,i)=>{
     radio.disabled=true;
     if(i===item.key)radio.parentElement.classList.add('is-right');
     else if(i===chosen)radio.parentElement.classList.add('is-wrong');
   });
   $('.practice-actions',form).outerHTML=`<div class="practice-answer" tabindex="-1">
     <strong>${ok?'正解です。':'正解は「'+item.a[item.key]+'」です。'}</strong>${item.why}
     </div><div class="practice-actions"><button class="text-link" type="button" data-cue="${item.at}">${icon('play')}${time(item.at)}から復習</button>
     <button type="button" class="btn solid" data-forward>${index+1===exercise.length?'結果を見る':'次の問題へ'}</button></div>`;
   reveal($('.practice-answer',form));
 });
 quiz.addEventListener('click',e=>{
   if(e.target.closest('[data-reset]')){mistakes.length=0;index=0}
   else if(e.target.closest('[data-forward]'))index++;
   else return;
   film.pause();
   draw();
   reveal($('h3',quiz));
 });
 draw();
})();

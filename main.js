'use strict';
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const icon = name => '<svg class="ic" aria-hidden="true"><use href="#' + name + '"/></svg>';
const play = '<span class="playdot">' + icon('play') + '</span>';
const movies = [
  {id:'01', type:'story', title:'桃太郎と学ぶ新人研修の基本', subtitle:'仕事の分担と報告・連絡・相談',length:'2:06'},
  {id:'02', type:'story', title:'赤ずきんと学ぶ不審メール対策',subtitle:'差出人を確かめる習慣',length:'2:26'},
  {id:'03', type:'story', title:'ホームズと学ぶ経費精算の決まり',subtitle:'経費の申請期限と領収書の扱い方',length:'1:46'},
  {id:'04', type:'board',title:'ホワイトボードで解説する会社紹介',subtitle:'Contents X株式会社',length:'1:46'},
  {id:'05', type:'talk',title:'対話で読み解く都税の仕組み',subtitle:'自民党様',length:'2:59'},
  {id:'06', type:'talk',title:'対話で伝える社長のメッセージ',subtitle:'金沢東工様',length:'2:45'}
];
function press(buttons, selected) {
  buttons.forEach(btn => btn.setAttribute('aria-pressed',String(btn === selected)));
}
const filterButtons = $$('[data-filter]');
filterButtons.forEach(btn=>btn.addEventListener('click',()=>{
  const filter=btn.dataset.filter;
  press(filterButtons,btn);
  $$('#videos [data-format]').forEach(card=>{card.hidden=filter!=='all' && card.dataset.format!==filter;});
}));

const modal = $('.modal'), body = $('#modal-body');
function openModal(type, title, html) {
  $('#practice-video')?.pause();
  const oldPlayer = $('video',modal);
  if(oldPlayer) oldPlayer.pause();
  modal.className='modal '+type;
  $('#dialog-title').textContent=title;
  body.innerHTML=html;
  if (!modal.open) {
    modal.showModal();
    document.documentElement.classList.add('locked');
  }
  modal.scrollTop=0;
}
function closeModal(){
  if(modal.open)modal.close();
}
$('.dismiss').addEventListener('click',closeModal);
modal.addEventListener('close',()=>{
  const player=$('video',modal);
  if(player) player.pause();
  body.replaceChildren();
  document.documentElement.classList.remove('locked');
});
modal.addEventListener('click',e=>{if(e.target===modal)closeModal();});
function showVideo(id){
  const m = movies.find(item=>item.id===id);
  if(!m) return;
  const asset='assets/'+m.id;
  openModal('movie-dialog',m.title,`<video controls playsinline preload="metadata" src="${asset}.mp4" poster="${asset}.jpg" aria-label="${m.title}"><track kind="subtitles" srclang="ja" label="日本語" src="${asset}.vtt"></video>
    <div class="player-meta"><p>${m.subtitle}</p><span>${m.length}</span></div>
    ${id==='03' && $('#quiz') && !lessonPage?'<button class="btn solid next-quiz">この動画の確認テストを受ける</button>':['01','02','03'].includes(id)?'<a class="btn solid next-lesson" href="lesson.html?video='+id+'#quiz">この動画の確認テストを受ける</a>':''}`);
  const player=$('video',body);
  document.dispatchEvent(new CustomEvent('lesson-media',{detail:{player,id}}));
  player.play().catch(()=>{ /* Native controls remain available if autoplay is declined. */ });
  $('.next-quiz',body)?.addEventListener('click',()=>{
    closeModal();
    location.hash='learning';
    $('#learning').scrollIntoView();
  });
  $('.more-movies',body)?.addEventListener('click',closeModal);
}
const screenData=[
 ['home','ホームから申請書も研修も探せます'],['search','経費で検索した結果'],['answers','解き直す設問から動画へ戻れます'],['learn','自分の必修研修と学習状況']
];
function showScreen(n){
 const [img,title]=screenData[n];
 openModal('screen-dialog',title,`<div class="screen-content"><img src="assets/screens/${img}.jpg" alt="${title}"></div><p class="screen-note">開発デモの画面です。社員名と記録は架空です。</p>`);
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(btn?.hasAttribute('data-video')) showVideo(btn.dataset.video);
  else if(btn?.hasAttribute('data-screen')) showScreen(Number(btn.dataset.screen));
});

const query=new URLSearchParams(location.search);
const lessonPage=!!$('#lesson-player');
const topic=lessonPage?(['01','02','03'].includes(query.get('video'))?query.get('video'):'01'):'03';
const quizzes={
 '01':[
  {q:'会議の資料を分担して作ります。最も具体的な頼み方はどれですか？',a:['皆さん、早めに資料を準備してください','田中さん、明日の10時までに売上表を作ってください','田中さん、なるべく早く売上表を作ってください'],key:1,why:'誰が、何を、いつまでに行うかを決めます。「なるべく早く」は人によって受け取り方が違います。',at:22},
  {q:'明日の集合場所が変わりました。誰に連絡しますか？',a:['参加する全員','変更を決めた上司だけ','近くの席の同僚だけ'],key:0,why:'決まったことや変更点は関係する全員に知らせます。動画ではキジが集合場所の変更を全員に伝えました。',at:67},
  {q:'出張の予定便が満席です。別の便なら空席があります。どうしますか？',a:['出発当日まで空席を待つ','何も言わずに予定を変える','満席だと早めに相談し、別の便も提案する'],key:2,why:'迷ったら早めに相談しましょう。困っていることと自分の案を一緒に伝えると、次の行動を決めやすくなります。',at:82}
 ],
 '02':[
  {q:'上司の名前で「大至急」と書かれたメールが届きました。まず何を確認しますか？',a:['差出人の表示名だけ','件名の緊急度','送信元のアドレスがいつものものか'],key:2,why:'表示名は変えられます。赤ずきんは、いつものアドレスと見比べて違いに気づきました。',at:27},
  {q:'不審なメールが本物かどうか、どう確かめますか？',a:['リンクを開いて画面を確認する','社内窓口に報告し、以前から知っている番号に電話する','添付ファイルを開いて内容を確認する'],key:1,why:'リンクや添付ファイルは開かず、まず社内の窓口へ。本人に確かめるときは、前から知っている番号を使います。',at:52},
  {q:'不審なリンクを押してしまいました。次に何をしますか？',a:['すぐに会社の決めた窓口へ報告する','メールを消して様子を見る','何か異常が出るまで待つ'],key:0,why:'押してしまったときも、すぐに報告します。早く知らせるほど、会社が対処しやすくなります。',at:112}
 ],
 '03':[
  {q:'経費は、使った日からいつまでに申請しますか？',a:['7日以内','30日以内','60日以内'],key:1,why:'動画の規程第3条では、使った日から30日以内です。ため込まず、その週のうちに申請すると安心です。',at:13},
  {q:'領収書をなくしたら、どうしますか？',a:['金額だけを口頭で伝える','何も添付せず申請する','支払証明書を書き、上司の確認を受ける'],key:2,why:'第5条では、支払証明書に日付や金額、支払先などを書き、上司に確認してもらいます。',at:31},
  {q:'支払証明書に残す内容として、最も適切なのはどれですか？',a:['会計をした日付、金額、支払先','会計をした曜日だけ','領収書をなくした理由だけ'],key:0,why:'あとから取引の内容を確認できるよう、日付や金額、支払先などを記録します。',at:31},
  {q:'取引先との会食で2万円かかりそうです。必要な手続きは？',a:['事前に上司の承認を得る','会食後に上司へ連絡する','領収書をもらえば承認は不要'],key:0,why:'第7条では、1万円以上の支出は事前の承認が必要です。金額がわかった時点で上司に相談しましょう。',at:56}
]};
const quizTopics={
  '01':['仕事の頼み方','変更時の連絡先','早めの相談'],
  '02':['送信元の確認','本人への確認方法','誤って開いた時の報告'],
  '03':['申請期限','領収書の紛失','支払証明書の記入','事前承認']
};
const questions=quizzes[topic];
const quiz=$('#quiz');
if(quiz && !$('#practice-video')){
let answers=[];
function renderQuiz(){
  const i=answers.length;
  quiz.style.setProperty("--progress", Math.min(100, (i+1)/questions.length*100)+"%");
  if(i===questions.length){
    const missed=questions.flatMap((q,k)=>answers[k]===q.key?[]:[k]);
    const score=Math.round(100*(1-missed.length/questions.length));

    quiz.innerHTML=`<div class="quiz-label">${icon('quiz-icon')}確認テストの結果</div>
      <h3>正答率 <em>${score}％</em>　${missed.length?'間違えたところを復習しましょう':'全問正解です！'}</h3>
      <div class="review">${questions.map((q,k)=>`<p><b class="${missed.includes(k)?'needs-replay':''}">${missed.includes(k)?'要復習':'正解'}　${quizTopics[topic][k]}</b>${missed.includes(k)?`<button class="text-link replay" data-replay="${q.at}">${play}動画で復習</button>`:''}</p>`).join('')}</div>
      <button class="btn solid" data-restart>もう一度試す</button><a class="text-link result-link" href="column-watched.html">テスト結果の読み方</a>`;
    if(!isQuizDemo)document.dispatchEvent(new CustomEvent('score-ready',{detail:{topic,missed}}));
    return;
  }
  const item=questions[i];
  quiz.innerHTML=`<div class="quiz-label">${icon('quiz-icon')} 確認テスト <span>第${i+1}問</span></div><h3>${item.q}</h3>
    <div class="choices">${item.a.map((choice,k)=>`<button data-answer="${k}"><b>${k+1}</b>${choice}</button>`).join('')}</div>
    <p class="sample-caution">${topic==='03'?'動画内の架空の規程に基づく問題です。':'動画の内容をもとにした確認問題です。'}</p>`;
}
quiz.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  if(btn.hasAttribute('data-restart')||btn.hasAttribute('data-next')){
    if(btn.hasAttribute('data-restart')) answers=[];
    renderQuiz();
    $('button',quiz).focus({preventScroll:true});
    return;
  }
  if(btn.hasAttribute('data-replay')){
    const video=$('#lesson-player');
    if(!video){
      showVideo(topic);
      $('video',body).currentTime=Number(btn.dataset.replay);
      return;
    }
    video.currentTime=Number(btn.dataset.replay);
    video.scrollIntoView({block:'center'});
    video.play().catch(()=>video.focus());
    return;
  }
  if(!btn.hasAttribute('data-answer')||btn.disabled)return;
  showExplanation(Number(btn.dataset.answer));
  $('[data-next]',quiz).focus({preventScroll:true});
});
function showExplanation(n){
  const q=questions[answers.length];
  answers.push(n);
  const correct=q.key===n;
  $$('.choices button',quiz).forEach((b,j)=>{
    b.disabled=true;
    if(j===q.key)b.className='right';
    else if(j===n)b.className='wrong';
  });
  $('.sample-caution',quiz).remove();
  quiz.insertAdjacentHTML('beforeend',`<div class="explain"><strong>${correct?'正解です！':'正解は'+(q.key+1)+'番です。'}</strong>${q.why}</div>${lessonPage?'<button class="text-link replay" data-replay="'+(q.at||0)+'">'+play+(q.at?'該当箇所を見直す':'動画を最初から見る')+'</button>':''}<button class="btn solid" data-next>${answers.length===questions.length?'結果を見る':'次の問題へ'}</button>`);
}
function previewQuiz(state){
  answers=state==='result'?questions.map((q,k)=>k===1?(q.key+1)%q.a.length:q.key):[];
  renderQuiz();
  if(state==='answer')showExplanation(1);
}
const previewSection=document.documentElement.dataset.preview;
const isQuizDemo=previewSection==='quiz'||(location.hash==='#learning'&&new URLSearchParams(location.search).has('design'));
previewQuiz(isQuizDemo?new URLSearchParams(location.search).get('state'):null);
if(lessonPage)document.addEventListener('retake-quiz',()=>{
  answers=[];
  renderQuiz();
  location.hash='quiz';
  quiz.scrollIntoView({block:'start'});
  $('button',quiz).focus({preventScroll:true});
});
if(previewSection==='quiz'){
  window.addEventListener('message', e=>{
    if(e.origin===location.origin && e.source===parent && e.data?.type==='test-view')previewQuiz(e.data.state);
  });
}

}
const menu=$('.menu'),nav=$('#nav');
function toggleMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'メニューを閉じる':'メニューを開く');
  $('use',menu).setAttribute('href',open?'#close':'#lines');
  nav.classList.toggle('open',open);
  if(open)nav.querySelector('a[href]')?.focus({preventScroll:true});
}
menu.addEventListener('click',()=>toggleMenu(!nav.classList.contains('open')));
document.addEventListener('focusin',e=>{
  if(nav.classList.contains('open')&&!nav.contains(e.target)&&!menu.contains(e.target))toggleMenu(false);
});
document.addEventListener('click',e=>{
  if(nav.classList.contains('open')&&!e.target.closest('.menu'))toggleMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus();}
});
window.matchMedia('(max-width: 1140px)').addEventListener('change',()=>toggleMenu(false));
const header=$('.header');


function highlight(){
  header.classList.toggle('scrolled',window.scrollY>8);
}
window.addEventListener('scroll',highlight,{passive:true});
highlight();

// Links shared before the portal update used sections on the home page.
if (document.querySelector('main .hero #title')) {
  const legacySections = new Map([
    ['#problems','portal.html#research'], ['#law','scenes.html?scene=rules#situations'],
    ['#example','movies.html'], ['#admin','features.html#learning'],
    ['#scenes','scenes.html'], ['#builder','pricing.html#estimate'],
    ['#start','flow.html'], ['#company','company.html']
  ]);
  function followOldLink() {
    const next = legacySections.get(location.hash);
    if (!next) return;
    const dest = new URL(next,location.href);
    for (const [name,value] of new URLSearchParams(location.search)) {
      if (!dest.searchParams.has(name)) dest.searchParams.append(name,value);
    }
    location.replace(dest.href);
  }
  followOldLink();
  window.addEventListener('hashchange',followOldLink);
}

// 申込までの同一タブ内の経路。閲覧したURLのクエリや個人情報は保存しない。
(()=>{
  if(!['https://irohanavi.jp','https://www.irohanavi.jp'].includes(location.origin))return;
  const key='iroha-entry-v1', q=new URLSearchParams(location.search);
  const clean=p=>typeof p==='string'&&/^\/(?:[a-z0-9-]+\.html)?$/.test(p)?p:null;
  const tag=v=>typeof v==='string'&&/^[a-zA-Z0-9_.-]{1,64}$/.test(v)?v:null;
  const link=document.getElementById('inquiry-link');
  let via,prev={};
  try{if(document.referrer)via=new URL(document.referrer)}catch{}
  try{prev=JSON.parse(sessionStorage.getItem(key))||{}}catch{}
  const internal=via&&via.origin===location.origin;
  const outside=via&&!internal;
  const path=clean(location.pathname);
  const ttl=Date.now()-Number(prev.time);
  if(outside||q.has('utm_source')||!Number.isFinite(ttl)||ttl<0||ttl>1800000)prev={};
  const first=clean(prev.entry)||(internal&&clean(via.pathname))||path;
  const host=outside?via.hostname.replace(/^www\./,''):'';
  const known=['google.com','google.co.jp','bing.com','search.yahoo.co.jp','chatgpt.com','chat.openai.com','gemini.google.com','perplexity.ai','claude.ai','copilot.microsoft.com','contentsx.jp'];
  const entry={time:Date.now(),entry:first,from:path};
  for(const k of ['utm_source','utm_medium','utm_campaign']) entry[k]=tag(q.get(k))||tag(prev[k]);
  if(!entry.utm_source&&known.includes(host))entry.utm_source=host;
  if(!link){try{sessionStorage.setItem(key,JSON.stringify(entry))}catch{} return}
  const to=new URL('https://contentsx.jp/irohanavi-contact.html');
  const source=q.get('source');
  if(['contact','video','trial','meeting','estimate','document'].includes(source))to.searchParams.set('source',source);
  if(source==='estimate')for(const k of ['people','months','files']){
    const v=q.get(k);
    if(v!==null&&/^\d{1,6}$/.test(v))to.searchParams.set(k,v);
  }
  const info=new URLSearchParams();
  const from=(internal&&clean(via.pathname))||clean(prev.from);
  if(first)info.set('entry',first);
  if(from)info.set('from',from);
  for(const k of ['utm_source','utm_medium','utm_campaign'])if(entry[k])info.set(k,entry[k]);
  to.hash=info.toString();
  link.href=to.href;
  location.replace(to.href);
})();

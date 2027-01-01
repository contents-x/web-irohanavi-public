'use strict';
const replaceQuery=(key,val)=>{
  const url=new URL(location.href);
  if(val)url.searchParams.set(key,val);else url.searchParams.delete(key);
  history.replaceState(null,'',url);
};
$$('[data-print]').forEach(btn=>btn.addEventListener('click',()=>window.print()));
if($('.scenario')){
  const buttons=$$('[data-scene]');
  const activate=(btn,update=true)=>{
    press(buttons,btn);
    $$('.scenario').forEach(s=>s.hidden=s.id!=='scene-'+btn.dataset.scene);
    if(update)replaceQuery('scene',btn.dataset.scene);
  };
  buttons.forEach(b=>b.addEventListener('click',()=>activate(b)));
  activate(buttons.find(btn=>btn.dataset.scene===query.get('scene'))||buttons[0],false);
}
if($('#people')){
  const people=$('#people'),range=$('#slider'),months=$('#months'),qty=$('#exports'),target=$('#breakdown'),go=$('.estimate-link');
  const jpy=x=>x.toLocaleString('ja-JP')+'円';
  const p=Number(query.get('people'));
  if(Number.isInteger(p)&&p>=1&&p<=999999)people.value=p;
  if(query.get('months')==='6')months.value='6';
  const rates=$$('[data-max][data-cost]');
  const fileCount=query.get('files');
  if(fileCount!==null && /^\d+$/.test(fileCount) && +fileCount>=+qty.min && +fileCount<=+qty.max)qty.value=fileCount;
  const refresh=(update=true)=>{
    const users=Number(people.value),duration=Number(months.value),files=Number(qty.value);
    const invalid=[people,months,qty].find(el=>!el.validity.valid);
    go.href='contact.html?source=estimate';
    $('.print-link').hidden=!!invalid||users>500;
    if(invalid){
      target.innerHTML=`<h3>入力をご確認ください</h3><p>${invalid===people?'ご利用人数は1名以上、999,999名以下':'動画の本数は0〜9,999本'}の整数で入力してください。</p>`;return;
    }
    range.value=Math.min(users,500);
    const path=new URL(location.href);
    path.searchParams.set('people',users);
    path.searchParams.set('months',duration);
    path.searchParams.set('files',files);
    if(update)history.replaceState(null,'',path);
    const tier=rates.find(el=>Number(el.dataset.max)>=users);
    rates.forEach(el=>el.classList.toggle('selected',el===tier));
    go.href+=`&people=${users}&months=${duration}&files=${files}`;
    if(!tier){
      target.innerHTML=`<h3>${users.toLocaleString('ja-JP')}名でご利用の場合</h3><p>501名以上は個別にお見積もりします。人数や使い方をお聞かせください。</p>`;return;
    }
    const monthly=Math.round(Number(tier.dataset.cost)*(duration===6?1.15:1)),total=98000+monthly*duration+files*4800;
    target.innerHTML=`<h3>${users}名で${duration}か月ご利用の場合</h3>
     <p class="calc-total"><strong>${total.toLocaleString('ja-JP')}</strong>円<span>（税抜）</span></p>
     <p class="ih-each">1人あたり月額 約${jpy(Math.round(monthly/users/10)*10)}${duration===6?'（月額15％増）':''}</p>\n     <dl><div><dt>初期費用</dt><dd>98,000円</dd></div>
     <div><dt>月額${jpy(monthly)} × ${duration}か月</dt><dd>${jpy(monthly*duration)}</dd></div>
     <div><dt>動画の持ち出し ${files}本</dt><dd>${jpy(files*4800)}</dd></div></dl>`;
  };
  range.addEventListener('input',()=>{people.value=range.value;refresh()});
  [people,months,qty].forEach(el=>el.addEventListener('input',refresh));
  refresh(false);
}
if($('#prepare .checklist')){
  const checks=$$('.checklist input');
  const show=()=>{
    const n=checks.filter(c=>c.checked).length;
    $('#checked-count').textContent=n;
    $('#check-fill').style.width=n*20+'%';
    $('#clear-prep').disabled=n===0;
    try{sessionStorage.setItem('iroha-checks',checks.map(c=>c.checked?'1':'0').join(''))}catch{}
  };
  try{const saved=sessionStorage.getItem('iroha-checks');if(saved)checks.forEach((c,i)=>c.checked=saved[i]==='1')}catch{}
  checks.forEach(c=>c.addEventListener('change',show));
  $('#clear-prep').addEventListener('click',()=>{checks.forEach(c=>c.checked=false);show()});
  show();
}
if($('#faq-search')){
  const search=$('#faq-search'),categories=$$('[data-category]');
  const normalize=v=>v.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
  const filterFaq=()=>{
    const chosen=categories.find(b=>b.getAttribute('aria-pressed')==='true').dataset.category;
    const words=search.value.trim().split(/\s+/).map(normalize);
    let n=0;
    $$('[data-group]').forEach(section=>{
       let count=0;
       $$('details',section).forEach(d=>{
         d.hidden=(chosen!=='all'&&section.dataset.group!==chosen)||!words.every(w=>normalize(d.textContent).includes(w));
         if(!d.hidden)count++;
       });
       section.hidden=count===0;
       n+=count;
    });
    $('#empty').hidden=n!==0;
    $('#hits').textContent=n+'件の質問';
  };
  const choose=b=>{press(categories,b);replaceQuery('category',b.dataset.category==='all'?'':b.dataset.category);filterFaq()};
  categories.forEach(b=>b.addEventListener('click',()=>choose(b)));
  $('#search-clear').addEventListener('click',()=>{search.value='';choose(categories[0]);search.focus()});
  search.addEventListener('input',filterFaq);
  choose(categories.find(b=>b.dataset.category===query.get('category'))||categories[0]);
  const showAnswer=()=>{
    const answer=document.getElementById(location.hash.slice(1));
    if(!answer?.matches('#faq-groups details'))return;
    if(answer.hidden){search.value='';choose(categories[0])}
    answer.open=true;
    requestAnimationFrame(()=>answer.scrollIntoView({block:'start'}));
  };
  window.addEventListener('hashchange',showAnswer);
  showAnswer();
}

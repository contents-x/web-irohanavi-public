'use strict';
const replaceQuery=(key,val)=>{
  const url=new URL(location.href);
  if(val)url.searchParams.set(key,val);else url.searchParams.delete(key);
  try{history.replaceState(history.state,'',url)}catch{}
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
  const workInputs=['cases','time','upkeep','wage'].map(name=>$('#hours-'+name));
  const rangeText=['月に減らせる件数は0〜99,999件','1件の対応時間は1〜1,440分','更新・点検は月0〜99,999分','時間単価は1〜999,999円'];
  const put=(key,text)=>{$('#hours-'+key).textContent=text};
  const showHours=(users,duration,files,total)=>{
    const bad=workInputs.findIndex(field=>!field.validity.valid);
    put('scope',total?users+'名・'+duration+'か月・動画持ち出し'+files+'本':'利用条件をご確認ください');
    $('#hours-error').hidden=!!total&&bad<0;
    $('#hours-calculated').hidden=!total||bad>=0;
    if(!total||bad>=0){
      put('error',!total?(users>500?'501名以上は個別見積もりのため、費用との比較には対応していません。':'料金試算の人数と持ち出し本数を正しく入力してください。'):rangeText[bad]+'の範囲で整数を入力してください。');
      return;
    }
    const [count,minutes,upkeep,wage]=workInputs.map(el=>Number(el.value));
    // 分と円の整数で計算し、切り上げは件数を表示する直前に一度だけ行う。
    const threshold=Math.ceil((60*total+duration*upkeep*wage)/(duration*wage*minutes));
    const net=count*minutes-upkeep;
    const hours=Math.floor(Math.abs(net)/60),mins=Math.abs(net)%60;
    const scaled=net*wage*duration;
    const diff=scaled-60*total;
    put('target',threshold.toLocaleString('ja-JP'));
    put('net',(net<0?'−':'')+(hours?hours.toLocaleString('ja-JP')+'時間':'')+(mins||!hours?mins+'分':''));
    put('value',jpy(Math.round(scaled/60)||0));
    put('cost',jpy(total));
    const gap=Math.abs(diff)<60?'1円未満':jpy(Math.round(Math.abs(diff)/60));
    put('outcome',diff===0?'時間の換算額と利用費が同額です。':
      diff>0?'時間の換算額が利用費を'+gap+'上回ります。':
      (net<0?'更新にかかる時間のほうが長くなります。':'')+'利用費に届くまで、月にあと'+(threshold-count).toLocaleString('ja-JP')+'件分の対応時間が目安です。');
  };
  $('#hours-live').hidden=false;
  workInputs.forEach(el=>el.addEventListener('input',()=>refresh(false)));
  $('#hours-reset').addEventListener('click',()=>{
    workInputs.forEach(el=>el.value=el.defaultValue);
    refresh(false);
  });
  let saveTimer;
  const refresh=(update=true)=>{
    if(update)clearTimeout(saveTimer);
    const users=Number(people.value),duration=Number(months.value),files=Number(qty.value);
    const invalid=[people,months,qty].find(el=>!el.validity.valid);
    go.hidden=!!invalid;
    if(invalid)go.removeAttribute('href');
    else go.href='contact.html?source=estimate';
    $('.print-link').hidden=!!invalid||users>500;
    if(invalid){
      rates.forEach(el=>el.classList.remove('selected'));
      showHours(0,0,0,0);
      target.innerHTML=`<h3>入力をご確認ください</h3><p>${invalid===people?'ご利用人数は1名以上、999,999名以下':'動画の本数は0〜9,999本'}の整数で入力してください。</p>`;return;
    }
    range.value=Math.min(users,500);
    const path=new URL(location.href);
    path.searchParams.set('people',users);
    path.searchParams.set('months',duration);
    path.searchParams.set('files',files);
    if(update){
      const save=()=>{try{history.replaceState(history.state,'',path)}catch{}};
      if(update==='now')save();else saveTimer=setTimeout(save,220);
    }
    const tier=rates.find(el=>Number(el.dataset.max)>=users);
    rates.forEach(el=>el.classList.toggle('selected',el===tier));
    go.href+=`&people=${users}&months=${duration}&files=${files}`;
    if(!tier){
      showHours(users,duration,files,0);
      target.innerHTML=`<h3>${users.toLocaleString('ja-JP')}名でご利用の場合</h3><p>501名以上は個別にお見積もりします。人数や使い方をお聞かせください。</p>`;return;
    }
    const monthly=Math.round(Number(tier.dataset.cost)*(duration===6?1.15:1)),total=98000+monthly*duration+files*4800;
    showHours(users,duration,files,total);
    target.innerHTML=`<h3>${users}名で${duration}か月ご利用の場合</h3>
     <p class="calc-total"><strong>${total.toLocaleString('ja-JP')}</strong>円<span>（税抜）</span></p>
     <p class="ih-each">1人あたり月額 約${jpy(Math.round(monthly/users/10)*10)}${duration===6?'（月額15％増）':''}</p>\n     <dl><div><dt>初期費用</dt><dd>98,000円</dd></div>
     <div><dt>月額${jpy(monthly)} × ${duration}か月</dt><dd>${jpy(monthly*duration)}</dd></div>
     <div><dt>動画の持ち出し ${files}本</dt><dd>${jpy(files*4800)}</dd></div></dl>`;
  };
  range.addEventListener('input',()=>{people.value=range.value;refresh()});
  [people,months,qty].forEach(el=>el.addEventListener('input',()=>refresh()));
  [range,people,months,qty].forEach(el=>el.addEventListener('change',()=>refresh('now')));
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

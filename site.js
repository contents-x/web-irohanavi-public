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

if($('#contact-form')){
 const topics={
  "video": {
    "label":"動画1本の無料制作のお申し込み",
    "title":"動画1本の無料制作",
    "lead":"お手元の資料をもとに、社員向けの動画を1本無料で制作します。まずは、どんな場面を誰に伝えたいかお聞かせください。資料の添付は不要です。",
    "submit":"無料制作を申し込む",
    "placeholder":"例　出張後に領収書の添付漏れが多いので、新入社員に申請の手順を伝えたいです。",
    "next":["ご希望のテーマと対象者をお知らせください","担当者からメールでご連絡します","元の資料の受け渡し方法や制作内容を打ち合わせ、動画を1本制作します"],
    "thanks":"無料制作のお申し込みを受け付けました。",
    "thanksNote":"担当者からメールでご連絡します。"
  },
  "meeting": {
    "label": "オンライン相談のご予約",
    "title": "オンライン相談",
    "lead": "社内資料の共有や研修の進め方、社員ごとの記録の見方について、30分のオンライン相談でお話しします。",
    "submit": "オンライン相談を申し込む",
    "placeholder": "ご希望の日時の候補や、情報共有・研修でお困りのことをご記入ください。",
    "next": [
      "このフォームでお申し込み",
      "担当者から、日時の候補をメールでお送りします",
      "30分のオンライン相談で、ご利用方法をご案内"
    ],
    "thanks": "お申し込みありがとうございます。",
    "thanksNote": "担当者から、3営業日以内に日時の候補をお送りします。"
  },
  "document": {
    "label": "資料のご請求",
    "title": "資料のご請求",
    "lead": "イロハナビでできること、料金、始めるまでの流れをまとめた資料をお送りします。社内で回して検討したい方に。",
    "submit": "資料を請求する",
    "placeholder": "ご質問などがあればご記入ください。",
    "next": [
      "このフォームでご請求",
      "担当者から、資料をメールでお送りします",
      "ご不明な点は、いつでもご相談ください"
    ],
    "thanks": "ご請求ありがとうございます。",
    "thanksNote": "3営業日以内に、資料をメールでお送りします。"
  },
  "contact": {
    "label": "そのほかのお問い合わせ",
    "title": "お問い合わせ",
    "lead": "イロハナビについてのご質問やご相談を承ります。",
    "submit": "送信する",
    "placeholder": "お問い合わせの内容をご記入ください。",
    "next": [
      "このフォームで送信",
      "担当者から、3営業日以内にご連絡します"
    ],
    "thanks": "お問い合わせありがとうございます。",
    "thanksNote": "3営業日以内にご連絡します。"
  }
};
const form=$('#contact-form'),confirmation=$('#confirm-form'),real=['irohanavi.jp','www.irohanavi.jp'].includes(location.hostname)&&location.protocol==='https:';
 const source=query.get('source'),initial=['video','meeting','document'].includes(source)?source:source==='estimate'?'meeting':source==='trial'?'video':'contact';
 const current=()=>form.elements.topic.value;
 const take=()=>{
    const fd=new FormData(form);
    return Object.fromEntries(Array.from(fd,([k,v])=>[k,String(v).trim()]));
 };
 const apply=()=>{
   const id=current(),t=topics[id];
   $('#contact-title').textContent=source==='estimate'&&id==='meeting'?'お見積もりのご相談':t.title;
   $('#contact-lead').textContent=source==='estimate'&&id==='meeting'?'ご利用人数と期間、希望する運用方法をお聞かせください。ご希望に合わせてお見積もりします。':t.lead;
   $('#contact-next').innerHTML=t.next.map(s=>`<li>${s}</li>`).join('');
   form.elements.message.placeholder=t.placeholder;
   $('#send-form').textContent=t.submit;
   const intent=source==='estimate'&&id==='meeting'?'estimate':id;
   if (new URL(location.href).searchParams.get('source')!==intent) replaceQuery('source',intent);
   document.title=t.title+'｜イロハナビ';
 };
 if(!real)$('#preview-notice').hidden=false;
 if(source==='estimate'){
   Object.assign(topics.meeting,{title:'お見積もりのご相談',label:'お見積もりのご相談',submit:'見積もりを依頼する',placeholder:'利用人数・期間やご希望をお書きください。',next:['このフォームからご相談','担当者がご利用条件を確認','ご希望に合わせてお見積もりをご案内']});
   const option=$('input[value="meeting"]',form).nextElementSibling;
   $('b',option).textContent='見積もり相談';
   $('small',option).textContent='利用人数・期間から試算';
 }
 form.elements.topic.value=initial;
 form.addEventListener('change',e=>{if(e.target.name==='topic')apply()});
 apply();
 const users=Number(query.get('people')),months=Number(query.get('months')),files=Number(query.get('files'));
 if(source==='estimate'&&Number.isInteger(users)&&users>0&&users<=999999&&Number.isInteger(months)&&[6,12].includes(months)&&Number.isInteger(files)&&files>=0&&files<=9999){
   form.elements.message.value=`以下の条件で見積もりを希望します。\nご利用人数　${users.toLocaleString('ja-JP')}名\nご利用期間　${months}か月\n動画の持ち出し　${files}本`;
 }
 const showForm=()=>{confirmation.hidden=true;form.hidden=false;form.scrollIntoView({block:'start'});$('input:checked',form).focus({preventScroll:true})};
 $('#edit-form').addEventListener('click',showForm);
 $$('.form-field input[required]',form).forEach(el=>el.addEventListener('input',()=>el.setCustomValidity(el.value.trim()?'':'入力してください。')));
 form.addEventListener('submit',event=>{
   event.preventDefault();
   if(!form.reportValidity())return;
   const data=take();
   if(data.website)return;
   $('#confirm-list').replaceChildren();
   for(const [k,v] of Object.entries({topic:'ご用件',company:'会社名',department:'部署',fullName:'お名前',email:'メールアドレス',phone:'電話番号',size:'従業員数',message:'お問い合わせ内容'})){
     const row=document.createElement('div');
     const dt=document.createElement('dt'),dd=document.createElement('dd');
     dt.textContent=v;dd.textContent=k==='topic'?topics[data.topic].label:data[k]||'未入力';
     row.append(dt,dd);$('#confirm-list').append(row);
   }
   form.hidden=true;confirmation.hidden=false;
   $('#confirm-note').textContent=real?'内容にお間違いがないかご確認ください。':'プレビューのため、入力した内容は送信されません。';
   $('#send-form').hidden=!real;
   confirmation.focus({preventScroll:true});confirmation.scrollIntoView({block:'start'});
 });
 $('.form-submit').textContent='入力内容を確認する';
 $('.form-submit').disabled=false;
 $('#send-form').addEventListener('click',async e=>{
   if(!real||e.currentTarget.disabled||confirmation.hidden||!form.checkValidity())return;
   const data=take(),button=e.currentTarget;
   if(data.website||data.consent!=='yes')return;
   const lines=['[ご用件] '+topics[data.topic].label];
   if(data.size)lines.push('[従業員数] '+data.size);
   if(data.phone)lines.push('[電話番号] '+data.phone);
   const tags=['[イロハナビ経由のお問い合わせ]'];
   const tracking=new URLSearchParams(location.search);
   for(const key of ['source','utm_source','utm_medium','utm_campaign'])if(tracking.has(key))tags.push(key+' '+tracking.get(key).slice(0,80));
   const payload={fields:Object.entries({company:data.company,busyo:data.department,lastname:data.fullName,firstname:data.fullName,email:data.email,message:lines.join('\n')+'\n\n'+data.message+'\n\n---\n'+tags.join('\n')}).map(([name,value])=>({name,value})),context:{pageUri:location.href,pageName:'イロハナビ - '+topics[data.topic].label}};
   button.disabled=true;$('#edit-form').disabled=true;
   $('#confirm-note').textContent='送信中です。';
   try{
     const r=await fetch('https://api.hsforms.com/submissions/v3/integration/submit/48367061/b6da14d0-d60d-4357-89fc-0015ed32b704',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
     if(!r.ok)throw new Error();
     confirmation.hidden=true;
     $('#sent h2').textContent=topics[data.topic].thanks;$('#sent p').textContent=topics[data.topic].thanksNote;
     $('#sent').hidden=false;$('#sent').focus();form.reset();
   }catch{
     $('#confirm-note').textContent='送信できませんでした。再度お試しいただくか、メールまたは電話でご連絡ください。';
     button.disabled=false;$('#edit-form').disabled=false;
   }
 });

}

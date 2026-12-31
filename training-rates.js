'use strict';
(() => {
 const inputs = Array.from(document.querySelectorAll('.ins-fields input'));
 const byId = id => document.getElementById(id);
 const out = byId('lab-out'), error = byId('lab-error');
 const labels = ['対象者','視聴開始','視聴完了','受験','合格'];
 const names = ['未視聴','視聴途中','視聴完了・未受験','受験済み・未合格'];
 const tips = ['研修の案内が届いたか、動画を開けるかを確認します。','再生を止めた場面や受講時間を確認します。','テストの入口と締め切りを伝えます。','間違えた設問に対応する解説を案内します。'];
 const calc = (a,b) => b===0?'算出不可':Math.round(a*1000/b)/10+'%';
 const show = () => {
   const values = inputs.map(x => x.valueAsNumber);
   inputs.forEach(x=>x.removeAttribute('aria-invalid'));
   for (let i=0;i<values.length;i++) {
     const n=values[i], min=i?0:1;
     let msg='';
     if(!Number.isInteger(n)||n<min||n>999999)msg=labels[i]+'の人数は'+min+'〜999999の整数を入力してください。';
     else if(i && n>values[i-1])msg=labels[i]+'の人数は、'+labels[i-1]+'の人数以下にしてください。';
     if(msg){
       inputs[i].setAttribute('aria-invalid','true');
       error.textContent=msg;error.hidden=false;out.hidden=true;return;
     }
   }
   error.hidden=true;out.hidden=false;
   const [total,started,finished,tested,passed]=values;
   const numbers=[total-started,started-finished,finished-tested,tested-passed,passed];
   const rates=[[finished,total],[passed,tested],[passed,total]];
   out.querySelectorAll('dd').forEach((dd,i)=>{
     const [a,b]=rates[i];dd.querySelector('small').textContent=a+' / '+b+'名';
     dd.querySelector('b').textContent=calc(a,b);
   });
   out.querySelectorAll('.ins-strip i').forEach((e,i)=>e.style.flexGrow=numbers[i]);
   out.querySelectorAll('li b').forEach((e,i)=>e.textContent=numbers[i]+'名');
   const j=numbers.indexOf(Math.max(...numbers.slice(0,4)));
   byId('lab-summary').textContent='対象'+total+'名中、視聴完了'+finished+'名、受験'+tested+'名、合格'+passed+'名です。'+
    (passed===total?'全員が合格しました。次は実務でも判断できるかを確かめましょう。':names[j]+'の'+numbers[j]+'名には、'+tips[j]);
 };
 inputs.forEach(input=>input.addEventListener('input',show));
 byId('lab-reset').hidden=byId('lab-print').hidden=false;
 byId('lab-reset').addEventListener('click',()=>{inputs.forEach(x=>x.value=x.defaultValue);show();inputs[0].focus()});
 byId('lab-print').addEventListener('click',()=>window.print());
 show();
})();

'use strict';
(() => {
 const byId = id => document.getElementById(id);
 const counts = ['assigned','started','finished','tested','passed'].map(byId);
 const goal = byId('goal-rate');
 const inputs = [...counts,goal];
 const out = byId('lab-out'), error = byId('lab-error');
 const table = byId('formula-table'), note = byId('formula-error');
 const labels = ['対象者','視聴開始','視聴完了','受験','合格'];
 const names = ['未視聴','視聴途中','視聴完了・未受験','受験済み・未合格'];
 const tips = ['研修の案内が届いたか、動画を開けるかを確認します。','再生を止めた場面や受講時間を確認します。','テストの入口と締め切りを伝えます。','間違えた設問に対応する解説を案内します。'];
 const calc = (a,b) => {
   if(!b)return '算出不可';
   const tenths=Math.round(a*1000/b);
   if(tenths===0 && a>0)return '0.1%未満';
   if(tenths===1000 && a<b)return '99.9%超';
   return tenths/10+'%';
 };
 function showGoal(total,finished,passed) {
   const rate=goal.valueAsNumber;
   const result=byId('goal-result'), next=byId('goal-next');
   if(!Number.isInteger(rate)||rate<1||rate>100){
     goal.setAttribute('aria-invalid','true');
     goal.setAttribute('aria-describedby','goal-result');
     result.textContent='目標修了率は1〜100の整数で入力してください。';
     next.textContent='';
     return;
   }
   const needed=Math.ceil(total*rate/100);
   const gap=needed-passed;
   const more=needed-finished;
   if(gap<=0){
     result.textContent='目標'+rate+'％に必要な'+needed+'名に達しました。';
     next.textContent=passed===total?'':'全員の修了まで、あと'+(total-passed)+'名です。';
     return;
   }
   result.textContent='目標'+rate+'％には'+needed+'名の合格が必要です。あと'+gap+'名です。';
   if(finished===0){
     next.textContent='まだ動画を最後まで見た人がいません。まず視聴できる時間を確認します。';
   }else if(more>0){
     next.textContent='視聴を終えた'+finished+'名が全員合格しても、未視聴・視聴途中のうち少なくとも'+more+'名が最後まで見て合格する必要があります。';
   }else{
     next.textContent='視聴を終えて合格していない'+(finished-passed)+'名のうち、'+gap+'名が合格すると目標に届きます。';
   }
 }
 const show = () => {
   const values = counts.map(x => x.valueAsNumber);
   inputs.forEach(x=>{
     x.removeAttribute('aria-invalid');
     x.removeAttribute('aria-describedby');
   });
   for (let i=0;i<values.length;i++) {
     const n=values[i], min=i?0:1;
     let msg='';
     if(!Number.isInteger(n)||n<min||n>999999)msg=labels[i]+'の人数は'+min+'〜999999の整数を入力してください。';
     else if(i && n>values[i-1])msg=labels[i]+'の人数は、'+labels[i-1]+'の人数以下にしてください。';
     if(msg){
       counts[i].setAttribute('aria-invalid','true');
       counts[i].setAttribute('aria-describedby','lab-error');
       error.textContent=msg;error.hidden=false;out.hidden=true;
       table.hidden=true;note.hidden=false;
       return;
     }
   }
   error.hidden=true;out.hidden=false;table.hidden=false;note.hidden=true;
   const [total,started,finished,tested,passed]=values;
   const numbers=[total-started,started-finished,finished-tested,tested-passed,passed];
   const rates=[
     ['開始',started,'対象',total],
     ['完了',finished,'対象',total],
     ['受験',tested,'完了',finished],
     ['合格',passed,'受験',tested],
     ['合格',passed,'対象',total]
   ];
   table.querySelectorAll('tbody tr').forEach((tr,i)=>{
     const [numerator,a,denominator,b]=rates[i];
     tr.cells[1].textContent=numerator+a+'名 ÷ '+denominator+b+'名';
     tr.cells[2].textContent=calc(a,b);
   });
   out.querySelectorAll('dd').forEach((dd,i)=>{
     const [,a,,b]=rates[[1,3,4][i]];
     dd.querySelector('small').textContent=a+' / '+b+'名';
     dd.querySelector('b').textContent=calc(a,b);
   });
   out.querySelectorAll('.ins-strip i').forEach((e,i)=>e.style.flexGrow=numbers[i]);
   out.querySelectorAll('li b').forEach((e,i)=>e.textContent=numbers[i]+'名');
   const j=numbers.indexOf(Math.max(...numbers.slice(0,4)));
   byId('lab-summary').textContent='対象'+total+'名中、視聴完了'+finished+'名、受験'+tested+'名、合格'+passed+'名です。'+
    (passed===total?'全員が合格しました。次は実務でも判断できるかを確かめましょう。':names[j]+'の'+numbers[j]+'名には、'+tips[j]);
   showGoal(total,finished,passed);
 };
 inputs.forEach(input=>{input.disabled=false;input.addEventListener('input',show)});
 byId('lab-reset').hidden=byId('lab-print').hidden=false;
 byId('lab-reset').addEventListener('click',()=>{inputs.forEach(x=>x.value=x.defaultValue);show();inputs[0].focus()});
 byId('lab-print').addEventListener('click',()=>window.print());
 show();
})();

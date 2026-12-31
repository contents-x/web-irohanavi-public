(()=>{
 for(const group of document.querySelectorAll('[data-choose]')){
   const options=[...group.querySelectorAll('.ih-tabs button')];
   const panels=options.map(el=>document.getElementById(el.getAttribute('aria-controls')));
   function activate(index){
     options.forEach((btn,i)=>{
       btn.setAttribute('aria-pressed',String(index===i));
       panels[i].hidden=i!==index;
     });
   }
   options.forEach((button,i)=>{
     button.addEventListener('click',()=>activate(i));
     button.addEventListener('keydown',ev=>{
       const delta={ArrowUp:-1,ArrowDown:1,ArrowLeft:-1,ArrowRight:1}[ev.key];
       if(!delta)return;
       ev.preventDefault();
       const newIndex=(i+delta+options.length)%options.length;
       activate(newIndex);options[newIndex].focus();
     });
   });
 }
 for (const item of document.querySelectorAll('.ih-check [data-answer]')){
   const answers=[...item.querySelectorAll('button')];
   const correct=Number(item.dataset.answer);
   const result=item.nextElementSibling.firstElementChild;
   answers.forEach((btn,index)=>btn.addEventListener('click',()=>{
     answers.forEach((el,j)=>{
       el.setAttribute('aria-pressed',String(index===j));
       el.classList.toggle('right',j===correct);
     });
     result.querySelector('b').textContent=index===correct?'正解です。':'正解は「'+answers[correct].textContent+'」です。';
     result.hidden=false;
   }));
 }
 for(const frame of document.querySelectorAll('[data-frame]')){
   frame.addEventListener('click',()=>{
     const art=frame.closest('article'),image=frame.querySelector('img').cloneNode();
     image.loading='eager';
     openModal('screen-dialog ih-example',art.getAttribute('aria-label'),'<figure><figcaption></figcaption></figure>');
     body.querySelector('figure').prepend(image);
     body.querySelector('figcaption').textContent=art.querySelector('template').content.textContent;
   });
 }
})();

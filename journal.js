(()=>{
 'use strict';
 const search=$('#find-article');
 if(search){
   const buttons=$$('[data-field]'),cards=$$('[data-section]');
   const norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
   const labels=cards.map(c=>norm(c.textContent+' '+c.dataset.key));
   search.value=(query.get('q')||'').slice(0,80);
   const draw=(b=buttons.find(x=>x.getAttribute('aria-pressed')==='true'))=>{
     const cat=b.dataset.field,keys=search.value.trim().split(/\s+/).map(norm);
     press(buttons,b);
     cards.forEach((c,i)=>c.hidden=(b!==buttons[0]&&cat!==c.dataset.section)||!keys.every(k=>labels[i].includes(k)));
     const n=cards.filter(c=>!c.hidden).length;
     $('#read-count').textContent=n===cards.length?'全'+n+'件':n+'件';
     $('#read-blank').hidden=n>0;
     const u=new URL(location.href);
     if(b===buttons[0])u.searchParams.delete('category');else u.searchParams.set('category',cat);
     if(search.value.trim())u.searchParams.set('q',search.value.trim());else u.searchParams.delete('q');
     history.replaceState(null,'',u);
   };
   buttons.forEach(b=>b.onclick=()=>draw(b));
   search.oninput=()=>draw();
   $('#read-blank button').onclick=()=>{search.value='';draw(buttons[0]);search.focus()};
   draw(buttons.find(b=>b.dataset.field===query.get('category'))||buttons[0]);
 }
 const copy=async(btn,text)=>{
   const label=btn.textContent;
   btn.disabled=true;
   try{
     await navigator.clipboard.writeText(text);
     btn.textContent='コピーしました';
   }catch{
     const input=btn.closest('.sheet')?.querySelector('textarea');
     if(input){input.focus();input.select()}
     else{
       const r=document.createRange();
       r.selectNodeContents(btn.previousElementSibling);
       getSelection().removeAllRanges();getSelection().addRange(r);
     }
     btn.textContent='選択範囲をコピーしてください';
   }
   setTimeout(()=>{btn.textContent=label;btn.disabled=false},2200);
 };
 $$('.copy-sample').forEach(b=>b.onclick=()=>copy(b,b.previousElementSibling.textContent));
})();

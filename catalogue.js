(() => {
  const section=document.getElementById('catalogue');
  if(!section) return;
  const field=section.querySelector('#cat-keyword');
  const controls=section.querySelector('.cat-controls');
  const reset=controls.querySelector('.cat-reset');
  const empty=section.querySelector('.cat-empty');
  const status=section.querySelector('.cat-status');
  const buttons=Array.from(controls.querySelectorAll('button[data-field]'));
  const normalize=word=>word.normalize('NFKC').toLowerCase()
    .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
    .replace(/[\s・]/g,'');
  const groups=Array.from(section.querySelectorAll('.cat-group'),group=>{
    const title=group.querySelector('h3');
    const entries=Array.from(group.querySelectorAll('details'),row=>{
      const text=[title.textContent,row.querySelector('summary').textContent,
        ...Array.from(row.querySelectorAll('dd'),dd=>dd.textContent),row.dataset.keywords];
      return {row,index:text.map(normalize)};
    });
    return {group,title,entries};
  });
  const start=new URLSearchParams(location.search).get('topic');
  let active=buttons.find(b=>b.dataset.field===start)||buttons[0];
  function show(){
    const words=field.value.split(/\s+/).map(normalize).filter(Boolean);
    const searching=words.length>0;
    let count=0,first=null;
    buttons.forEach(button=>button.setAttribute('aria-pressed',String(!searching&&button===active)));
    for(const {group,title,entries} of groups){
      let found=0;
      for(const {row,index} of entries){
        const matches=searching?words.every(word=>index.some(text=>text.includes(word))):group.dataset.field===active.dataset.field;
        row.hidden=!matches;
        row.open=false;
        if(matches){
          if(!first)first=row;
          found++;
        }
      }
      group.hidden=!found;
      title.hidden=!searching;
      count+=found;
    }
    if(first)first.open=true;
    const total=document.createElement('span');
    total.textContent=count+'件';
    status.replaceChildren(searching?'検索結果':active.textContent.trim(),total);
    reset.hidden=!field.value;
    empty.hidden=count>0;
  }
  function clear(){
    field.value='';
    show();
    field.focus({preventScroll:true});
  }
  field.addEventListener('input',show);
  field.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!event.isComposing&&field.value){
      event.preventDefault();
      clear();
    }
  });
  reset.addEventListener('click',clear);
  empty.querySelector('button').addEventListener('click',clear);
  buttons.forEach(button=>button.addEventListener('click',()=>{
    active=button;
    field.value='';
    show();
  }));
  section.querySelector('.cat-box').classList.add('is-ready');
  controls.hidden=false;
  show();
})();
